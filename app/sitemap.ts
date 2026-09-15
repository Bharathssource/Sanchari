import type { MetadataRoute } from "next";
import { getAllPackages } from "@/lib/packages";
import { destinationsData } from "@/data/destinations";
import { getCustomPages } from "@/lib/admin-cms";

const BASE_URL = "https://sanchari-sage.vercel.app";

const categoryPathMap: Record<string, string> = {
  "three-day": "/three-day-trips",
  "two-day": "/two-day-trips",
  sunrise: "/sunrise-treks",
  "one-day": "/one-day-trips",
};

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "auth",
  "login",
  "signup",
  "search",
  "upcoming",
  "one-day-trips",
  "two-day-trips",
  "three-day-trips",
  "sunrise-treks",
  "destinations",
  "cart",
  "wishlist",
  "bookings",
  "contact",
  "cancellation-refund",
  "cancellation-policy",
  "privacy",
  "privacy-policy",
  "terms",
  "terms-and-conditions",
  "reviews",
  "forgot-password",
  "package",
  "logo-preview",
]);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const seenUrls = new Set<string>();
  const sitemapEntries: MetadataRoute.Sitemap = [];

  const addEntry = (entry: MetadataRoute.Sitemap[number]) => {
    if (!seenUrls.has(entry.url)) {
      seenUrls.add(entry.url);
      sitemapEntries.push(entry);
    }
  };

  // 1. Homepage
  addEntry({
    url: BASE_URL,
    lastModified: now,
    changeFrequency: "daily",
    priority: 1.0,
  });

  // 2. Main Category / Listing Pages
  const listingPages: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/one-day-trips", priority: 0.9, changeFrequency: "daily" },
    { path: "/two-day-trips", priority: 0.9, changeFrequency: "daily" },
    { path: "/three-day-trips", priority: 0.9, changeFrequency: "daily" },
    { path: "/sunrise-treks", priority: 0.9, changeFrequency: "daily" },
    { path: "/spiritual-one-day-trips", priority: 0.8, changeFrequency: "weekly" },
    { path: "/upcoming", priority: 0.8, changeFrequency: "daily" },
    { path: "/destinations", priority: 0.8, changeFrequency: "weekly" },
  ];

  for (const page of listingPages) {
    addEntry({
      url: `${BASE_URL}${page.path}`,
      lastModified: now,
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    });
  }

  // 3. Canonical Legal & Contact Pages
  const canonicalInfoPages: Array<{ path: string; priority: number }> = [
    { path: "/contact", priority: 0.7 },
    { path: "/cancellation-refund", priority: 0.5 },
    { path: "/privacy-policy", priority: 0.5 },
    { path: "/terms-and-conditions", priority: 0.5 },
  ];

  for (const page of canonicalInfoPages) {
    addEntry({
      url: `${BASE_URL}${page.path}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: page.priority,
    });
  }

  // 4. Destination Detail Pages
  for (const destination of destinationsData) {
    if (destination.slug) {
      addEntry({
        url: `${BASE_URL}/destinations/${destination.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  // 5. Package / Trip Detail Pages
  const packages = await getAllPackages();
  for (const trip of packages) {
    if (trip.slug) {
      const categoryPath = categoryPathMap[trip.category] || "/one-day-trips";
      addEntry({
        url: `${BASE_URL}${categoryPath}/${trip.slug}`,
        lastModified: now,
        changeFrequency: "daily",
        priority: 0.8,
      });
    }
  }

  // 6. Legitimate Custom CMS Pages (if published and not reserved)
  try {
    const customPages = await getCustomPages();
    for (const page of customPages) {
      if (!page.isPublished || !page.slug) continue;
      const normalizedSlug = page.slug.trim().toLowerCase().replace(/^\/+/, "");
      if (!normalizedSlug || RESERVED_SLUGS.has(normalizedSlug)) continue;

      addEntry({
        url: `${BASE_URL}/${normalizedSlug}`,
        lastModified: page.lastUpdated ? new Date(page.lastUpdated) : now,
        changeFrequency: "monthly",
        priority: 0.6,
      });
    }
  } catch (err) {
    console.warn("[sitemap] Failed to fetch custom pages:", err);
  }

  return sitemapEntries;
}
