import { prisma } from "@/lib/prisma";
import { BannerSlide, mediaConfig } from "@/data/media-config";

/**
 * Determines whether database persistence failures must re-throw in production.
 * In live production deployments, database writes MUST never silently fall back
 * to in-memory state. In development and Playwright test runs, in-memory fallback
 * is preserved so tests and local preview functions remain fully operational without DB.
 */
export function isProductionDatabaseEnforced(): boolean {
  return process.env.NODE_ENV === "production" && !process.env.PLAYWRIGHT_TEST;
}


// -------------------------------------------------------------
// 1. DATA MODELS & INTERFACES
// -------------------------------------------------------------

export interface ActivityItem {
  id: string;
  action: string;
  adminName: string;
  details?: string;
  timestamp: string;
}

export type SectionType =
  | "hero_slider"
  | "category_cards"
  | "upcoming_departures"
  | "spiritual_trips"
  | "sunrise_treks"
  | "one_day_trips"
  | "two_day_trips"
  | "three_day_trips"
  | "package_collection"
  | "package_grid"
  | "package_carousel"
  | "promotional_banner"
  | "cta_banner"
  | "custom_text"
  | "image_text"
  | "image_banner"
  | "video_banner";

export interface HomepageSection {
  id: string;
  title: string;
  type: string;
  isVisible: boolean;
  order: number;
  badge?: string;
  description?: string;
  // Dynamic Package Selection Controls
  selectionMode?: "category" | "manual" | "featured" | "latest";
  categoryId?: string;
  packageIds?: string[]; // ordered array of manual package IDs / slugs
  layout?: "grid" | "carousel";
  // Content & Media Controls
  content?: string;
  imageUrl?: string;
  imageAlt?: string;
  imagePosition?: "left" | "right";
  videoUrl?: string;
  buttonText?: string;
  buttonLink?: string;
  secondaryButtonText?: string;
  secondaryButtonLink?: string;
}

export type CmsSection = HomepageSection;

export interface CustomPage {
  id: string;
  title: string;
  slug: string;
  content?: string;
  seoTitle?: string;
  metaDescription?: string;
  ogImage?: string;
  canonicalUrl?: string;
  sections?: CmsSection[];
  isPublished: boolean;
  lastUpdated: string;
}

export interface NavigationItem {
  id: string;
  name: string;
  href: string;
  isVisible: boolean;
  order: number;
  isExternal?: boolean;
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
  startDate?: string;
  endDate?: string;
  targetPage?: string;
  createdAt: string;
}

export interface ScheduledBannerSlide extends BannerSlide {
  startDate?: string;
  endDate?: string;
  targetPage?: string;
}

export interface MediaAsset {
  id: string;
  url: string;
  name: string;
  size?: number;
  type: "image" | "video";
  usedIn: string[];
  uploadedAt: string;
  tags?: string[];
}

export interface TrashItem {
  id: string;
  originalId: string;
  type: "trip" | "banner" | "departure" | "page" | "section" | "media";
  title: string;
  deletedAt: string;
  data: Record<string, unknown>;
}

export interface CustomerNote {
  id: string;
  customerId: string;
  adminName: string;
  note: string;
  createdAt: string;
}

export interface MaintenanceSettings {
  enabled: boolean;
  heading: string;
  message: string;
  expectedReturn?: string;
}

export interface AdminCategoryItem {
  id: string;
  name: string;
  title: string;
  slug: string;
  description: string;
  heroImage?: string;
  _count: { trips: number };
}

export interface GlobalCmsStore {
  __sanchari_cms_pages?: CustomPage[];
  __sanchari_cms_nav?: NavigationItem[];
  __sanchari_categories?: AdminCategoryItem[];
  __sanchari_customer_notes?: Record<string, CustomerNote[]>;
  __sanchari_maintenance?: MaintenanceSettings;
  __sanchari_homepage_sections?: HomepageSection[];
  __sanchari_hero_banners?: ScheduledBannerSlide[];
  __sanchari_promotional_banners?: PromotionalBanner[];
  __sanchari_site_logo?: string;
}

export const globalForCms = globalThis as unknown as GlobalCmsStore;

// -------------------------------------------------------------
// 2. ACTIVITY LOG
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

export async function getAdminActivity(limit = 30): Promise<ActivityItem[]> {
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
// 3. HOMEPAGE SECTIONS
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

export async function getHomepageSections(): Promise<HomepageSection[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_sections" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalForCms.__sanchari_homepage_sections = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline or query error
  }
  if (!globalForCms.__sanchari_homepage_sections) {
    globalForCms.__sanchari_homepage_sections = [...DEFAULT_HOMEPAGE_SECTIONS];
  }
  return globalForCms.__sanchari_homepage_sections;
}

export async function saveHomepageSections(sections: HomepageSection[]): Promise<void> {
  globalForCms.__sanchari_homepage_sections = sections;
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
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for homepage sections:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, saved homepage sections to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 4. CUSTOM PAGES & SECTIONS CMS
// -------------------------------------------------------------
export const DEFAULT_PAGES: CustomPage[] = [
  {
    id: "terms",
    title: "Terms & Conditions",
    slug: "terms-and-conditions",
    content: "Terms and conditions for booking trips with Sanchari.",
    seoTitle: "Terms & Conditions | Sanchari",
    metaDescription: "Read the official terms and conditions for Sanchari travel experiences.",
    isPublished: true,
    lastUpdated: "2026-08-15",
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    slug: "privacy-policy",
    content: "Privacy policy describing how customer information is protected.",
    seoTitle: "Privacy Policy | Sanchari",
    metaDescription: "Your privacy is our priority. Learn how Sanchari secures your personal data.",
    isPublished: true,
    lastUpdated: "2026-08-15",
  },
  {
    id: "cancellation",
    title: "Cancellation & Refund Policy",
    slug: "cancellation-refund",
    content: "Official policy on booking cancellations and refunds.",
    seoTitle: "Cancellation & Refund Policy | Sanchari",
    metaDescription: "Clear, transparent cancellation and refund guidelines for all Sanchari trips.",
    isPublished: true,
    lastUpdated: "2026-08-15",
  },
  {
    id: "contact",
    title: "Contact Us",
    slug: "contact",
    content: "Reach out to the Sanchari team directly via WhatsApp or phone.",
    seoTitle: "Contact Sanchari | Travel Support & Booking Assistance",
    metaDescription: "Have questions? Contact our Bangalore travel specialists via WhatsApp, phone, or email.",
    isPublished: true,
    lastUpdated: "2026-08-15",
  },
];

export async function getCustomPages(): Promise<CustomPage[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "custom_website_pages" },
    });
    if (setting?.value) {
      const parsed: CustomPage[] = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalForCms.__sanchari_cms_pages = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  if (!globalForCms.__sanchari_cms_pages) {
    globalForCms.__sanchari_cms_pages = [...DEFAULT_PAGES];
  }
  return globalForCms.__sanchari_cms_pages;
}

export async function saveCustomPages(pages: CustomPage[]): Promise<void> {
  globalForCms.__sanchari_cms_pages = pages;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "custom_website_pages" },
      update: { value: JSON.stringify(pages) },
      create: {
        key: "custom_website_pages",
        value: JSON.stringify(pages),
        category: "content",
        description: "Custom website pages managed by client",
      },
    });
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for custom pages:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, saved custom pages to memory cache:", err);
  }
}

export async function getCustomPageBySlug(slug: string): Promise<CustomPage | null> {
  const pages = await getCustomPages();
  return pages.find((p) => p.slug.toLowerCase() === slug.toLowerCase()) || null;
}

// -------------------------------------------------------------
// 5. NAVIGATION ITEMS CMS
// -------------------------------------------------------------
export const DEFAULT_NAVIGATION_ITEMS: NavigationItem[] = [
  { id: "nav-1", name: "One Day Trips", href: "/one-day-trips", isVisible: true, order: 1 },
  { id: "nav-2", name: "Two Day Trips", href: "/two-day-trips", isVisible: true, order: 2 },
  { id: "nav-3", name: "Three Day Trips", href: "/three-day-trips", isVisible: true, order: 3 },
  { id: "nav-4", name: "Sunrise Treks", href: "/sunrise-treks", isVisible: true, order: 4 },
  { id: "nav-5", name: "Upcoming Departures", href: "/upcoming", isVisible: true, order: 5 },
];

export async function getNavigationItems(): Promise<NavigationItem[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "website_navigation_items" },
    });
    if (setting?.value) {
      const parsed: NavigationItem[] = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalForCms.__sanchari_cms_nav = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  if (!globalForCms.__sanchari_cms_nav) {
    globalForCms.__sanchari_cms_nav = [...DEFAULT_NAVIGATION_ITEMS];
  }
  return globalForCms.__sanchari_cms_nav;
}

export async function saveNavigationItems(items: NavigationItem[]): Promise<void> {
  globalForCms.__sanchari_cms_nav = items;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "website_navigation_items" },
      update: { value: JSON.stringify(items) },
      create: {
        key: "website_navigation_items",
        value: JSON.stringify(items),
        category: "navigation",
        description: "Public website header navigation items",
      },
    });
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for navigation items:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, saved navigation items to disk cache:", err);
  }
}

// -------------------------------------------------------------
// 6. HOMEPAGE HERO BANNER SLIDER & SCHEDULING
// -------------------------------------------------------------
export const DEFAULT_HERO_SLIDES: ScheduledBannerSlide[] = [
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

let inMemoryBannerSettings: { autoSlideInterval: number } = { autoSlideInterval: 5000 };

export function isBannerScheduledActive(banner: {
  isActive: boolean;
  startDate?: string;
  endDate?: string;
}): boolean {
  if (!banner.isActive) return false;
  const now = new Date().getTime();
  if (banner.startDate) {
    const start = new Date(banner.startDate).getTime();
    if (!isNaN(start) && now < start) return false;
  }
  if (banner.endDate) {
    const end = new Date(banner.endDate).getTime();
    if (!isNaN(end) && now > end) return false;
  }
  return true;
}

export async function getHomepageHeroBanners(): Promise<ScheduledBannerSlide[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "homepage_hero_banners" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalForCms.__sanchari_hero_banners = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  if (!globalForCms.__sanchari_hero_banners) {
    globalForCms.__sanchari_hero_banners = [...DEFAULT_HERO_SLIDES];
  }
  return globalForCms.__sanchari_hero_banners;
}

export async function saveHomepageHeroBanners(slides: ScheduledBannerSlide[]): Promise<void> {
  globalForCms.__sanchari_hero_banners = slides;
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
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for hero banners:", err);
      throw err;
    }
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
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for banner settings:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, saved banner settings to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 7. PROMOTIONAL NOTICE BANNERS (Header Notice Bar)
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
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        globalForCms.__sanchari_promotional_banners = parsed;
        return parsed;
      }
    }
  } catch {
    // Database offline
  }
  if (!globalForCms.__sanchari_promotional_banners) {
    globalForCms.__sanchari_promotional_banners = [...DEFAULT_BANNERS];
  }
  return globalForCms.__sanchari_promotional_banners;
}

export async function savePromotionalBanners(banners: PromotionalBanner[]): Promise<void> {
  globalForCms.__sanchari_promotional_banners = banners;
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
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for promotional banners:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, saved promotional banners to memory cache:", err);
  }
}

// -------------------------------------------------------------
// 8. TRASH / RECYCLE BIN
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
  try {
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
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for trash bin:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, unable to persist trash bin item:", err);
  }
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
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for trash bin remove:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, unable to persist trash bin remove:", err);
    return null;
  }
}

// -------------------------------------------------------------
// 9. BRANDING & MAINTENANCE MODE
// -------------------------------------------------------------
export async function getSiteLogo(): Promise<string> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "siteLogo" },
    });
    if (setting?.value) {
      globalForCms.__sanchari_site_logo = setting.value;
      return setting.value;
    }
  } catch {
    // Database offline
  }
  if (globalForCms.__sanchari_site_logo && globalForCms.__sanchari_site_logo !== "/logo/official-logo.png") {
    return globalForCms.__sanchari_site_logo;
  }
  return mediaConfig.logos.official || "/logo-preview/logo-option-3.png";
}

export async function saveSiteLogo(logoSrc: string): Promise<void> {
  globalForCms.__sanchari_site_logo = logoSrc;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "siteLogo" },
      update: { value: logoSrc },
      create: {
        key: "siteLogo",
        value: logoSrc,
        category: "media",
        description: "Official website production logo path",
      },
    });
  } catch (err) {
    if (isProductionDatabaseEnforced()) throw err;
    console.warn("[ADMIN CMS] DB offline, saved siteLogo to cache:", err);
  }
}

export const DEFAULT_MAINTENANCE: MaintenanceSettings = {
  enabled: false,
  heading: "Scheduled Experience Upgrades in Progress",
  message: "Sanchari is undergoing routine platform enhancement to bring you an even better travel booking experience. We will be back online shortly.",
  expectedReturn: "",
};

export async function getMaintenanceSettings(): Promise<MaintenanceSettings> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "website_maintenance_mode" },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      globalForCms.__sanchari_maintenance = parsed;
      return parsed;
    }
  } catch {
    // Database offline
  }
  if (globalForCms.__sanchari_maintenance) {
    return globalForCms.__sanchari_maintenance;
  }
  return DEFAULT_MAINTENANCE;
}

export async function saveMaintenanceSettings(settings: MaintenanceSettings): Promise<void> {
  globalForCms.__sanchari_maintenance = settings;
  try {
    await prisma.siteSetting.upsert({
      where: { key: "website_maintenance_mode" },
      update: { value: JSON.stringify(settings) },
      create: {
        key: "website_maintenance_mode",
        value: JSON.stringify(settings),
        category: "system",
        description: "Global website maintenance mode toggle and messages",
      },
    });
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for maintenance mode:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, unable to persist maintenance mode:", err);
  }
}

// -------------------------------------------------------------
// 10. CUSTOMER INTERNAL NOTES
// -------------------------------------------------------------
export async function getCustomerNotes(customerId: string): Promise<CustomerNote[]> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: `customer_notes_${customerId}` },
    });
    if (setting?.value) {
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed)) {
        if (!globalForCms.__sanchari_customer_notes) {
          globalForCms.__sanchari_customer_notes = {};
        }
        globalForCms.__sanchari_customer_notes[customerId] = parsed;
        return parsed;
      }
    }
  } catch {
    // DB offline
  }
  const notesStore = globalForCms.__sanchari_customer_notes || {};
  return notesStore[customerId] || [];
}

export async function addCustomerNote(
  customerId: string,
  adminName: string,
  note: string
): Promise<CustomerNote> {
  const current = await getCustomerNotes(customerId);
  const newNote: CustomerNote = {
    id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    customerId,
    adminName: adminName || "Administrator",
    note: note.trim(),
    createdAt: new Date().toISOString(),
  };

  const updated = [newNote, ...current];
  if (!globalForCms.__sanchari_customer_notes) {
    globalForCms.__sanchari_customer_notes = {};
  }
  globalForCms.__sanchari_customer_notes[customerId] = updated;

  try {
    await prisma.siteSetting.upsert({
      where: { key: `customer_notes_${customerId}` },
      update: { value: JSON.stringify(updated) },
      create: {
        key: `customer_notes_${customerId}`,
        value: JSON.stringify(updated),
        category: "crm",
        description: `Internal administrative notes for customer ${customerId}`,
      },
    });
  } catch (err) {
    if (isProductionDatabaseEnforced()) {
      console.error("[ADMIN CMS CRITICAL] Database write failure in production for customer note:", err);
      throw err;
    }
    console.warn("[ADMIN CMS] DB offline, customer note saved in memory cache:", err);
  }

  return newNote;
}
