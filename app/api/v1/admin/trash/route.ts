import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { getTrashItems, removeItemFromTrash, logAdminActivity } from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const items = await getTrashItems();
    return NextResponse.json({ items, trash: items }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN TRASH GET DB FALLBACK]:", err);
    return NextResponse.json({ items: [], trash: [] }, { status: 200 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { trashId, action } = body;
    const targetAction = action || "restore";

    if (!trashId) {
      return NextResponse.json({ error: "Trash item ID is required." }, { status: 400 });
    }

    const item = await removeItemFromTrash(trashId);
    if (!item) {
      return NextResponse.json({ error: "Item not found in Trash." }, { status: 404 });
    }

    if (targetAction === "restore") {
      if (item.type === "trip") {
        await prisma.trip.update({
          where: { id: item.originalId },
          data: { isActive: true, isPublished: false }, // restored as draft
        });
      }

      await logAdminActivity(
        `Restored from Trash: "${item.title}"`,
        auth.user.name,
        `Item restored to draft status`
      );

      return NextResponse.json(
        { success: true, message: `"${item.title}" was restored successfully.` },
        { status: 200 }
      );
    } else if (action === "permanent_delete") {
      if (item.type === "trip") {
        // Remove permanently
        await prisma.trip.delete({ where: { id: item.originalId } });
      }

      await logAdminActivity(
        `Permanently deleted: "${item.title}"`,
        auth.user.name
      );

      return NextResponse.json(
        { success: true, message: `"${item.title}" was permanently deleted.` },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  } catch (err: unknown) {
    console.error("[ADMIN TRASH RESTORE ERROR]:", err);
    return NextResponse.json({ error: "Failed to process trash action." }, { status: 500 });
  }
}
