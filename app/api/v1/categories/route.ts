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
        { id: "cat-1", name: "One Day Trips", slug: "one-day", tripCount: 8 },
        { id: "cat-2", name: "Two Day Trips", slug: "two-day", tripCount: 5 },
        { id: "cat-3", name: "Sunrise Treks", slug: "sunrise-trek", tripCount: 4 },
        { id: "cat-4", name: "Waterfalls & Camping", slug: "waterfalls", tripCount: 3 },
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
