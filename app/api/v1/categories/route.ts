import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { popularDestinations } from "@/data/destinations";

export async function GET() {
  try {
    let categories: unknown[] = [];
    let destinations: unknown[] = [];

    try {
      categories = await prisma.category.findMany({
        include: { _count: { select: { trips: true } } },
      });
      destinations = await prisma.destination.findMany({
        include: { _count: { select: { trips: true } } },
      });
    } catch {
      // Fallback
    }

    if (categories.length === 0) {
      categories = [
        { id: "one-day", name: "One Day Trips", slug: "one-day", tripCount: 5 },
        { id: "spiritual-one-day", name: "Spiritual One Day Trips", slug: "spiritual-one-day", tripCount: 3 },
        { id: "two-day", name: "Two Day Trips", slug: "two-day", tripCount: 8 },
        { id: "three-day", name: "Three Day Trips", slug: "three-day", tripCount: 2 },
        { id: "sunrise", name: "Sunrise Treks", slug: "sunrise", tripCount: 5 },
      ];
    }

    if (destinations.length === 0) {
      destinations = popularDestinations;
    }

    return NextResponse.json({
      categories,
      destinations,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
