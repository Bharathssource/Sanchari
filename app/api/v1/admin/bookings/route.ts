import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import { BookingStatus, PaymentStatus } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const bookings = await prisma.booking.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        departure: {
          include: {
            trip: {
              select: { id: true, title: true, slug: true, location: true, price: true },
            },
          },
        },
        user: {
          select: { id: true, fullName: true, phone: true },
        },
        passengers: true,
        pickupPoint: true,
      },
    });

    return NextResponse.json({ bookings }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN BOOKINGS GET ERROR]: DB query failed, returning fallback:", err);
    return NextResponse.json({ bookings: [] }, { status: 200 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { id, status, paymentStatus } = body;

    if (!id) {
      return NextResponse.json({ error: "Booking ID is required." }, { status: 400 });
    }

    const updated = await prisma.booking.update({
      where: { id },
      data: {
        ...(status ? { status: status as BookingStatus } : {}),
        ...(paymentStatus ? { paymentStatus: paymentStatus as PaymentStatus } : {}),
      },
      include: {
        departure: { include: { trip: true } },
        passengers: true,
      },
    });

    await logAdminActivity(
      `Updated booking ${updated.bookingRef} (Status: ${updated.status}, Payment: ${updated.paymentStatus})`,
      auth.user.name
    );

    return NextResponse.json({ success: true, booking: updated }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN BOOKINGS PUT ERROR]:", err);
    return NextResponse.json({ error: "Failed to update booking." }, { status: 500 });
  }
}
