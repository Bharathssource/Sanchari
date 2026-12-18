import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity, moveItemToTrash, isProductionDatabaseEnforced } from "@/lib/admin-cms";
import { isUuid } from "@/lib/validations/departure";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * Avoids PostgreSQL 22P02 ("invalid input syntax for type uuid") when a slug
 * is passed in the dynamic [id] segment instead of a UUID.
 */
function buildTripLookupWhere(idOrSlug: string) {
  return isUuid(idOrSlug)
    ? { OR: [{ id: idOrSlug }, { slug: idOrSlug }] }
    : { slug: idOrSlug };
}

export async function GET(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const trimmedId = id?.trim();
    if (!trimmedId) {
      return NextResponse.json({ error: "Trip id or slug is required." }, { status: 400 });
    }

    const trip = await prisma.trip.findFirst({
      where: buildTripLookupWhere(trimmedId),
      include: {
        category: true,
        destination: true,
        images: { orderBy: { sortOrder: "asc" } },
        departures: { orderBy: { startDate: "asc" } },
        pickupPoints: { orderBy: { sortOrder: "asc" } },
        droppingPoints: { orderBy: { sortOrder: "asc" } },
        itineraryDays: { orderBy: { dayNumber: "asc" } },
        highlights: { orderBy: { sortOrder: "asc" } },
        inclusions: { orderBy: { sortOrder: "asc" } },
        exclusions: { orderBy: { sortOrder: "asc" } },
        thingsToCarry: { orderBy: { sortOrder: "asc" } },
        notes: { orderBy: { sortOrder: "asc" } },
      },
    });

    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    return NextResponse.json({ trip }, { status: 200 });
  } catch (err: unknown) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN TRIP GET DB ERROR]:", err);
      return NextResponse.json({ error: "Could not load trip details." }, { status: 500 });
    }
    console.warn("[ADMIN TRIP GET DB FALLBACK]: Falling back to static catalogue:", err);
    const { allTrips } = await import("@/data/trips");
    const { id } = await params;
    const staticTrip = allTrips.find((t) => t.id === id || t.slug === id);
    if (staticTrip) {
      return NextResponse.json({ trip: staticTrip }, { status: 200 });
    }
    return NextResponse.json({ error: "Could not load trip details." }, { status: 500 });
  }
}

export async function PUT(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const trimmedId = id?.trim();
    if (!trimmedId) {
      return NextResponse.json({ error: "Trip id or slug is required." }, { status: 400 });
    }
    const body = await request.json();

    const existingTrip = await prisma.trip.findFirst({
      where: buildTripLookupWhere(trimmedId),
    });
    if (!existingTrip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    const {
      title,
      location,
      duration,
      categoryId,
      basePrice,
      originalPrice,
      description,
      shortDescription,
      highlights,
      inclusions,
      exclusions,
      itineraryDays,
      pickupPoints,
      notes,
      images,
      isPublished,
      badge,
      metaTitle,
      metaDescription,
    } = body;

    const rawPrice = body.price !== undefined ? body.price : basePrice;
    const priceNum: number = (rawPrice !== undefined ? parseInt(rawPrice, 10) : existingTrip.basePrice) || 1999;
    const origPriceNum = originalPrice !== undefined ? (parseInt(originalPrice, 10) || null) : existingTrip.originalPrice;

    let newSlug: string | undefined = undefined;
    if (body.slug && typeof body.slug === "string") {
      const normalized = body.slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/(^-|-$)+/g, "");
      if (normalized && normalized !== existingTrip.slug) {
        const slugExists = await prisma.trip.findUnique({ where: { slug: normalized } });
        if (!slugExists) {
          newSlug = normalized;
        }
      }
    }

    const updatedTrip = await prisma.$transaction(async (tx) => {
      const trip = await tx.trip.update({
        where: { id: existingTrip.id },
        data: {
          ...(newSlug && { slug: newSlug }),
          ...(title !== undefined && { title: title.trim() }),
          ...(location !== undefined && { location }),
          ...(duration !== undefined && { duration }),
          ...(categoryId !== undefined && {
            categoryId,
            isSpiritual: categoryId === "spiritual-one-day",
            isSunrise: categoryId === "sunrise",
          }),
          ...((body.price !== undefined || basePrice !== undefined) && { basePrice: priceNum, price: priceNum }),
          ...(originalPrice !== undefined && { originalPrice: origPriceNum }),
          ...(description !== undefined && { description }),
          ...(shortDescription !== undefined && { shortDescription }),
          ...(badge !== undefined && { badge }),
          ...(isPublished !== undefined && { isPublished: Boolean(isPublished) }),
          ...(body.isFeatured !== undefined && { isFeatured: Boolean(body.isFeatured) }),
          ...(body.sortOrder !== undefined && { sortOrder: Number(body.sortOrder) || 0 }),
          ...(metaTitle !== undefined && { metaTitle: metaTitle?.trim() || null }),
          ...(metaDescription !== undefined && { metaDescription: metaDescription?.trim() || null }),
        },
      });

      if (highlights !== undefined && Array.isArray(highlights)) {
        await tx.tripHighlight.deleteMany({ where: { tripId: existingTrip.id } });
        if (highlights.length > 0) {
          await tx.tripHighlight.createMany({
            data: highlights.map((h: string | { text: string }, idx: number) => ({
              tripId: existingTrip.id,
              text: typeof h === "string" ? h : h.text,
              sortOrder: idx,
            })),
          });
        }
      }

      if (inclusions !== undefined && Array.isArray(inclusions)) {
        await tx.tripInclusion.deleteMany({ where: { tripId: existingTrip.id } });
        if (inclusions.length > 0) {
          await tx.tripInclusion.createMany({
            data: inclusions.map((inc: string | { text: string }, idx: number) => ({
              tripId: existingTrip.id,
              text: typeof inc === "string" ? inc : inc.text,
              sortOrder: idx,
            })),
          });
        }
      }

      if (exclusions !== undefined && Array.isArray(exclusions)) {
        await tx.tripExclusion.deleteMany({ where: { tripId: existingTrip.id } });
        if (exclusions.length > 0) {
          await tx.tripExclusion.createMany({
            data: exclusions.map((exc: string | { text: string }, idx: number) => ({
              tripId: existingTrip.id,
              text: typeof exc === "string" ? exc : exc.text,
              sortOrder: idx,
            })),
          });
        }
      }

      if (itineraryDays !== undefined && Array.isArray(itineraryDays)) {
        await tx.itineraryDay.deleteMany({ where: { tripId: existingTrip.id } });
        if (itineraryDays.length > 0) {
          await tx.itineraryDay.createMany({
            data: itineraryDays.map((d: { title?: string; description?: string; time?: string }, idx: number) => ({
              tripId: existingTrip.id,
              dayNumber: idx + 1,
              title: d.title || `Day ${idx + 1}`,
              description: d.description || "",
              time: d.time || null,
            })),
          });
        }
      }

      if (notes !== undefined && Array.isArray(notes)) {
        await tx.tripNote.deleteMany({ where: { tripId: existingTrip.id } });
        if (notes.length > 0) {
          await tx.tripNote.createMany({
            data: notes.map((n: string | { noteText: string }, idx: number) => ({
              tripId: existingTrip.id,
              noteText: typeof n === "string" ? n : n.noteText,
              sortOrder: idx,
            })),
          });
        }
      }

      if (pickupPoints !== undefined && Array.isArray(pickupPoints)) {
        await tx.pickupPoint.deleteMany({ where: { tripId: existingTrip.id } });
        if (pickupPoints.length > 0) {
          await tx.pickupPoint.createMany({
            data: pickupPoints.map((p: string | { locationName?: string; name?: string; pickupTime?: string; time?: string; landmark?: string }, idx: number) => ({
              tripId: existingTrip.id,
              locationName: typeof p === "string" ? p : p.locationName || p.name || "",
              pickupTime: typeof p === "string" ? "06:00 AM" : p.pickupTime || p.time || "06:00 AM",
              landmark: typeof p === "string" ? null : p.landmark || null,
              sortOrder: idx,
            })),
          });
        }
      }

      if (body.droppingPoints !== undefined && Array.isArray(body.droppingPoints)) {
        await tx.tripDroppingPoint.deleteMany({ where: { tripId: existingTrip.id } });
        if (body.droppingPoints.length > 0) {
          await tx.tripDroppingPoint.createMany({
            data: body.droppingPoints.map((dp: string | { locationName?: string }, idx: number) => ({
              tripId: existingTrip.id,
              locationName: typeof dp === "string" ? dp : dp.locationName || "",
              sortOrder: idx,
            })),
          });
        }
      }

      if (images !== undefined && Array.isArray(images)) {
        await tx.tripImage.deleteMany({ where: { tripId: existingTrip.id } });
        if (images.length > 0) {
          await tx.tripImage.createMany({
            data: images.map((img: string | { imageUrl: string; altText?: string; caption?: string }, idx: number) => ({
              tripId: existingTrip.id,
              imageUrl: typeof img === "string" ? img : img.imageUrl,
              altText: typeof img === "string" ? null : img.altText || img.caption || null,
              isHero: idx === 0,
              sortOrder: idx,
            })),
          });
        }
      }

      return trip;
    });

    await logAdminActivity(
      `Updated trip: "${updatedTrip.title}"`,
      auth.user.name,
      `Price: ₹${updatedTrip.basePrice}, Status: ${updatedTrip.isPublished ? "Published" : "Hidden"}`
    );

    return NextResponse.json(
      { success: true, message: "Trip updated successfully.", trip: updatedTrip },
      { status: 200 }
    );
  } catch (err: unknown) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN TRIP UPDATE DB ERROR]:", err);
      return NextResponse.json({ error: "Failed to update trip." }, { status: 500 });
    }
    console.warn("[ADMIN TRIP UPDATE DB FALLBACK]: Simulating save in preview mode:", err);
    const { id } = await params;
    const body = await request.json().catch(() => ({}));
    return NextResponse.json(
      { success: true, message: "Trip updated in preview mode.", trip: { id, ...body } },
      { status: 200 }
    );
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const trimmedId = id?.trim();
    if (!trimmedId) {
      return NextResponse.json({ error: "Trip id or slug is required." }, { status: 400 });
    }

    const trip = await prisma.trip.findFirst({
      where: buildTripLookupWhere(trimmedId),
    });

    if (!trip) {
      return NextResponse.json({ error: "Trip not found." }, { status: 404 });
    }

    await prisma.trip.update({
      where: { id: trip.id },
      data: { isActive: false, isPublished: false },
    });

    await moveItemToTrash({
      originalId: trip.id,
      type: "trip",
      title: trip.title,
      data: {
        id: trip.id,
        title: trip.title,
        slug: trip.slug,
        basePrice: trip.basePrice,
      },
    });

    await logAdminActivity(
      `Moved trip to Trash: "${trip.title}"`,
      auth.user.name,
      `Can be restored anytime from Trash`
    );

    return NextResponse.json(
      {
        success: true,
        message: `"${trip.title}" was safely moved to Trash. You can restore it anytime.`,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN TRIP DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to delete trip." }, { status: 500 });
  }
}
