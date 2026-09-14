import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getCustomerNotes, addCustomerNote, logAdminActivity } from "@/lib/admin-cms";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const notes = await getCustomerNotes(id);
    return NextResponse.json({ notes }, { status: 200 });
  } catch (err: unknown) {
    console.error("[CUSTOMER NOTES GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load notes." }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { note } = body;

    if (!note || !note.trim()) {
      return NextResponse.json({ error: "Note text is required." }, { status: 400 });
    }

    const created = await addCustomerNote(id, auth.user.name, note.trim());
    await logAdminActivity(`Added internal note to customer ${id}`, auth.user.name);

    return NextResponse.json({ success: true, note: created }, { status: 201 });
  } catch (err: unknown) {
    console.error("[CUSTOMER NOTE CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to add note." }, { status: 500 });
  }
}
