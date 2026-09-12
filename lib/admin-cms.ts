import { prisma } from "@/lib/prisma";

export interface ActivityItem {
  id: string;
  action: string;
  adminName: string;
  details?: string;
  timestamp: string;
}

export interface HomepageSection {
  id: string;
  title: string;
  type: string;
  isVisible: boolean;
  order: number;
  badge?: string;
  description?: string;
}

export interface PromotionalBanner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  buttonText: string;
  isActive: boolean;
  order: number;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  name: string;
  size?: number;
  type: "image" | "video";
  usedIn: string[];
  uploadedAt: string;
}

export interface TrashItem {
  id: string;
  originalId: string;
  type: "trip" | "banner" | "departure" | "page";
  title: string;
  deletedAt: string;
  data: Record<string, unknown>;
}

// -------------------------------------------------------------
// 1. ACTIVITY LOG
// -------------------------------------------------------------
export async function logAdminActivity(
  action: string,
  adminName: string,
  details?: string
): Promise<void> {
  try {
    const existing = await prisma.siteSetting.findUnique({
      where: { key: "admin_activity_log" },
    });

    let list: ActivityItem[] = [];
    if (existing?.value) {
      try {
        list = JSON.parse(existing.value);
      } catch {
        list = [];
      }
    }

    const newEntry: ActivityItem = {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      action,
      adminName: adminName || "Administrator",
      details,
      timestamp: new Date().toISOString(),
    };

    // Keep the most recent 100 entries
    const updated = [newEntry, ...list].slice(0, 100);

    await prisma.siteSetting.upsert({
      where: { key: "admin_activity_log" },
      update: { value: JSON.stringify(updated) },
      create: {
        key: "admin_activity_log",
        value: JSON.stringify(updated),
        category: "admin",
        description: "Audit trail of administrator content operations",
      },
    });
  } catch (err) {
    console.error("[ADMIN CMS] Failed to log activity:", err);
  }
}

export async function getAdminActivity(limit = 20): Promise<ActivityItem[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "admin_activity_log" },
    });
    if (!setting?.value) return [];
    const parsed: ActivityItem[] = JSON.parse(setting.value);
    return parsed.slice(0, limit);
  } catch {
    return [];
  }
}

// -------------------------------------------------------------
// 2. HOMEPAGE SECTIONS
// -------------------------------------------------------------
export const DEFAULT_HOMEPAGE_SECTIONS: HomepageSection[] = [
  {
    id: "hero",
    title: "Cinematic Hero & Banner Slider",
    type: "hero_slider",
    isVisible: true,
    order: 1,
    badge: "Hero Banner",
    description: "Cinematic intro video and dual-banner automatic slider (Banner 1 & Banner 3).",
  },
  {
    id: "categories",
    title: "Explore by Travel Style",
    type: "category_cards",
    isVisible: true,
    order: 2,
    badge: "Travel Styles",
    description: "Visual navigation cards for One Day, Two Day, Three Day, Sunrise, and Upcoming.",
  },
  {
    id: "upcoming",
    title: "Upcoming Departures",
    type: "upcoming_departures",
    isVisible: true,
    order: 3,
    badge: "Live Batches",
    description: "Curated upcoming departure batches with live seat availability.",
  },
  {
    id: "spiritual_one_day",
    title: "Spiritual One Day Trips",
    type: "spiritual_trips",
    isVisible: true,
    order: 4,
    badge: "Sacred Heritage",
    description: "Standalone showcase of 3 sacred temple and spiritual journeys from Bangalore.",
  },
  {
    id: "sunrise_treks",
    title: "Sunrise Treks",
    type: "sunrise_treks",
    isVisible: true,
    order: 5,
    badge: "Dawn Trails",
    description: "Dawn trail expeditions and sunrise summit trekking packages.",
  },
  {
    id: "one_day",
    title: "One Day Trips",
    type: "one_day_trips",
    isVisible: true,
    order: 6,
    badge: "Day Escapes",
    description: "Standard day-long retreats and nature getaways.",
  },
  {
    id: "two_day",
    title: "Two Day Trips",
    type: "two_day_trips",
    isVisible: true,
    order: 7,
    badge: "Weekend Immersions",
    description: "Weekend trekking and beach camping packages (2 Days / 1 Night).",
  },
  {
    id: "three_day",
    title: "Three Day Trips",
    type: "three_day_trips",
    isVisible: true,
    order: 8,
    badge: "Extended Expeditions",
    description: "Comprehensive 3 Days / 2 Nights expeditions.",
  },
  {
    id: "promo_banner",
    title: "Customized Trips & Booking CTA",
    type: "promotional_banner",
    isVisible: true,
    order: 9,
    badge: "Custom Tours",
    description: "Private group and corporate customized tour enquiry section.",
  },
];

let inMemoryHomepageSections: HomepageSection[] = [...DEFAULT_HOMEPAGE_SECTIONS];

export async function getHomepageSections(): Promise<HomepageSection[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_sections" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        inMemoryHomepageSections = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline or query error
  }
  return inMemoryHomepageSections;
}

export async function saveHomepageSections(sections: HomepageSection[]): Promise<void> {
  inMemoryHomepageSections = sections;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "homepage_sections" },
      update: { value: JSON.stringify(sections) },
      create: {
        key: "homepage_sections",
        value: JSON.stringify(sections),
        category: "content",
        description: "Visual ordering and visibility of homepage sections",
      },
    });
  } catch (err) {
    console.warn("[ADMIN CMS] DB offline, saved homepage sections to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 3. HOMEPAGE HERO BANNER SLIDER
// -------------------------------------------------------------
import { BannerSlide } from "@/data/media-config";

export const DEFAULT_HERO_SLIDES: BannerSlide[] = [
  {
    id: "banner-1",
    src: "/images/banners/banner1.jpeg",
    alt: "Journeys That Stay With You Forever - Sanchari Wander. Discover. Connect.",
    href: "/upcoming",
    width: 1365,
    height: 768,
    isActive: true,
    order: 1,
  },
  {
    id: "banner-3",
    src: "/images/banners/banner3.png",
    alt: "Sanchari Expeditions — Explore Unseen Trails & Scenic Escapes",
    href: "/upcoming",
    width: 1920,
    height: 819,
    isActive: true,
    order: 2,
  },
  {
    id: "banner-2",
    src: "/images/banners/banner2.jpeg",
    alt: "Solo, Couple or Friends - Every Journey, Perfectly Yours - Sanchari Count Memories Not Years",
    href: "/upcoming",
    width: 1600,
    height: 677,
    isActive: false, // Banner 2 is disabled per client master change
    order: 3,
  },
];

let inMemoryHeroSlides: BannerSlide[] = [...DEFAULT_HERO_SLIDES];
let inMemoryBannerSettings: { autoSlideInterval: number } = { autoSlideInterval: 5000 };

export async function getHomepageHeroBanners(): Promise<BannerSlide[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_hero_banners" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        inMemoryHeroSlides = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  return inMemoryHeroSlides;
}

export async function saveHomepageHeroBanners(slides: BannerSlide[]): Promise<void> {
  inMemoryHeroSlides = slides;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "homepage_hero_banners" },
      update: { value: JSON.stringify(slides) },
      create: {
        key: "homepage_hero_banners",
        value: JSON.stringify(slides),
        category: "content",
        description: "Homepage dual-banner automatic slider configuration",
      },
    });
  } catch (err) {
    console.warn("[ADMIN CMS] DB offline, saved hero banners to memory cache:", err);
  }
}

export async function getHomepageBannerSettings(): Promise<{ autoSlideInterval: number }> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_banner_settings" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (parsed && typeof parsed.autoSlideInterval === "number") {
        inMemoryBannerSettings = parsed;
        return parsed;
      }
    }
  } catch {
    // DB offline
  }
  return inMemoryBannerSettings;
}

export async function saveHomepageBannerSettings(settings: { autoSlideInterval: number }): Promise<void> {
  inMemoryBannerSettings = settings;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "homepage_banner_settings" },
      update: { value: JSON.stringify(settings) },
      create: {
        key: "homepage_banner_settings",
        value: JSON.stringify(settings),
        category: "content",
        description: "Homepage banner slider interval and timing settings",
      },
    });
  } catch (err) {
    console.warn("[ADMIN CMS] DB offline, saved banner settings to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 4. PROMOTIONAL NOTICE BANNERS (Header Notice Bar)
// -------------------------------------------------------------
export const DEFAULT_BANNERS: PromotionalBanner[] = [
  {
    id: "banner-monsoon-2026",
    title: "Western Ghats Monsoon Treks",
    subtitle: "Experience misty peaks, rolling clouds, and waterfalls across Karnataka & Kerala.",
    imageUrl: "/images/hero/hero-sunrise.jpg",
    linkUrl: "/two-day-trips",
    buttonText: "Explore Monsoon Treks",
    isActive: true,
    order: 1,
    createdAt: new Date().toISOString(),
  },
  {
    id: "banner-sunrise-special",
    title: "Skandagiri & Nandi Hills Sunrise",
    subtitle: "Witness the legendary sea of clouds before dawn. Weekend batches filling fast.",
    imageUrl: "/images/hero/banner.jpeg",
    linkUrl: "/sunrise-treks",
    buttonText: "Book Sunrise Trek",
    isActive: true,
    order: 2,
    createdAt: new Date().toISOString(),
  },
];

let inMemoryPromotionalBanners: PromotionalBanner[] = [...DEFAULT_BANNERS];

export async function getPromotionalBanners(): Promise<PromotionalBanner[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "promotional_banners" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        inMemoryPromotionalBanners = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  return inMemoryPromotionalBanners;
}

export async function savePromotionalBanners(banners: PromotionalBanner[]): Promise<void> {
  inMemoryPromotionalBanners = banners;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "promotional_banners" },
      update: { value: JSON.stringify(banners) },
      create: {
        key: "promotional_banners",
        value: JSON.stringify(banners),
        category: "marketing",
        description: "Active website promotional banners and hero callouts",
      },
    });
  } catch (err) {
    console.warn("[ADMIN CMS] DB offline, saved promotional banners to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 4. TRASH / RECYCLE BIN
// -------------------------------------------------------------
export async function getTrashItems(): Promise<TrashItem[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "admin_trash_bin" },
    });
    if (!setting?.value) return [];
    return JSON.parse(setting.value);
  } catch {
    return [];
  }
}

export async function moveItemToTrash(item: Omit<TrashItem, "id" | "deletedAt">): Promise<void> {
  const current = await getTrashItems();
  const newTrashItem: TrashItem = {
    id: `trash_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    ...item,
    deletedAt: new Date().toISOString(),
  };

  const updated = [newTrashItem, ...current].slice(0, 100);
  await prisma.siteSetting.upsert({
    where: { key: "admin_trash_bin" },
    update: { value: JSON.stringify(updated) },
    create: {
      key: "admin_trash_bin",
      value: JSON.stringify(updated),
      category: "admin",
      description: "Safely soft-deleted items available for restore",
    },
  });
}

export async function removeItemFromTrash(trashId: string): Promise<TrashItem | null> {
  try {
    const current = await getTrashItems();
    const target = current.find((i) => i.id === trashId) || null;
    const filtered = current.filter((i) => i.id !== trashId);

    await prisma.siteSetting.upsert({
      where: { key: "admin_trash_bin" },
      update: { value: JSON.stringify(filtered) },
      create: {
        key: "admin_trash_bin",
        value: JSON.stringify(filtered),
        category: "admin",
        description: "Safely soft-deleted items available for restore",
      },
    });

    return target;
  } catch {
    return null;
  }
}

// -------------------------------------------------------------
// 5. BRANDING / SITE LOGO & FAVICON
// -------------------------------------------------------------
export async function getSiteLogo(): Promise<string> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "siteLogo" },
    });
    if (setting?.value) return setting.value;
  } catch {
    // Database offline
  }
  return "/logo/official-logo.png";
}

