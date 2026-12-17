import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase().trim();
    const category = url.searchParams.get("category");
    const status = url.searchParams.get("status"); // "published", "hidden", "trash"

    const where: Prisma.TripWhereInput = {};

    if (status === "trash") {
      where.isActive = false;
    } else {
      where.isActive = true;
      if (status === "published") where.isPublished = true;
      if (status === "hidden") where.isPublished = false;
    }

    if (category && category !== "all") {
      where.categoryId = category;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
        { region: { contains: search, mode: "insensitive" } },
      ];
    }

    const trips = await prisma.trip.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      include: {
        category: true,
        images: { orderBy: { sortOrder: "asc" } },
        _count: {
          select: {
            departures: true,
            enquiries: true,
            wishlists: true,
          },
        },
      },
    });

    return NextResponse.json({ source: "database", trips }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN TRIPS LIST DB FALLBACK]: Falling back to static catalogue:", err);
    const { allTrips } = await import("@/data/trips");
    let fallbackTrips = allTrips.map((t, idx) => {
      const isSpiritual = Boolean(t.isSpiritual || t.subCategory === "spiritual");
      const categoryId = isSpiritual ? "spiritual-one-day" : t.category;
      const categoryTitle = isSpiritual
        ? "Spiritual One Day Trips"
        : t.category === "one-day"
        ? "One Day Trips"
        : t.category === "two-day"
        ? "Two Day Trips"
        : t.category === "three-day"
        ? "Three Day Trips"
        : t.category === "sunrise"
        ? "Sunrise Treks"
        : t.category;

      return {
        id: t.id,
        title: t.title,
        slug: t.slug,
        duration: t.duration,
        price: t.price,
        originalPrice: t.originalPrice,
        isPublished: true,
        isActive: true,
        categoryId,
        category: { id: categoryId, title: categoryTitle, name: categoryTitle },
        images: [{ id: `img-${t.id}`, imageUrl: t.image, isHero: true, sortOrder: 0 }],
        _count: { departures: 4, enquiries: 0, wishlists: 0 },
        sortOrder: idx + 1,
      };
    });

    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase().trim();
    const category = url.searchParams.get("category");

    if (category && category !== "all") {
      fallbackTrips = fallbackTrips.filter((t) => t.categoryId === category);
    }
    if (search) {
      fallbackTrips = fallbackTrips.filter((t) => t.title.toLowerCase().includes(search));
    }

    return NextResponse.json({ source: "static_fallback", trips: fallbackTrips }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const {
      title,
      location,
      duration,
      categoryId,
      basePrice,
      originalPrice,
      description,
      shortDescription,
      highlights = [],
      inclusions = [],
      exclusions = [],
      itineraryDays = [],
      pickupPoints = [],
      notes = [],
      images = [],
      isPublished = true,
      badge,
      metaTitle,
      metaDescription,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Trip title is required." },
        { status: 400 }
      );
    }

    const priceVal = body.price !== undefined ? body.price : basePrice;
    const priceNum = priceVal !== undefined ? parseInt(priceVal, 10) : 1999;
    const origPriceNum = originalPrice !== undefined ? parseInt(originalPrice, 10) : priceNum + 500;

    // Handle slug generation if not provided
    let targetSlug = (body.slug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

    const existingSlug = await prisma.trip.findUnique({ where: { slug: targetSlug } });
    if (existingSlug) {
      targetSlug = `${targetSlug}-${Date.now().toString().slice(-4)}`;
    }

    const validCategoryId = categoryId || "one-day";

    const newTrip = await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.create({
        data: {
          title: title.trim(),
          slug: targetSlug,
          location: location || "Karnataka",
          duration: duration || "1 Day",
          categoryId: validCategoryId,
          basePrice: priceNum,
          price: priceNum,
          originalPrice: origPriceNum,
          description: description || "An unforgettable journey curated by Sanchari.",
          shortDescription: shortDescription || null,
          badge: badge || null,
          isPublished: Boolean(isPublished),
          isFeatured: Boolean(body.isFeatured),
          isActive: true,
          sortOrder: Number(body.sortOrder) || 0,
          metaTitle: metaTitle?.trim() || null,
          metaDescription: metaDescription?.trim() || null,
        },
      });

      const imageList = [...(images || [])];
      if (body.heroImageUrl && !imageList.some(img => (typeof img === "string" ? img : img.imageUrl) === body.heroImageUrl)) {
        imageList.unshift({ imageUrl: body.heroImageUrl, isHero: true });
      }

      if (imageList.length > 0) {
        await tx.tripImage.createMany({
          data: imageList.map((img: string | { imageUrl: string; altText?: string; caption?: string }, idx: number) => ({
            tripId: trip.id,
            imageUrl: typeof img === "string" ? img : img.imageUrl,
            altText: typeof img === "string" ? null : img.altText || img.caption || null,
            isHero: idx === 0,
            sortOrder: idx,
          })),
        });
      }

      if (highlights && highlights.length > 0) {
        await tx.tripHighlight.createMany({
          data: highlights.map((h: string, idx: number) => ({
            tripId: trip.id,
            text: h,
            sortOrder: idx,
          })),
        });
      }

      if (inclusions && inclusions.length > 0) {
        await tx.tripInclusion.createMany({
          data: inclusions.map((inc: string, idx: number) => ({
            tripId: trip.id,
            text: inc,
            sortOrder: idx,
          })),
        });
      }

      if (exclusions && exclusions.length > 0) {
        await tx.tripExclusion.createMany({
          data: exclusions.map((exc: string, idx: number) => ({
            tripId: trip.id,
            text: exc,
            sortOrder: idx,
          })),
        });
      }

      const itemsItinerary = (itineraryDays && itineraryDays.length > 0) ? itineraryDays : (body.itinerary || []);
      if (itemsItinerary && itemsItinerary.length > 0) {
        await tx.itineraryDay.createMany({
          data: itemsItinerary.map((d: { title?: string; description?: string; time?: string }, idx: number) => ({
            tripId: trip.id,
            dayNumber: idx + 1,
            title: d.title || `Day ${idx + 1}`,
            description: d.description || "",
            time: d.time || null,
          })),
        });
      }

      if (pickupPoints && pickupPoints.length > 0) {
        await tx.pickupPoint.createMany({
          data: pickupPoints.map((p: string | { locationName?: string; name?: string; pickupTime?: string; time?: string; landmark?: string }, idx: number) => ({
            tripId: trip.id,
            locationName: typeof p === "string" ? p : p.locationName || p.name || "",
            pickupTime: typeof p === "string" ? "06:00 AM" : p.pickupTime || p.time || "06:00 AM",
            landmark: typeof p === "string" ? null : p.landmark || null,
            sortOrder: idx,
          })),
        });
      }

      const droppingItems = (body.droppingPoints && Array.isArray(body.droppingPoints)) ? body.droppingPoints : [];
      if (droppingItems.length > 0) {
        await tx.tripDroppingPoint.createMany({
          data: droppingItems.map((dp: string | { locationName?: string }, idx: number) => ({
            tripId: trip.id,
            locationName: typeof dp === "string" ? dp : dp.locationName || "",
            sortOrder: idx,
          })),
        });
      }

      if (notes && notes.length > 0) {
        await tx.tripNote.createMany({
          data: notes.map((n: string, idx: number) => ({
            tripId: trip.id,
            noteText: n,
            sortOrder: idx,
          })),
        });
      }

      return trip;
    });

    await logAdminActivity(
      `Created trip: "${title}"`,
      auth.user.name,
      `Price: ₹${priceNum}, Category: ${validCategoryId}`
    );

    return NextResponse.json(
      {
        success: true,
        message: "Trip created successfully.",
        trip: newTrip,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN CREATE TRIP ERROR]:", err);
    return NextResponse.json(
      { error: "Could not create trip. Please verify details." },
      { status: 500 }
    );
  }
}
