import { NextResponse } from "next/server";
import { tripFilterSchema } from "@/lib/validations/trip";
import { prisma } from "@/lib/prisma";
import { allTrips } from "@/data/trips";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = Object.fromEntries(searchParams.entries());

    const validationResult = tripFilterSchema.safeParse(rawParams);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Invalid Filter Parameters",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { search, category, difficulty, minPrice, maxPrice, region, sortBy, page, limit } = validationResult.data;

    // Try database query first
    try {
      const whereClause: Record<string, unknown> = { isPublished: true };

      if (search) {
        whereClause.OR = [
          { title: { contains: search, mode: "insensitive" } },
          { location: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ];
      }

      if (category) {
        whereClause.category = { slug: category };
      }

      if (difficulty) {
        whereClause.difficulty = difficulty;
      }

      if (region) {
        whereClause.region = { contains: region, mode: "insensitive" };
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter: Record<string, number> = {};
        if (minPrice !== undefined) priceFilter.gte = minPrice;
        if (maxPrice !== undefined) priceFilter.lte = maxPrice;
        whereClause.price = priceFilter;
      }

      const orderBy: Record<string, string> = {};
      if (sortBy === "price_asc") orderBy.price = "asc";
      else if (sortBy === "price_desc") orderBy.price = "desc";
      else if (sortBy === "rating_desc") orderBy.rating = "desc";
      else orderBy.reviewCount = "desc";

      const totalCount = await prisma.trip.count({ where: whereClause as never });
      const trips = await prisma.trip.findMany({
        where: whereClause as never,
        orderBy: orderBy as never,
        skip: (page - 1) * limit,
        take: limit,
        include: {
          category: true,
          destination: true,
          images: true,
        },
      });

      if (trips.length > 0) {
        return NextResponse.json({
          source: "database",
          pagination: {
            page,
            limit,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
          trips,
        });
      }
    } catch {
      // Fallback to static trips data if DB tables are unpopulated
    }

    // Static Data Fallback Filter Logic
    let filteredTrips = [...allTrips];

    if (search) {
      const q = search.toLowerCase();
      filteredTrips = filteredTrips.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
      );
    }

    if (category) {
      filteredTrips = filteredTrips.filter((t) => t.category === category);
    }

    if (difficulty) {
      filteredTrips = filteredTrips.filter((t) => t.difficulty === difficulty);
    }

    if (region) {
      filteredTrips = filteredTrips.filter((t) => t.region.toLowerCase().includes(region.toLowerCase()));
    }

    if (minPrice !== undefined) {
      filteredTrips = filteredTrips.filter((t) => t.price >= minPrice);
    }

    if (maxPrice !== undefined) {
      filteredTrips = filteredTrips.filter((t) => t.price <= maxPrice);
    }

    if (sortBy === "price_asc") filteredTrips.sort((a, b) => a.price - b.price);
    else if (sortBy === "price_desc") filteredTrips.sort((a, b) => b.price - a.price);
    else if (sortBy === "rating_desc") filteredTrips.sort((a, b) => b.rating - a.rating);

    const totalCount = filteredTrips.length;
    const paginatedTrips = filteredTrips.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      source: "static_dataset",
      pagination: {
        page,
        limit,
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
      trips: paginatedTrips,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
