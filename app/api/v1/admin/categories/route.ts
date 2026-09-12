import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { trips: true } },
      },
    });

    return NextResponse.json({ categories }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN CATEGORIES GET DB FALLBACK]: Returning canonical categories:", err);
    const fallbackCategories = [
      { id: "one-day", name: "One Day Trips", title: "One Day Trips", slug: "one-day", description: "Full-day weekend expeditions from Bangalore", _count: { trips: 5 } },
      { id: "spiritual-one-day", name: "Spiritual One Day Trips", title: "Spiritual One Day Trips", slug: "spiritual-one-day", description: "Sacred temple architecture and ancient pilgrimage trails", _count: { trips: 3 } },
      { id: "two-day", name: "Two Day Trips", title: "Two Day Trips", slug: "two-day", description: "Weekend getaways with overnight stays", _count: { trips: 8 } },
      { id: "three-day", name: "Three Day Trips", title: "Three Day Trips", slug: "three-day", description: "Extended long-weekend adventures", _count: { trips: 2 } },
      { id: "sunrise", name: "Sunrise Treks", title: "Sunrise Treks", slug: "sunrise", description: "Early morning twilight climbs and cloud beds", _count: { trips: 5 } },
    ];
    return NextResponse.json({ categories: fallbackCategories }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { title, description, heroImage } = body;

    if (!title) {
      return NextResponse.json({ error: "Category title is required." }, { status: 400 });
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").trim();
    const id = slug;

    const category = await prisma.category.create({
      data: {
        id,
        title: title.trim(),
        slug,
        description: description || `Curated ${title} experiences.`,
        heroImage: heroImage || "/images/hero/hero-sunrise.jpg",
      },
    });

    await logAdminActivity(`Created category: "${category.title}"`, auth.user.name);

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (err: unknown) {
    console.error("[ADMIN CATEGORY CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
