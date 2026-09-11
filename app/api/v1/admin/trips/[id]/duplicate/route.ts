import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const sourceTrip = await prisma.trip.findUnique({
      where: { id },
      include: {
        images: true,
        highlights: true,
        inclusions: true,
        exclusions: true,
        itineraryDays: true,
        pickupPoints: true,
        notes: true,
      },
    });

    if (!sourceTrip) {
      return NextResponse.json({ error: "Source trip not found." }, { status: 404 });
    }

    const copyTitle = `${sourceTrip.title} (Copy)`;
    const copySlug = `${sourceTrip.slug}-copy-${Date.now().toString().slice(-4)}`;

    const duplicatedTrip = await prisma.$transaction(async (tx) => {
      const newTrip = await tx.trip.create({
        data: {
          title: copyTitle,
          slug: copySlug,
          location: sourceTrip.location,
          duration: sourceTrip.duration,
          categoryId: sourceTrip.categoryId,
          basePrice: sourceTrip.basePrice,
          price: sourceTrip.price,
          originalPrice: sourceTrip.originalPrice,
          description: sourceTrip.description,
          shortDescription: sourceTrip.shortDescription,
          badge: sourceTrip.badge,
          isPublished: false, // Default to Draft for safe editing
          isActive: true,
          sortOrder: sourceTrip.sortOrder + 1,
        },
      });

      // Copy images
      if (sourceTrip.images.length > 0) {
        await tx.tripImage.createMany({
          data: sourceTrip.images.map((img) => ({
            tripId: newTrip.id,
            imageUrl: img.imageUrl,
            altText: img.altText,
            isHero: img.isHero,
            sortOrder: img.sortOrder,
          })),
        });
      }

      // Copy highlights
      if (sourceTrip.highlights.length > 0) {
        await tx.tripHighlight.createMany({
          data: sourceTrip.highlights.map((h) => ({
            tripId: newTrip.id,
            text: h.text,
            sortOrder: h.sortOrder,
          })),
        });
      }

      // Copy inclusions
      if (sourceTrip.inclusions.length > 0) {
        await tx.tripInclusion.createMany({
          data: sourceTrip.inclusions.map((i) => ({
            tripId: newTrip.id,
            text: i.text,
            sortOrder: i.sortOrder,
          })),
        });
      }

      // Copy exclusions
      if (sourceTrip.exclusions.length > 0) {
        await tx.tripExclusion.createMany({
          data: sourceTrip.exclusions.map((e) => ({
            tripId: newTrip.id,
            text: e.text,
            sortOrder: e.sortOrder,
          })),
        });
      }

      // Copy itinerary days
      if (sourceTrip.itineraryDays.length > 0) {
        await tx.itineraryDay.createMany({
          data: sourceTrip.itineraryDays.map((d) => ({
            tripId: newTrip.id,
            dayNumber: d.dayNumber,
            title: d.title,
            description: d.description,
            time: d.time,
          })),
        });
      }

      // Copy pickup points
      if (sourceTrip.pickupPoints.length > 0) {
        await tx.pickupPoint.createMany({
          data: sourceTrip.pickupPoints.map((p) => ({
            tripId: newTrip.id,
            locationName: p.locationName,
            pickupTime: p.pickupTime,
            landmark: p.landmark,
            sortOrder: p.sortOrder,
          })),
        });
      }

      // Copy notes
      if (sourceTrip.notes.length > 0) {
        await tx.tripNote.createMany({
          data: sourceTrip.notes.map((n) => ({
            tripId: newTrip.id,
            noteText: n.noteText,
            sortOrder: n.sortOrder,
          })),
        });
      }

      return newTrip;
    });

    await logAdminActivity(
      `Duplicated trip: "${sourceTrip.title}" → "${copyTitle}"`,
      auth.user.name,
      `Saved as Draft ready to customize`
    );

    return NextResponse.json(
      {
        success: true,
        message: `Successfully created a copy: "${copyTitle}".`,
        trip: duplicatedTrip,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN DUPLICATE TRIP ERROR]:", err);
    return NextResponse.json({ error: "Failed to duplicate trip." }, { status: 500 });
  }
}
