import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { isProductionDatabaseEnforced, logAdminActivity } from "@/lib/admin-cms";
import {
  isUuid,
  VALID_DEPARTURE_STATUSES,
  validateCreateDeparturePayload,
} from "@/lib/validations/departure";
import { DepartureStatus, Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const url = new URL(request.url);
    const tripId = url.searchParams.get("tripId");
    const status = url.searchParams.get("status");

    const where: Prisma.TripDepartureWhereInput = {};
    if (tripId && tripId !== "all") {
      if (!isUuid(tripId)) {
        return NextResponse.json(
          { error: "Invalid tripId filter. Expected a UUID." },
          { status: 400 }
        );
      }
      where.tripId = tripId;
    }
    if (status && status !== "all") {
      if (!VALID_DEPARTURE_STATUSES.includes(status as DepartureStatus)) {
        return NextResponse.json(
          { error: "Invalid departure status filter." },
          { status: 400 }
        );
      }
      where.status = status as DepartureStatus;
    }

    const departures = await prisma.tripDeparture.findMany({
      where,
      orderBy: { startDate: "asc" },
      include: {
        trip: {
          select: {
            id: true,
            title: true,
            slug: true,
            duration: true,
            basePrice: true,
            images: { take: 1, orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });

    return NextResponse.json({ source: "database", departures }, { status: 200 });
  } catch (err: unknown) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN DEPARTURES GET DB ERROR]:", err);
      return NextResponse.json(
        { error: "Failed to load departures from database." },
        { status: 500 }
      );
    }
    console.warn("[ADMIN DEPARTURES GET DB FALLBACK]: Returning demo departures:", err);
    const fallbackDepartures = [
      {
        id: "dep-demo-1",
        tripId: "gokarna-beach-trek-camping",
        startDate: new Date(Date.now() + 86400000 * 5).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 7).toISOString(),
        totalSeats: 20,
        availableSeats: 6,
        status: "FILLING_FAST",
        trip: { id: "gokarna-beach-trek-camping", title: "Gokarna Beach Trek with Camping", slug: "gokarna-beach-trek-camping", duration: "2 Days / 1 Night", basePrice: 4199, images: [{ imageUrl: "/images/trips/two-day-gokarna.jpeg" }] },
      },
      {
        id: "dep-demo-2",
        tripId: "skandagiri-sunrise-trek",
        startDate: new Date(Date.now() + 86400000 * 6).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 6).toISOString(),
        totalSeats: 15,
        availableSeats: 4,
        status: "SCHEDULED",
        trip: { id: "skandagiri-sunrise-trek", title: "Skandagiri Sunrise Trek", slug: "skandagiri-sunrise-trek", duration: "1 Night / 1 Day", basePrice: 1199, images: [{ imageUrl: "/images/trips/sunrise-skandagiri.jpeg" }] },
      },
      {
        id: "dep-demo-3",
        tripId: "chikmagalur-tour-package",
        startDate: new Date(Date.now() + 86400000 * 12).toISOString(),
        endDate: new Date(Date.now() + 86400000 * 14).toISOString(),
        totalSeats: 20,
        availableSeats: 12,
        status: "SCHEDULED",
        trip: { id: "chikmagalur-tour-package", title: "Chikmagalur Tour Package", slug: "chikmagalur-tour-package", duration: "2 Days / 1 Night", basePrice: 3999, images: [{ imageUrl: "/images/trips/two-day-chikmagalur.jpeg" }] },
      },
    ];
    return NextResponse.json(
      { source: "fallback", departures: fallbackDepartures },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json().catch(() => null);
    const validation = validateCreateDeparturePayload(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const {
      tripId,
      startDate,
      endDate,
      totalSeats,
      availableSeats,
      priceOverride,
      status,
    } = validation.data;

    const trip = await prisma.trip.findUnique({ where: { id: tripId } });
    if (!trip || !trip.isActive || !trip.isPublished) {
      return NextResponse.json(
        { error: "Selected trip does not exist or is not an active published trip." },
        { status: 404 }
      );
    }

    const departure = await prisma.tripDeparture.create({
      data: {
        tripId: trip.id,
        startDate,
        endDate,
        totalSeats,
        availableSeats,
        priceOverride,
        status,
      },
      include: {
        trip: {
          select: {
            id: true,
            title: true,
            slug: true,
            duration: true,
            basePrice: true,
          },
        },
      },
    });

    await logAdminActivity(
      `Added departure for "${departure.trip.title}"`,
      auth.user.name,
      `Date: ${startDate.toLocaleDateString("en-IN", { month: "short", day: "numeric", year: "numeric" })}, Seats: ${departure.availableSeats}/${departure.totalSeats}${departure.priceOverride ? `, Custom Price: ₹${departure.priceOverride}` : ""}`
    );

    return NextResponse.json(
      { success: true, message: "Departure scheduled successfully.", departure },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN DEPARTURE CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create departure date." }, { status: 500 });
  }
}
