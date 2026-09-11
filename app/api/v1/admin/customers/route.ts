import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.toLowerCase().trim();

    const where: any = { role: "USER" };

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
      const prefs = (p.preferences as any) || {};
      return {
        id: p.id,
        name: p.fullName,
        email: prefs.email || "Registered Traveler",
        phone: p.phone || prefs.phone || null,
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
    console.error("[ADMIN CUSTOMERS GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load customers." }, { status: 500 });
  }
}
