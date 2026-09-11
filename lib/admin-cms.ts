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
    title: "Cinematic Hero & Brand Video",
    type: "hero_video",
    isVisible: true,
    order: 1,
    badge: "Core Header",
    description: "Full-screen cinematic intro video with tagline and direct call to action.",
  },
  {
    id: "search",
    title: "Trip Search & Departure Date Selector",
    type: "departure_selector",
    isVisible: true,
    order: 2,
    badge: "Interactive Booking",
    description: "Allows customers to filter and book by date, location, and category.",
  },
  {
    id: "explore",
    title: "Explore Trips by Duration & Theme",
    type: "category_tabs",
    isVisible: true,
    order: 3,
    badge: "Main Catalogue",
    description: "Displays One-Day, Two-Day, Three-Day, and Sunrise trek cards.",
  },
  {
    id: "upcoming",
    title: "Upcoming Confirmed Departures",
    type: "upcoming_departures",
    isVisible: true,
    order: 4,
    badge: "Live Batches",
    description: "Curated upcoming departure batches with live seat availability.",
  },
  {
    id: "promo_banner",
    title: "Special Weekend Promotional Banner",
    type: "promotional_banner",
    isVisible: true,
    order: 5,
    badge: "Special Offer",
    description: "Highlight special seasonal trips, festival offers, or group discounts.",
  },
];

export async function getHomepageSections(): Promise<HomepageSection[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_sections" },
    });
    if (!setting?.value) return DEFAULT_HOMEPAGE_SECTIONS;
    return JSON.parse(setting.value);
  } catch {
    return DEFAULT_HOMEPAGE_SECTIONS;
  }
}

export async function saveHomepageSections(sections: HomepageSection[]): Promise<void> {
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
}

// -------------------------------------------------------------
// 3. PROMOTIONAL BANNERS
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

export async function getPromotionalBanners(): Promise<PromotionalBanner[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "promotional_banners" },
    });
    if (!setting?.value) return DEFAULT_BANNERS;
    return JSON.parse(setting.value);
  } catch {
    return DEFAULT_BANNERS;
  }
}

export async function savePromotionalBanners(banners: PromotionalBanner[]): Promise<void> {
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
}
