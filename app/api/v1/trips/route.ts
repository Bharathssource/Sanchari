import { NextResponse } from "next/server";
import { Difficulty, Prisma } from "@prisma/client";
import { tripFilterSchema } from "@/lib/validations/trip";
import { prisma } from "@/lib/prisma";
import { allTrips } from "@/data/trips";
import { searchTrips } from "@/lib/search";
import { isUuid } from "@/lib/validations/departure";

const DIFFICULTY_ENUM_MAP: Record<string, Difficulty> = {
  Easy: Difficulty.EASY,
  Moderate: Difficulty.MODERATE,
  Challenging: Difficulty.CHALLENGING,
  Hard: Difficulty.STRENUOUS,
};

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
      const andConditions: Prisma.TripWhereInput[] = [];

      if (search) {
        andConditions.push({
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { location: { contains: search, mode: "insensitive" } },
            { description: { contains: search, mode: "insensitive" } },
          ],
        });
      }

      if (category) {
        if (category === "spiritual") {
          andConditions.push({
            OR: [
              { isSpiritual: true },
              { category: { slug: "spiritual-one-day" } },
            ],
          });
        } else {
          andConditions.push({ category: { slug: category } });
        }
      }

      if (difficulty) {
        const mappedDifficulty = DIFFICULTY_ENUM_MAP[difficulty];
        if (mappedDifficulty) {
          andConditions.push({ difficulty: mappedDifficulty });
        }
      }

      if (region) {
        andConditions.push({ region: { contains: region, mode: "insensitive" } });
      }

      if (minPrice !== undefined || maxPrice !== undefined) {
        const priceFilter: Prisma.IntNullableFilter = {};
        if (minPrice !== undefined) priceFilter.gte = minPrice;
        if (maxPrice !== undefined) priceFilter.lte = maxPrice;
        andConditions.push({ price: priceFilter });
      }

      const whereClause: Prisma.TripWhereInput = {
        isActive: true,
        isPublished: true,
        ...(andConditions.length > 0 ? { AND: andConditions } : {}),
      };

      let orderBy: Prisma.TripOrderByWithRelationInput[];
      if (sortBy === "price_asc") orderBy = [{ price: "asc" }, { sortOrder: "asc" }];
      else if (sortBy === "price_desc") orderBy = [{ price: "desc" }, { sortOrder: "asc" }];
      else if (sortBy === "rating_desc") orderBy = [{ rating: "desc" }, { sortOrder: "asc" }];
      else orderBy = [{ reviewCount: "desc" }, { sortOrder: "asc" }];

      const [totalCount, trips] = await Promise.all([
        prisma.trip.count({ where: whereClause }),
        prisma.trip.findMany({
          where: whereClause,
          orderBy,
          skip: (page - 1) * limit,
          take: limit,
          include: {
            category: true,
            destination: true,
            images: true,
          },
        }),
      ]);

      if (trips.length > 0) {
        return NextResponse.json({
          source: trips.every((t) => isUuid(t.id)) ? "database" : "static_dataset",
          pagination: {
            page,
            limit,
            totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
          trips,
        });
      }

      // Distinguish healthy populated database (legitimate 0 filter matches)
      // from an unpopulated database (pre-seed static fallback).
      const totalActivePublished = await prisma.trip.count({
        where: { isActive: true, isPublished: true },
      });
      if (totalActivePublished > 0) {
        return NextResponse.json({
          source: "database",
          pagination: {
            page,
            limit,
            totalCount: 0,
            totalPages: 0,
          },
          trips: [],
        });
      }

      console.warn(
        "[PUBLIC TRIPS API] Zero active published trips matched in database; falling back to static_dataset.",
        { search, category, difficulty, region, minPrice, maxPrice, page, limit }
      );
    } catch (err: unknown) {
      console.error(
        "[PUBLIC TRIPS API] Database query failed; falling back to static_dataset:",
        err
      );
    }

    // Static Data Fallback Filter Logic
    let filteredTrips = [...allTrips];

    if (search) {
      filteredTrips = searchTrips(search);
    }

    if (category) {
      filteredTrips = filteredTrips.filter((t) => t.category === category || (category === "spiritual" && t.isSpiritual));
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
