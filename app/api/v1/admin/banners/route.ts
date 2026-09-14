import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import {
  getPromotionalBanners,
  savePromotionalBanners,
  getHomepageHeroBanners,
  saveHomepageHeroBanners,
  getHomepageBannerSettings,
  saveHomepageBannerSettings,
  logAdminActivity,
  PromotionalBanner,
  ScheduledBannerSlide,
} from "@/lib/admin-cms";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const [banners, heroBanners, bannerSettings] = await Promise.all([
      getPromotionalBanners(),
      getHomepageHeroBanners(),
      getHomepageBannerSettings(),
    ]);
    return NextResponse.json(
      {
        banners,
        heroBanners,
        autoSlideInterval: bannerSettings.autoSlideInterval,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN BANNERS GET ERROR]:", err);
    return NextResponse.json({ error: "Failed to load banners." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const {
      title,
      subtitle,
      imageUrl,
      linkUrl,
      buttonText = "Explore Now",
      isActive = true,
      startDate,
      endDate,
      targetPage,
    } = body;

    if (!title?.trim()) {
      return NextResponse.json(
        { error: "Banner title announcement is required." },
        { status: 400 }
      );
    }

    const currentBanners = await getPromotionalBanners();
    const newBanner: PromotionalBanner = {
      id: `banner_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: title.trim(),
      subtitle: subtitle || "",
      imageUrl: imageUrl || "/images/hero/hero-sunrise.jpg",
      linkUrl: linkUrl || "/one-day-trips",
      buttonText,
      isActive: Boolean(isActive),
      startDate: startDate ? String(startDate) : undefined,
      endDate: endDate ? String(endDate) : undefined,
      targetPage: targetPage ? String(targetPage) : undefined,
      order: currentBanners.length + 1,
      createdAt: new Date().toISOString(),
    };

    const updated = [...currentBanners, newBanner];
    await savePromotionalBanners(updated);

    await logAdminActivity(
      `Created banner: "${newBanner.title}"`,
      auth.user.name,
      `Schedule: ${newBanner.startDate || "Immediate"} to ${newBanner.endDate || "Indefinite"}`
    );

    return NextResponse.json(
      { success: true, message: "Banner created successfully.", banner: newBanner },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN BANNER CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create banner." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { banners, heroBanners, autoSlideInterval } = body;

    if (Array.isArray(banners)) {
      await savePromotionalBanners(banners);
    }
    if (Array.isArray(heroBanners)) {
      await saveHomepageHeroBanners(heroBanners as ScheduledBannerSlide[]);
    }
    if (typeof autoSlideInterval === "number") {
      await saveHomepageBannerSettings({ autoSlideInterval });
    }

    await logAdminActivity("Updated Banners & Hero Slider Schedules", auth.user.name);

    const [updatedBanners, updatedHeroBanners, updatedSettings] = await Promise.all([
      getPromotionalBanners(),
      getHomepageHeroBanners(),
      getHomepageBannerSettings(),
    ]);

    return NextResponse.json(
      {
        success: true,
        message: "Banners updated successfully.",
        banners: updatedBanners,
        heroBanners: updatedHeroBanners,
        autoSlideInterval: updatedSettings.autoSlideInterval,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN BANNERS UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update banners." }, { status: 500 });
  }
}
