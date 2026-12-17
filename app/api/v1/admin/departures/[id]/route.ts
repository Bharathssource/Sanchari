import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import {
  isUuid,
  validateUpdateDeparturePayload,
} from "@/lib/validations/departure";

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
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid departure ID." }, { status: 400 });
    }

    const body = await request.json().catch(() => null);

    const existing = await prisma.tripDeparture.findUnique({
      where: { id },
      include: { trip: { select: { title: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Departure not found." }, { status: 404 });
    }

    const validation = validateUpdateDeparturePayload(body, existing);
    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const {
      startDate,
      endDate,
      totalSeats,
      availableSeats,
      priceOverride,
      status,
    } = validation.data;

    const updated = await prisma.tripDeparture.update({
      where: { id },
      data: {
        ...(startDate !== undefined && { startDate }),
        ...(endDate !== undefined && { endDate }),
        ...(totalSeats !== undefined && { totalSeats }),
        ...(availableSeats !== undefined && { availableSeats }),
        ...(priceOverride !== undefined && { priceOverride }),
        ...(status !== undefined && { status }),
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
    if (!isUuid(id)) {
      return NextResponse.json({ error: "Invalid departure ID." }, { status: 400 });
    }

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
