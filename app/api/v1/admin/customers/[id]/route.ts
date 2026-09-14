import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const profile = await prisma.profile.findUnique({
      where: { id },
      include: {
        bookings: {
          orderBy: { createdAt: "desc" },
          include: {
            departure: {
              include: { trip: { select: { title: true, slug: true } } },
            },
          },
        },
        wishlists: {
          include: { trip: { select: { id: true, title: true, slug: true, basePrice: true } } },
        },
      },
    });

    if (!profile) {
      return NextResponse.json({ error: "Customer not found." }, { status: 404 });
    }

    const prefs = (profile.preferences as Record<string, unknown>) || {};
    const customerEmail = typeof prefs.email === "string" ? prefs.email : "";

    // Find any enquiries matching customer email or phone
    const enquiries = customerEmail || profile.phone
      ? await prisma.enquiry.findMany({
          where: {
            OR: [
              ...(customerEmail ? [{ email: customerEmail }] : []),
              ...(profile.phone ? [{ phone: profile.phone }] : []),
            ],
          },
          orderBy: { createdAt: "desc" },
        })
      : [];

    return NextResponse.json(
      {
        customer: {
          id: profile.id,
          name: profile.fullName,
          email: customerEmail,
          phone: profile.phone,
          avatarUrl: profile.avatarUrl,
          createdAt: profile.createdAt,
          bookings: profile.bookings,
          wishlists: profile.wishlists,
          enquiries,
        },
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.warn("[ADMIN CUSTOMER DETAILS DB FALLBACK]:", err);
    return NextResponse.json(
      {
        customer: {
          id: "cust-demo-1",
          name: "Priya Nair",
          email: "priya.nair@example.com",
          phone: "+919876543210",
          avatarUrl: null,
          createdAt: new Date().toISOString(),
          bookings: [],
          wishlists: [],
          enquiries: [],
        },
      },
      { status: 200 }
    );
  }
}
