import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity, globalForCms, AdminCategoryItem, isProductionDatabaseEnforced } from "@/lib/admin-cms";

type InMemoryCategory = AdminCategoryItem;

const DEFAULT_CATEGORIES: InMemoryCategory[] = [
  { id: "one-day", name: "One Day Trips", title: "One Day Trips", slug: "one-day", description: "Full-day weekend expeditions from Bangalore", _count: { trips: 5 } },
  { id: "spiritual-one-day", name: "Spiritual One Day Trips", title: "Spiritual One Day Trips", slug: "spiritual-one-day", description: "Sacred temple architecture and ancient pilgrimage trails", _count: { trips: 3 } },
  { id: "two-day", name: "Two Day Trips", title: "Two Day Trips", slug: "two-day", description: "Weekend getaways with overnight stays", _count: { trips: 8 } },
  { id: "three-day", name: "Three Day Trips", title: "Three Day Trips", slug: "three-day", description: "Extended long-weekend adventures", _count: { trips: 2 } },
  { id: "sunrise", name: "Sunrise Treks", title: "Sunrise Treks", slug: "sunrise", description: "Early morning twilight climbs and cloud beds", _count: { trips: 5 } },
];

function getCategoriesStore(): InMemoryCategory[] {
  if (Array.isArray(globalForCms.__sanchari_categories) && globalForCms.__sanchari_categories.length > 0) {
    return globalForCms.__sanchari_categories;
  }
  globalForCms.__sanchari_categories = [...DEFAULT_CATEGORIES];
  return globalForCms.__sanchari_categories;
}

function setCategoriesStore(cats: InMemoryCategory[]): void {
  globalForCms.__sanchari_categories = cats;
}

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
    return NextResponse.json({ categories: getCategoriesStore() }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { title, slug: customSlug, description, heroImage } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Category title is required." }, { status: 400 });
    }

    const slug = (customSlug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .trim();

    try {
      // Check collision in database
      const existing = await prisma.category.findFirst({
        where: { OR: [{ id: slug }, { slug }] },
      });

      if (existing) {
        return NextResponse.json(
          { error: `Category with slug "${slug}" already exists. Please choose a unique title or slug.` },
          { status: 400 }
        );
      }

      const category = await prisma.category.create({
        data: {
          id: slug,
          title: title.trim(),
          slug,
          description: description || `Curated ${title.trim()} experiences.`,
          heroImage: heroImage || "/images/hero/hero-sunrise.jpg",
        },
      });

      await logAdminActivity(`Created category: "${category.title}" (/${category.slug})`, auth.user.name);

      return NextResponse.json({ success: true, category }, { status: 201 });
    } catch (dbErr) {
      if (isProductionDatabaseEnforced()) {
        console.error("[ADMIN CATEGORY CREATE DB ERROR]:", dbErr);
        throw dbErr;
      }
      console.warn("[ADMIN CATEGORY CREATE DB FALLBACK]: Saving to in-memory categories cache:", dbErr);
      const store = getCategoriesStore();
      const existsInMemory = store.some((c) => c.slug === slug || c.id === slug);
      if (existsInMemory) {
        return NextResponse.json(
          { error: `Category with slug "${slug}" already exists. Please choose a unique title or slug.` },
          { status: 400 }
        );
      }

      const newCategory: InMemoryCategory = {
        id: slug,
        name: title.trim(),
        title: title.trim(),
        slug,
        description: description || `Curated ${title.trim()} experiences.`,
        heroImage: heroImage || "/images/hero/hero-sunrise.jpg",
        _count: { trips: 0 },
      };

      const updated = [...store, newCategory];
      setCategoriesStore(updated);
      await logAdminActivity(`Created category: "${newCategory.title}" (/${newCategory.slug})`, auth.user.name);

      return NextResponse.json({ success: true, category: newCategory }, { status: 201 });
    }
  } catch (err: unknown) {
    console.error("[ADMIN CATEGORY CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { id, title, slug: targetSlug, description, heroImage } = body;

    if (!id) {
      return NextResponse.json({ error: "Category id is required." }, { status: 400 });
    }

    try {
      const existing = await prisma.category.findUnique({
        where: { id },
      });

      if (!existing) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }

      // Check slug collision if slug is changing
      if (targetSlug && targetSlug !== existing.slug) {
        const collision = await prisma.category.findFirst({
          where: { slug: targetSlug, id: { not: id } },
        });
        if (collision) {
          return NextResponse.json(
            { error: `Slug "${targetSlug}" is already in use by category "${collision.title}".` },
            { status: 400 }
          );
        }
      }

      const updated = await prisma.category.update({
        where: { id },
        data: {
          title: title ? title.trim() : existing.title,
          slug: targetSlug ? targetSlug.trim() : existing.slug,
          description: description !== undefined ? description : existing.description,
          heroImage: heroImage !== undefined ? heroImage : existing.heroImage,
        },
      });

      await logAdminActivity(`Updated category: "${updated.title}"`, auth.user.name);

      return NextResponse.json({ success: true, category: updated }, { status: 200 });
    } catch (dbErr) {
      if (isProductionDatabaseEnforced()) {
        console.error("[ADMIN CATEGORY UPDATE DB ERROR]:", dbErr);
        throw dbErr;
      }
      console.warn("[ADMIN CATEGORY UPDATE DB FALLBACK]: Updating in-memory categories cache:", dbErr);
      const store = getCategoriesStore();
      const catIndex = store.findIndex((c) => c.id === id);
      if (catIndex === -1) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }
      const existing = store[catIndex];
      const updated = {
        ...existing,
        title: title ? title.trim() : existing.title,
        name: title ? title.trim() : existing.title,
        slug: targetSlug ? targetSlug.trim() : existing.slug,
        description: description !== undefined ? description : existing.description,
        heroImage: heroImage !== undefined ? heroImage : existing.heroImage,
      };
      const updatedStore = [...store];
      updatedStore[catIndex] = updated;
      setCategoriesStore(updatedStore);
      await logAdminActivity(`Updated category: "${updated.title}"`, auth.user.name);
      return NextResponse.json({ success: true, category: updated }, { status: 200 });
    }
  } catch (err: unknown) {
    console.error("[ADMIN CATEGORY UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Category id is required." }, { status: 400 });
    }

    try {
      const category = await prisma.category.findUnique({
        where: { id },
        include: { _count: { select: { trips: true } } },
      });

      if (!category) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }

      // Safety check: Cannot delete category if packages still depend on it!
      if (category._count.trips > 0) {
        return NextResponse.json(
          {
            error: `Cannot delete category "${category.title}" because ${category._count.trips} tour packages are currently assigned to it. Please reassign those packages first.`,
          },
          { status: 400 }
        );
      }

      await prisma.category.delete({
        where: { id },
      });

      await logAdminActivity(`Deleted category: "${category.title}"`, auth.user.name);

      return NextResponse.json(
        { success: true, message: `Category "${category.title}" was deleted successfully.` },
        { status: 200 }
      );
    } catch (dbErr) {
      if (isProductionDatabaseEnforced()) {
        console.error("[ADMIN CATEGORY DELETE DB ERROR]:", dbErr);
        throw dbErr;
      }
      console.warn("[ADMIN CATEGORY DELETE DB FALLBACK]: Deleting from in-memory categories cache:", dbErr);
      const store = getCategoriesStore();
      const cat = store.find((c) => c.id === id);
      if (!cat) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }
      if (cat._count.trips > 0) {
        return NextResponse.json(
          {
            error: `Cannot delete category "${cat.title}" because ${cat._count.trips} tour packages are currently assigned to it. Please reassign those packages first.`,
          },
          { status: 400 }
        );
      }
      const filtered = store.filter((c) => c.id !== id);
      setCategoriesStore(filtered);
      await logAdminActivity(`Deleted category: "${cat.title}"`, auth.user.name);
      return NextResponse.json(
        { success: true, message: `Category "${cat.title}" was deleted successfully.` },
        { status: 200 }
      );
    }
  } catch (err: unknown) {
    console.error("[ADMIN CATEGORY DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
