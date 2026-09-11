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
    console.error("[ADMIN CATEGORIES GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load categories." }, { status: 500 });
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
