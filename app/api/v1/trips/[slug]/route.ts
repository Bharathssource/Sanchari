import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { allTrips } from "@/data/trips";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slug } = await params;

    // 1. Try DB lookup first
    try {
      const dbTrip = await prisma.trip.findUnique({
        where: { slug },
        include: {
          category: true,
          destination: true,
          images: true,
          departures: {
            where: { availableSeats: { gt: 0 } },
            orderBy: { startDate: "asc" },
          },
          pickupPoints: true,
          itineraryDays: {
            orderBy: { dayNumber: "asc" },
          },
          reviews: {
            take: 10,
            orderBy: { createdAt: "desc" },
            include: { user: { select: { fullName: true, avatarUrl: true } } },
          },
        },
      });

      if (dbTrip) {
        return NextResponse.json({ source: "database", trip: dbTrip });
      }
    } catch {
      // Fall through to static dataset fallback
    }

    // 2. Static dataset fallback
    const staticTrip = allTrips.find((t) => t.slug === slug);
    if (!staticTrip) {
      return NextResponse.json(
        { error: "Trip not found with specified slug." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      source: "static_dataset",
      trip: staticTrip,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
