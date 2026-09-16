import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity, getMaintenanceSettings, saveMaintenanceSettings, isProductionDatabaseEnforced, globalForCms, saveSiteLogo } from "@/lib/admin-cms";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

let inMemorySettings: Record<string, string> = {
  siteName: siteConfig.brand.name,
  siteTagline: siteConfig.brand.tagline,
  siteLogo: mediaConfig.logos.official || "/logo-preview/logo-option-3.png",
  siteFavicon: "/favicon.ico",
  contactPhone: siteConfig.contact.phone.display,
  contactWhatsapp: siteConfig.contact.phone.display,
  contactEmail: siteConfig.contact.email.general,
  instagramUrl:
    siteConfig.socialLinks.find((s) => s.code === "Instagram")?.url ||
    "https://www.instagram.com/sancharix.in/",
  youtubeUrl: "",
  facebookUrl: "",
  // Logo Presentation Settings
  logoSizePreset: "standard",
  logoDesktopSize: "28",
  logoMobileSize: "24",
  logoEmblemScale: "1.15",
  logoEmblemWordmarkGap: "1.5",
  logoFooterSize: "24",
};

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  const maintenance = await getMaintenanceSettings();

  try {
    const rawSettings = await prisma.siteSetting.findMany({
      orderBy: { key: "asc" },
    });

    const settingsMap: Record<string, string> = { ...inMemorySettings };
    for (const s of rawSettings) {
      settingsMap[s.key] = s.value;
    }

    inMemorySettings = settingsMap;
    return NextResponse.json({ settings: settingsMap, raw: rawSettings, maintenance }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN SETTINGS GET DB FALLBACK]: Returning memory / siteConfig defaults:", err);
    return NextResponse.json({ settings: inMemorySettings, raw: [], maintenance }, { status: 200 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { settings, maintenance } = body;

    if (maintenance && typeof maintenance === "object") {
      await saveMaintenanceSettings(maintenance);
    }

    if (!settings || typeof settings !== "object") {
      const currentMaintenance = await getMaintenanceSettings();
      return NextResponse.json(
        { success: true, message: "Maintenance settings updated.", maintenance: currentMaintenance },
        { status: 200 }
      );
    }

    // Merge into memory cache
    inMemorySettings = { ...inMemorySettings, ...settings };
    if (typeof settings.siteLogo === "string") {
      await saveSiteLogo(settings.siteLogo);
    }

    // Upsert each key to DB if reachable
    try {
      for (const [key, val] of Object.entries(settings)) {
        if (typeof val === "string") {
          await prisma.siteSetting.upsert({
            where: { key },
            update: { value: val },
            create: {
              key,
              value: val,
              category:
                key.includes("whatsapp") || key.includes("phone") || key.includes("email")
                  ? "contact"
                  : key.includes("logo") || key.includes("icon") || key.includes("media")
                  ? "media"
                  : "general",
            },
          });
        }
      }
    } catch (dbErr) {
      if (isProductionDatabaseEnforced()) {
        console.error("[ADMIN SETTINGS PUT DB ERROR]:", dbErr);
        throw dbErr;
      }
      console.warn("[ADMIN SETTINGS PUT DB FALLBACK]: Saved to memory cache:", dbErr);
    }

    await logAdminActivity(
      "Updated Website Settings",
      auth.user.name,
      `Updated keys: ${Object.keys(settings).join(", ")}`
    );

    return NextResponse.json(
      { success: true, message: "Website settings updated successfully.", settings: inMemorySettings },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN SETTINGS PUT ERROR]:", err);
    return NextResponse.json({ error: "Failed to update settings." }, { status: 500 });
  }
}
