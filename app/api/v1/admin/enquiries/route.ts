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
    console.error("[ADMIN ENQUIRIES GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load enquiries." }, { status: 500 });
  }
}
