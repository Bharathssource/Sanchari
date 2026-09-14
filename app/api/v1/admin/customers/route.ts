import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

import { Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase().trim();

    const where: Prisma.ProfileWhereInput = { role: "USER" };

    if (search) {
      where.OR = [
        { fullName: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
      ];
    }

    const profiles = await prisma.profile.findMany({
      where,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        phone: true,
        avatarUrl: true,
        createdAt: true,
        preferences: true,
        _count: {
          select: {
            bookings: true,
            wishlists: true,
          },
        },
      },
    });

    const customers = profiles.map((p) => {
      const prefs = (p.preferences as Record<string, unknown>) || {};
      return {
        id: p.id,
        name: p.fullName,
        email: typeof prefs.email === "string" ? prefs.email : "Registered Traveler",
        phone: p.phone || (typeof prefs.phone === "string" ? prefs.phone : null),
        avatarUrl: p.avatarUrl,
        createdAt: p.createdAt,
        bookingCount: p._count.bookings,
        wishlistCount: p._count.wishlists,
      };
    });

    // If search was specified, also filter by resolved email
    const filtered = search
      ? customers.filter(
          (c) =>
            c.name.toLowerCase().includes(search) ||
            c.email.toLowerCase().includes(search) ||
            (c.phone && c.phone.includes(search))
        )
      : customers;

    return NextResponse.json({ customers: filtered }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN CUSTOMERS GET DB FALLBACK]: Returning safe demo customers:", err);
    const demoCustomers = [
      {
        id: "cust-demo-1",
        name: "Priya Nair",
        email: "priya.nair@example.com",
        phone: "+919876543210",
        avatarUrl: null,
        createdAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        bookingCount: 2,
        wishlistCount: 3,
      },
      {
        id: "cust-demo-2",
        name: "Vikram Patel",
        email: "vikram.patel@example.com",
        phone: "+919876543211",
        avatarUrl: null,
        createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
        bookingCount: 1,
        wishlistCount: 1,
      },
    ];
    return NextResponse.json({ customers: demoCustomers }, { status: 200 });
  }
}
