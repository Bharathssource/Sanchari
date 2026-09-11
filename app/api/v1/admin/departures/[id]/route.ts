import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import { DepartureStatus } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { startDate, endDate, totalSeats, availableSeats, priceOverride, status } = body;

    const existing = await prisma.tripDeparture.findUnique({
      where: { id },
      include: { trip: { select: { title: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Departure not found." }, { status: 404 });
    }

    const updated = await prisma.tripDeparture.update({
      where: { id },
      data: {
        ...(startDate && { startDate: new Date(startDate) }),
        ...(endDate && { endDate: new Date(endDate) }),
        ...(totalSeats !== undefined && { totalSeats: parseInt(totalSeats, 10) }),
        ...(availableSeats !== undefined && { availableSeats: parseInt(availableSeats, 10) }),
        ...(priceOverride !== undefined && { priceOverride: priceOverride ? parseInt(priceOverride, 10) : null }),
        ...(status && { status: status as DepartureStatus }),
      },
      include: { trip: { select: { title: true } } },
    });

    await logAdminActivity(
      `Updated departure for "${updated.trip.title}"`,
      auth.user.name,
      `Status: ${updated.status}, Available Seats: ${updated.availableSeats}`
    );

    return NextResponse.json(
      { success: true, message: "Departure updated successfully.", departure: updated },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN DEPARTURE UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update departure." }, { status: 500 });
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const existing = await prisma.tripDeparture.findUnique({
      where: { id },
      include: { trip: { select: { title: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Departure not found." }, { status: 404 });
    }

    await prisma.tripDeparture.delete({ where: { id } });

    await logAdminActivity(
      `Deleted departure for "${existing.trip.title}"`,
      auth.user.name,
      `Batch removed`
    );

    return NextResponse.json(
      { success: true, message: "Departure removed successfully." },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN DEPARTURE DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to delete departure." }, { status: 500 });
  }
}
