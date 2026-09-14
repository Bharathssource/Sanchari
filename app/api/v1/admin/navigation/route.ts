import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getNavigationItems,
  saveNavigationItems,
  logAdminActivity,
  NavigationItem,
  DEFAULT_NAVIGATION_ITEMS,
} from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const items = await getNavigationItems();
    return NextResponse.json({ items }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN NAVIGATION GET ERROR]:", err);
    return NextResponse.json({ items: DEFAULT_NAVIGATION_ITEMS }, { status: 200 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json({ error: "Array of navigation items required." }, { status: 400 });
    }

    const validated: NavigationItem[] = items.map((item, idx) => ({
      id: item.id || `nav_${Date.now()}_${idx}`,
      name: String(item.name || "").trim(),
      href: String(item.href || "").trim(),
      isVisible: item.isVisible !== false,
      order: idx + 1,
      isExternal: Boolean(item.isExternal),
    }));

    await saveNavigationItems(validated);
    await logAdminActivity("Updated Public Navigation Bar Menu", auth.user.name);

    return NextResponse.json(
      { success: true, message: "Navigation updated successfully.", items: validated },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN NAVIGATION PUT ERROR]:", err);
    return NextResponse.json({ error: "Failed to update navigation." }, { status: 500 });
  }
}
