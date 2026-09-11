import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminActivity } from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const activities = await getAdminActivity(50);
    return NextResponse.json({ activities }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN ACTIVITY GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load activity." }, { status: 500 });
  }
}
