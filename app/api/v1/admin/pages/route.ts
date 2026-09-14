import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  logAdminActivity,
  moveItemToTrash,
  CustomPage,
  getCustomPages,
  saveCustomPages,
} from "@/lib/admin-cms";

const RESERVED_SLUGS = [
  "admin",
  "api",
  "auth",
  "login",
  "signup",
  "search",
  "upcoming",
  "one-day-trips",
  "two-day-trips",
  "three-day-trips",
  "sunrise-treks",
  "destinations",
  "cart",
  "wishlist",
  "bookings",
  "contact",
  "cancellation-refund",
  "cancellation-policy",
  "privacy",
  "privacy-policy",
  "terms",
  "terms-and-conditions",
  "reviews",
  "forgot-password",
  "package",
  "logo-preview",
];

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const pages = await getCustomPages();
    return NextResponse.json({ pages }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN PAGES GET ERROR]:", err);
    return NextResponse.json({ pages: [] }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { title, slug: inputSlug, content, seoTitle, metaDescription, ogImage } = body;

    if (!title || !title.trim()) {
      return NextResponse.json({ error: "Page title is required." }, { status: 400 });
    }

    const cleanSlug = (inputSlug || title)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .trim();

    if (!cleanSlug) {
      return NextResponse.json({ error: "A valid URL slug is required." }, { status: 400 });
    }

    if (RESERVED_SLUGS.includes(cleanSlug)) {
      return NextResponse.json(
        { error: `The slug "${cleanSlug}" is reserved by the system and cannot be used.` },
        { status: 400 }
      );
    }

    const pages = await getCustomPages();

    if (pages.some((p) => p.slug === cleanSlug)) {
      return NextResponse.json(
        { error: `A page with the slug "${cleanSlug}" already exists. Please choose a unique slug.` },
        { status: 400 }
      );
    }

    const newPage: CustomPage = {
      id: `page_${Date.now()}`,
      title: title.trim(),
      slug: cleanSlug,
      content: content || "",
      seoTitle: seoTitle?.trim() || `${title.trim()} | Sanchari`,
      metaDescription: metaDescription?.trim() || `Explore ${title.trim()} with Sanchari.`,
      ogImage: ogImage?.trim() || "/images/hero/hero-sunrise.jpg",
      sections: [],
      lastUpdated: new Date().toISOString().split("T")[0],
      isPublished: true,
    };

    const updated = [...pages, newPage];
    await saveCustomPages(updated);

    await logAdminActivity(`Created new page: "${newPage.title}" (/${newPage.slug})`, auth.user.name);

    return NextResponse.json({ success: true, page: newPage }, { status: 201 });
  } catch (err: unknown) {
    console.error("[ADMIN PAGE CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create page." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { page } = body;

    if (!page || !page.id) {
      return NextResponse.json({ error: "Valid page object required." }, { status: 400 });
    }

    const pages = await getCustomPages();

    const existingIndex = pages.findIndex((p) => p.id === page.id);
    if (existingIndex === -1) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    // Slug collision validation if slug changed
    const targetSlug = page.slug
      ? page.slug.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").trim()
      : pages[existingIndex].slug;

    if (RESERVED_SLUGS.includes(targetSlug)) {
      return NextResponse.json(
        { error: `The slug "${targetSlug}" is reserved by the system.` },
        { status: 400 }
      );
    }

    const collision = pages.find((p) => p.slug === targetSlug && p.id !== page.id);
    if (collision) {
      return NextResponse.json(
        { error: `The slug "${targetSlug}" is already in use by page "${collision.title}".` },
        { status: 400 }
      );
    }

    const updatedPage: CustomPage = {
      ...pages[existingIndex],
      ...page,
      slug: targetSlug,
      lastUpdated: new Date().toISOString().split("T")[0],
    };

    const updatedList = [...pages];
    updatedList[existingIndex] = updatedPage;

    await saveCustomPages(updatedList);

    await logAdminActivity(`Updated page: "${updatedPage.title}" (/${updatedPage.slug})`, auth.user.name);

    return NextResponse.json({ success: true, page: updatedPage }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN PAGE UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update page." }, { status: 500 });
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
    const slug = searchParams.get("slug");

    if (!id && !slug) {
      return NextResponse.json({ error: "Page id or slug required." }, { status: 400 });
    }

    const pages = await getCustomPages();

    const targetPage = pages.find((p) => (id ? p.id === id : p.slug === slug));
    if (!targetPage) {
      return NextResponse.json({ error: "Page not found." }, { status: 404 });
    }

    // Soft-delete to Trash Bin
    await moveItemToTrash({
      originalId: targetPage.id,
      type: "page",
      title: targetPage.title,
      data: targetPage as unknown as Record<string, unknown>,
    });

    const filtered = pages.filter((p) => p.id !== targetPage.id);

    await saveCustomPages(filtered);

    await logAdminActivity(`Moved page "${targetPage.title}" to Trash Bin`, auth.user.name);

    return NextResponse.json(
      { success: true, message: "Page moved to Trash Bin successfully." },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN PAGE DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to delete page." }, { status: 500 });
  }
}
