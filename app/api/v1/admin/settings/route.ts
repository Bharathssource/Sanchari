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
    const rawSettings = await prisma.siteSetting.findMany({
      orderBy: { key: "asc" },
    });

    const settingsMap: Record<string, string> = {};
    for (const s of rawSettings) {
      settingsMap[s.key] = s.value;
    }

    return NextResponse.json({ settings: settingsMap, raw: rawSettings }, { status: 200 });
  } catch (err: unknown) {
    console.error("[ADMIN SETTINGS GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load site settings." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { settings } = body;

    if (!settings || typeof settings !== "object") {
      return NextResponse.json({ error: "Settings object required." }, { status: 400 });
    }

    // Upsert each key
    for (const [key, val] of Object.entries(settings)) {
      if (typeof val === "string") {
        await prisma.siteSetting.upsert({
          where: { key },
          update: { value: val },
          create: {
            key,
            value: val,
            category: key.includes("whatsapp") || key.includes("phone") || key.includes("email") ? "contact" : "general",
          },
        });
      }
    }

    await logAdminActivity(
      "Updated Website Settings",
      auth.user.name,
      `Updated keys: ${Object.keys(settings).join(", ")}`
    );

    return NextResponse.json(
      { success: true, message: "Website settings updated successfully." },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN SETTINGS PUT ERROR]:", err);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
