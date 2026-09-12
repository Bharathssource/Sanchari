import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";

export const DEFAULT_PAGES = [
  {
    id: "terms",
    title: "Terms & Conditions",
    slug: "terms-and-conditions",
    lastUpdated: "2026-08-15",
    isPublished: true,
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    slug: "privacy-policy",
    lastUpdated: "2026-08-15",
    isPublished: true,
  },
  {
    id: "cancellation",
    title: "Cancellation & Refund Policy",
    slug: "cancellation-refund",
    lastUpdated: "2026-08-15",
    isPublished: true,
  },
  {
    id: "contact",
    title: "Contact Us",
    slug: "contact",
    lastUpdated: "2026-08-15",
    isPublished: true,
  },
];

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "custom_website_pages" },
    });

    const pages = setting?.value ? JSON.parse(setting.value) : DEFAULT_PAGES;
    return NextResponse.json({ pages }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN PAGES GET DB FALLBACK]: Returning DEFAULT_PAGES:", err);
    return NextResponse.json({ pages: DEFAULT_PAGES }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { title, content } = body;

    if (!title) {
      return NextResponse.json({ error: "Page title is required." }, { status: 400 });
    }

    const slug = title.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").trim();

    const setting = await prisma.siteSetting.findUnique({
      where: { key: "custom_website_pages" },
    });
    const pages = setting?.value ? JSON.parse(setting.value) : DEFAULT_PAGES;

    const newPage = {
      id: `page_${Date.now()}`,
      title: title.trim(),
      slug,
      content: content || "",
      lastUpdated: new Date().toISOString().split("T")[0],
      isPublished: true,
    };

    const updated = [...pages, newPage];
    await prisma.siteSetting.upsert({
      where: { key: "custom_website_pages" },
      update: { value: JSON.stringify(updated) },
      create: {
        key: "custom_website_pages",
        value: JSON.stringify(updated),
        category: "content",
        description: "Custom website pages managed by client",
      },
    });

    await logAdminActivity(`Created new page: "${newPage.title}"`, auth.user.name);

    return NextResponse.json({ success: true, page: newPage }, { status: 201 });
  } catch (err: unknown) {
    console.error("[ADMIN PAGE CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create page." }, { status: 500 });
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

    const setting = await prisma.siteSetting.findUnique({
      where: { key: "custom_website_pages" },
    });
    const pages = setting?.value ? JSON.parse(setting.value) : DEFAULT_PAGES;

    const filtered = pages.filter(
      (p: { id: string; slug: string }) => (id ? p.id !== id : true) && (slug ? p.slug !== slug : true)
    );

    await prisma.siteSetting.upsert({
      where: { key: "custom_website_pages" },
      update: { value: JSON.stringify(filtered) },
      create: {
        key: "custom_website_pages",
        value: JSON.stringify(filtered),
        category: "content",
        description: "Custom website pages managed by client",
      },
    });

    await logAdminActivity(`Deleted page ${id || slug}`, auth.user.name);

    return NextResponse.json({ success: true, message: "Page deleted successfully." }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN PAGE DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to delete page." }, { status: 500 });
  }
}
