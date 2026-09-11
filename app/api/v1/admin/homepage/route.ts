import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { getHomepageSections, saveHomepageSections, logAdminActivity } from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const sections = await getHomepageSections();
    return NextResponse.json({ sections }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN HOMEPAGE GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load homepage sections." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { sections } = body;

    if (!Array.isArray(sections)) {
      return NextResponse.json({ error: "Sections must be an array." }, { status: 400 });
    }

    await saveHomepageSections(sections);
    await logAdminActivity(
      "Updated Homepage Layout",
      auth.user.name,
      `${sections.length} sections ordered/configured`
    );

    return NextResponse.json(
      { success: true, message: "Homepage layout updated.", sections },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN HOMEPAGE UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update homepage." }, { status: 500 });
  }
}
