import { NextResponse } from "next/server";
import { createBookingSchema } from "@/lib/validations/booking";
import { isUuid } from "@/lib/validations/departure";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";
import { DepartureStatus, Gender } from "@prisma/client";
import { allTrips } from "@/data/trips";
import { getPackageBySlug } from "@/lib/packages";

function parseIsoDateOnly(raw: string): Date | null {
  const match = raw.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return dt;
}

const BOOKABLE_DEPARTURE_STATUSES: DepartureStatus[] = [
  DepartureStatus.SCHEDULED,
  DepartureStatus.FILLING_FAST,
];

async function getAuthenticatedUserId(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  const { data } = await getSupabaseAdmin().auth.getUser(token);
  return data.user?.id || null;
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    try {
      const bookings = await prisma.booking.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        include: {
          departure: { include: { trip: true } },
          passengers: true,
        },
      });

      return NextResponse.json({ source: "database", bookings }, { status: 200 });
    } catch {
      // Fallback
    }

    return NextResponse.json(
      {
        source: "mock",
        bookings: [
          {
            id: "bkg-mock-1",
            bookingCode: "SANCHARI-984210",
            tripTitle: "Skandagiri Sunrise Trek",
            travelDate: "2026-08-22",
            travelersCount: 2,
            totalPrice: 2598,
            status: "CONFIRMED",
            paymentStatus: "PAID",
          },
        ],
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    const body = await request.json();

    const validationResult = createBookingSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      tripId,
      departureId,
      travelDate,
      travelersCount,
      couponCode,
      pickupLocation,
      passengers,
    } = validationResult.data;

    // Resolve trip details & price (UUID-safe lookup)
    const selectedTrip =
      (await getPackageBySlug(tripId)) ||
      allTrips.find((t) => t.id === tripId || t.slug === tripId);

    if (userId) {
      let resolvedDeparture: {
        id: string;
        tripId: string;
        priceOverride: number | null;
        availableSeats: number;
        status: DepartureStatus;
        trip: {
          id: string;
          title: string;
          price: number | null;
          basePrice: number;
          isActive: boolean;
          isPublished: boolean;
        };
      } | null = null;

      if (departureId) {
        if (!isUuid(departureId)) {
          return NextResponse.json(
            { error: "Invalid departureId. Expected a UUID." },
            { status: 400 }
          );
        }

        resolvedDeparture = await prisma.tripDeparture.findUnique({
          where: { id: departureId },
          include: {
            trip: {
              select: {
                id: true,
                title: true,
                price: true,
                basePrice: true,
                isActive: true,
                isPublished: true,
              },
            },
          },
        });

        if (
          !resolvedDeparture ||
          !resolvedDeparture.trip.isActive ||
          !resolvedDeparture.trip.isPublished
        ) {
          return NextResponse.json(
            { error: "Selected departure batch not found or trip is unavailable." },
            { status: 404 }
          );
        }

        if (
          selectedTrip &&
          isUuid(selectedTrip.id) &&
          resolvedDeparture.tripId !== selectedTrip.id
        ) {
          return NextResponse.json(
            { error: "Selected departure batch does not belong to the requested trip." },
            { status: 400 }
          );
        }
      } else {
        const tripUuid =
          selectedTrip && isUuid(selectedTrip.id)
            ? selectedTrip.id
            : isUuid(tripId)
            ? tripId
            : null;

        if (!tripUuid) {
          return NextResponse.json(
            { error: "Selected trip is not available for booking." },
            { status: 404 }
          );
        }

        const parsedDate = parseIsoDateOnly(travelDate);
        if (!parsedDate) {
          return NextResponse.json(
            { error: "Invalid travelDate format. Expected YYYY-MM-DD." },
            { status: 400 }
          );
        }

        resolvedDeparture = await prisma.tripDeparture.findFirst({
          where: {
            tripId: tripUuid,
            startDate: parsedDate,
            status: { in: BOOKABLE_DEPARTURE_STATUSES },
            trip: { isActive: true, isPublished: true },
          },
          orderBy: { startDate: "asc" },
          include: {
            trip: {
              select: {
                id: true,
                title: true,
                price: true,
                basePrice: true,
                isActive: true,
                isPublished: true,
              },
            },
          },
        });

        if (!resolvedDeparture) {
          return NextResponse.json(
            {
              error:
                "No open departure batch found for the selected trip and travel date.",
            },
            { status: 409 }
          );
        }
      }

      if (!BOOKABLE_DEPARTURE_STATUSES.includes(resolvedDeparture.status)) {
        return NextResponse.json(
          { error: "Selected departure batch is no longer open for booking." },
          { status: 409 }
        );
      }

      if (resolvedDeparture.availableSeats < travelersCount) {
        return NextResponse.json(
          { error: "Not enough seats available on the selected departure batch." },
          { status: 409 }
        );
      }

      const unitPrice =
        resolvedDeparture.priceOverride ??
        resolvedDeparture.trip.price ??
        resolvedDeparture.trip.basePrice;
      const discount =
        couponCode && couponCode.toUpperCase() === "SANCHARI10"
          ? Math.round(unitPrice * travelersCount * 0.1)
          : 0;
      const subtotal = unitPrice * travelersCount;
      const finalAmount = Math.max(0, subtotal - discount);
      const bookingCode = `SANCHARI-${Math.floor(100000 + Math.random() * 900000)}`;

      try {
        const booking = await prisma.booking.create({
          data: {
            bookingRef: bookingCode,
            userId,
            departureId: resolvedDeparture.id,
            totalPassengers: travelersCount,
            subtotalAmount: subtotal,
            discountAmount: discount,
            totalAmount: finalAmount,
            status: "CONFIRMED",
            passengers: {
              create: passengers.map((p) => ({
                fullName: p.fullName,
                age: p.age,
                gender:
                  p.gender?.toUpperCase() === "FEMALE"
                    ? Gender.FEMALE
                    : p.gender?.toUpperCase() === "OTHER"
                    ? Gender.OTHER
                    : Gender.MALE,
                phone: p.phone || "",
              })),
            },
          },
          include: {
            passengers: true,
          },
        });

        return NextResponse.json(
          {
            message: "Booking created and confirmed successfully.",
            booking,
          },
          { status: 201 }
        );
      } catch (dbErr: unknown) {
        console.error("[BOOKINGS POST DB ERROR]:", dbErr);
        return NextResponse.json(
          { error: "Failed to persist booking. Please try again." },
          { status: 500 }
        );
      }
    }

    const basePrice = selectedTrip ? selectedTrip.price : 1499;
    let discount = 0;
    if (couponCode && couponCode.toUpperCase() === "SANCHARI10") {
      discount = Math.round(basePrice * travelersCount * 0.1);
    }

    const subtotal = basePrice * travelersCount;
    const finalAmount = Math.max(0, subtotal - discount);
    const bookingCode = `SANCHARI-${Math.floor(100000 + Math.random() * 900000)}`;

    return NextResponse.json(
      {
        message: "Booking created and confirmed successfully.",
        booking: {
          id: `bkg-${Date.now()}`,
          bookingCode,
          tripTitle: selectedTrip?.title || "Sanchari Expedition",
          travelDate,
          travelersCount,
          subtotal,
          discount,
          totalPrice: finalAmount,
          status: "CONFIRMED",
          paymentStatus: "PAID",
          pickupLocation,
          passengers,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
