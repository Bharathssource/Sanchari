import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { EnquiryStatus, Prisma } from "@prisma/client";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const url = new URL(request.url);
    const status = url.searchParams.get("status");
    const search = url.searchParams.get("search")?.toLowerCase().trim();

    const where: Prisma.EnquiryWhereInput = {};
    if (status && status !== "all") where.status = status as EnquiryStatus;
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { tripTitle: { contains: search, mode: "insensitive" } },
      ];
    }

    const enquiries = await prisma.enquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        trip: {
          select: {
            id: true,
            title: true,
            slug: true,
            basePrice: true,
            images: { take: 1, orderBy: { sortOrder: "asc" } },
          },
        },
      },
    });

    return NextResponse.json({ enquiries }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN ENQUIRIES GET DB FALLBACK]: Returning safe demo enquiries:", err);
    const demoEnquiries = [
      {
        id: "enq-demo-1",
        name: "DEMO: Rahul Sharma",
        phone: "+91 98XXX XXXXX (Demo)",
        email: "demo.traveler1@example.com",
        preferredDate: "2026-10-10",
        numGuests: 2,
        status: "NEW",
        message: "Enquiring about upcoming weekend batch for Gokarna Beach Trek.",
        tripTitle: "Gokarna Beach Trek with Camping",
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        trip: { id: "gokarna-beach-trek-camping", title: "Gokarna Beach Trek with Camping", slug: "gokarna-beach-trek-camping", basePrice: 4199, price: 4199, heroImage: "/images/trips/two-day-gokarna.jpeg", images: [{ imageUrl: "/images/trips/two-day-gokarna.jpeg" }] },
      },
      {
        id: "enq-demo-2",
        name: "DEMO: Ananya Iyer",
        phone: "+91 97XXX XXXXX (Demo)",
        email: "demo.traveler2@example.com",
        preferredDate: "2026-10-12",
        numGuests: 4,
        status: "CONTACTED",
        message: "Family group trip to Mysore Palace & Srirangapatna.",
        tripTitle: "Mysore One Day Trip",
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        trip: { id: "mysore-one-day-trip", title: "Mysore One Day Trip", slug: "mysore-one-day-trip", basePrice: 1299, price: 1299, heroImage: "/images/trips/one-day-mysore.jpeg", images: [{ imageUrl: "/images/trips/one-day-mysore.jpeg" }] },
      },
    ];
    return NextResponse.json({ enquiries: demoEnquiries }, { status: 200 });
  }
}
