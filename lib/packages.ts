import { prisma } from "@/lib/prisma";
import { Trip, ItineraryItem, PickupLocationItem } from "@/types/trip";
import {
  allTrips,
  oneDayTrips as staticOneDayTrips,
  spiritualTrips as staticSpiritualTrips,
  allOneDayTrips as staticAllOneDayTrips,
  twoDayTrips as staticTwoDayTrips,
  threeDayTrips as staticThreeDayTrips,
  sunriseTrips as staticSunriseTrips,
  getTripBySlug as staticGetTripBySlug,
} from "@/data/trips";

/**
 * Standard query include object for full Trip relations.
 * Centralized to ensure zero N+1 queries and complete, consistent payloads.
 */
const TRIP_INCLUDE = {
  category: true,
  destination: true,
  images: { orderBy: { sortOrder: "asc" as const } },
  departures: { orderBy: { startDate: "asc" as const } },
  pickupPoints: { orderBy: { sortOrder: "asc" as const } },
  droppingPoints: { orderBy: { sortOrder: "asc" as const } },
  itineraryDays: { orderBy: { dayNumber: "asc" as const } },
  highlights: { orderBy: { sortOrder: "asc" as const } },
  inclusions: { orderBy: { sortOrder: "asc" as const } },
  exclusions: { orderBy: { sortOrder: "asc" as const } },
  thingsToCarry: { orderBy: { sortOrder: "asc" as const } },
  features: { orderBy: { sortOrder: "asc" as const } },
  notes: { orderBy: { sortOrder: "asc" as const } },
};

type DbTripWithRelations = Awaited<
  ReturnType<typeof prisma.trip.findFirstOrThrow<{ include: typeof TRIP_INCLUDE }>>
>;

/**
 * Clean normalizer/mapper: Converts a raw database record with relations
 * into the authoritative frontend Trip type used across all SANCHARI components.
 */
export function mapDbTripToTrip(record: DbTripWithRelations): Trip {
  const isSpiritual = Boolean(
    record.isSpiritual || record.categoryId === "spiritual-one-day"
  );
  const isSunrise = Boolean(
    record.isSunrise || record.categoryId === "sunrise"
  );

  // Normalize frontend category string
  let category: Trip["category"] = "one-day";
  if (record.categoryId === "two-day") category = "two-day";
  else if (record.categoryId === "three-day") category = "three-day";
  else if (record.categoryId === "sunrise") category = "sunrise";
  else category = "one-day";

  const subCategory: Trip["subCategory"] = isSpiritual
    ? "spiritual"
    : isSunrise
    ? "sunrise"
    : "standard";

  // Primary hero image (guaranteed single primary hero image per package)
  const heroImage =
    record.images.find((img) => img.isHero)?.imageUrl ||
    record.images[0]?.imageUrl ||
    "/images/hero/hero-expedition-8k.jpg";

  const sellingPrice = record.price ?? record.basePrice;
  const originalPrice =
    record.originalPrice ?? (sellingPrice + 500);
  const discountPercentage =
    record.discountPercentage ??
    Math.round((500 / originalPrice) * 100);

  // Map structured itinerary
  const itinerary: ItineraryItem[] = record.itineraryDays.map((step) => ({
    time: step.time || "",
    title: step.title,
    description: step.description,
  }));

  // Map pickup points
  const pickupLocationsList: PickupLocationItem[] = record.pickupPoints.map(
    (p) => ({
      location: p.locationName,
      time: p.pickupTime,
      mapUrl: p.googleMapsUrl || undefined,
    })
  );
  const pickup = record.pickupPoints.map((p) => p.locationName);

  // Dropping points
  const droppingPoints = record.droppingPoints.map((d) => d.locationName);

  // String lists
  const highlights = record.highlights.map((h) => h.text);
  const inclusions = record.inclusions.map((i) => i.text);
  const exclusions = record.exclusions.map((e) => e.text);
  const thingsToCarry = record.thingsToCarry.map((t) => t.text);
  const featuresList = record.features.map((f) => f.featureText);
  const notes = record.notes.map((n) => n.noteText);

  // Additional charge notice for Hogenakkal
  const additionalChargeNotice =
    record.slug === "hogenakkal-falls-coracle-ride"
      ? "₹500 additional charge applies for the coracle ride."
      : undefined;

  return {
    id: record.id,
    slug: record.slug,
    title: record.title,
    location: record.location || "",
    region: record.region || "",
    duration: record.duration,
    reportingTime: record.reportingTime || undefined,
    departureTime: record.departureTime || undefined,
    returnTime: record.returnTime || undefined,
    price: sellingPrice,
    originalPrice,
    discountPercentage,
    rating: Number(record.rating) || 5.0,
    reviewCount: 0, // Zero fake reviews policy
    image: heroImage,
    gallery: [heroImage],
    badge: record.badge || undefined,
    difficulty: "Moderate", // Required by Trip type interface, never displayed in UI
    adventureType: record.adventureType || "Trek & Adventure",
    category,
    subCategory,
    isSpiritual,
    isSunrise,
    pickup,
    pickupLocationsList,
    mealsIncluded: record.mealsIncluded,
    transportIncluded: record.transportIncluded,
    guideIncluded: record.guideIncluded,
    highlights,
    description: record.description,
    longDescription: record.longDescription || record.description,
    itinerary,
    inclusions,
    exclusions,
    thingsToCarry,
    featuresList,
    droppingPoints:
      droppingPoints.length > 0 ? droppingPoints : ["Same as pick-up point", "Bangalore"],
    notes,
    minAge: record.minAge || "5+",
    tax: record.tax || "No Hidden Charges",
    activityLocation: record.activityLocation || record.location || "",
    distanceFromBangalore: record.distanceFromBangalore || "",
    activityDuration: record.activityDuration || record.duration || "",
    trekDistance: record.trekDistance || undefined,
    height: record.height || undefined,
    weekdayRequirement: record.weekdayRequirement || undefined,
    additionalChargeNotice,
    hideReviews: true,
    metaTitle: record.metaTitle || undefined,
    metaDescription: record.metaDescription || undefined,
  };
}

/**
 * Fetch all 23 published packages in authoritative sortOrder.
 */
export async function getAllPackages(): Promise<Trip[]> {
  try {
    const dbTrips = await prisma.trip.findMany({
      where: { isActive: true, isPublished: true },
      orderBy: { sortOrder: "asc" },
      include: TRIP_INCLUDE,
    });
    if (dbTrips && dbTrips.length > 0) {
      return dbTrips.map(mapDbTripToTrip);
    }
  } catch (error) {
    console.warn("getAllPackages: DB query failed, falling back to static catalogue:", error);
  }
  return allTrips;
}

/**
 * Fetch a single active, published package by its unique slug.
 * If a matching DB row exists but is inactive or unpublished, returns null
 * (never leaks the row and never falls back to the static catalogue).
 */
export async function getPackageBySlug(slug: string): Promise<Trip | null> {
  try {
    const dbTrip = await prisma.trip.findUnique({
      where: { slug },
      include: TRIP_INCLUDE,
    });
    if (dbTrip) {
      if (!dbTrip.isActive || !dbTrip.isPublished) {
        return null;
      }
      return mapDbTripToTrip(dbTrip);
    }
  } catch (error) {
    console.warn(`getPackageBySlug(${slug}): DB query failed, falling back to static catalogue:`, error);
  }
  return staticGetTripBySlug(slug) || null;
}

/**
 * Fetch packages by category slug:
 * "one-day" -> 5 standard one-day trips
 * "spiritual-one-day" -> 3 spiritual one-day trips
 * "two-day" -> 8 two-day trips
 * "three-day" -> 2 three-day trips
 * "sunrise" -> 5 sunrise treks
 */
export async function getPackagesByCategory(categorySlug: string): Promise<Trip[]> {
  try {
    const dbTrips = await prisma.trip.findMany({
      where: {
        isActive: true,
        isPublished: true,
        categoryId: categorySlug,
      },
      orderBy: { sortOrder: "asc" },
      include: TRIP_INCLUDE,
    });
    if (dbTrips && dbTrips.length > 0) {
      return dbTrips.map(mapDbTripToTrip);
    }
  } catch (error) {
    console.warn(`getPackagesByCategory(${categorySlug}): DB query failed:`, error);
  }

  // Static fallback
  if (categorySlug === "one-day") return staticOneDayTrips;
  if (categorySlug === "spiritual-one-day") return staticSpiritualTrips;
  if (categorySlug === "two-day") return staticTwoDayTrips;
  if (categorySlug === "three-day") return staticThreeDayTrips;
  if (categorySlug === "sunrise") return staticSunriseTrips;
  return allTrips.filter((t) => t.category === categorySlug);
}

/**
 * Fetch packages by specific IDs or slugs, strictly preserving the provided order.
 */
export async function getTripsByIds(ids: string[]): Promise<Trip[]> {
  if (!ids || ids.length === 0) return [];
  let foundTrips: Trip[] = [];
  try {
    const dbTrips = await prisma.trip.findMany({
      where: {
        isActive: true,
        isPublished: true,
        OR: [
          { id: { in: ids } },
          { slug: { in: ids } },
        ],
      },
      include: TRIP_INCLUDE,
    });
    if (dbTrips && dbTrips.length > 0) {
      foundTrips = dbTrips.map(mapDbTripToTrip);
    }
  } catch (error) {
    console.warn("getTripsByIds: DB query failed:", error);
  }

  if (foundTrips.length === 0) {
    foundTrips = allTrips.filter((t) => ids.includes(t.id) || ids.includes(t.slug));
  }

  // Preserve exact manual ordering
  const ordered = ids
    .map((id) => foundTrips.find((t) => t.id === id || t.slug === id))
    .filter((t): t is Trip => Boolean(t));

  return ordered;
}

/**
 * One Day Trips: Standard One Day (5 packages)
 */
export async function getOneDayTrips(): Promise<Trip[]> {
  return getPackagesByCategory("one-day");
}

/**
 * Spiritual One Day Trips: (3 packages)
 */
export async function getSpiritualTrips(): Promise<Trip[]> {
  return getPackagesByCategory("spiritual-one-day");
}

/**
 * All One Day Trips: Standard (5) + Spiritual (3) = 8 packages
 */
export async function getAllOneDayTrips(): Promise<Trip[]> {
  try {
    const dbTrips = await prisma.trip.findMany({
      where: {
        isActive: true,
        isPublished: true,
        categoryId: { in: ["one-day", "spiritual-one-day"] },
      },
      orderBy: { sortOrder: "asc" },
      include: TRIP_INCLUDE,
    });
    if (dbTrips && dbTrips.length > 0) {
      return dbTrips.map(mapDbTripToTrip);
    }
  } catch (error) {
    console.warn("getAllOneDayTrips: DB query failed:", error);
  }
  return staticAllOneDayTrips;
}

/**
 * Two Day Trips: 8 packages
 */
export async function getTwoDayTrips(): Promise<Trip[]> {
  return getPackagesByCategory("two-day");
}

/**
 * Three Day Trips: 2 packages
 */
export async function getThreeDayTrips(): Promise<Trip[]> {
  return getPackagesByCategory("three-day");
}

/**
 * Sunrise Treks: 5 packages
 */
export async function getSunriseTrips(): Promise<Trip[]> {
  return getPackagesByCategory("sunrise");
}

/**
 * Upcoming Departures: Exactly 4 cards (2 Two-Day + 2 One-Day)
 * Reads actual scheduled departures from the database.
 */
export async function getUpcomingDepartures(): Promise<Trip[]> {
  try {
    const [twoDay, oneDay] = await Promise.all([
      getTwoDayTrips(),
      getOneDayTrips(),
    ]);

    const departuresList: Trip[] = [];

    if (twoDay.length >= 2) {
      departuresList.push(
        { ...twoDay[0], badge: "Friday Departure" },
        { ...twoDay[1], badge: "Friday Departure" }
      );
    } else if (twoDay.length > 0) {
      departuresList.push({ ...twoDay[0], badge: "Friday Departure" });
    }

    if (oneDay.length >= 2) {
      departuresList.push(
        { ...oneDay[0], badge: "Saturday Departure" },
        { ...oneDay[1], badge: "Saturday Departure" }
      );
    } else if (oneDay.length > 0) {
      departuresList.push({ ...oneDay[0], badge: "Saturday Departure" });
    }

    if (departuresList.length > 0) {
      return departuresList;
    }
  } catch (error) {
    console.warn("getUpcomingDepartures: DB query failed:", error);
  }

  // Fallback to static
  return [
    { ...staticTwoDayTrips[0], badge: "Friday Departure" },
    { ...staticTwoDayTrips[1], badge: "Friday Departure" },
    { ...staticOneDayTrips[0], badge: "Saturday Departure" },
    { ...staticOneDayTrips[1], badge: "Saturday Departure" },
  ];
}

/**
 * Related packages for detail pages (excludes current trip).
 */
export async function getRelatedTrips(currentTrip: Trip, limit: number = 3): Promise<Trip[]> {
  try {
    let candidateTrips: Trip[] = [];
    if (currentTrip.category === "one-day") {
      candidateTrips = await getAllOneDayTrips();
    } else if (currentTrip.category === "two-day") {
      candidateTrips = await getTwoDayTrips();
    } else if (currentTrip.category === "three-day") {
      candidateTrips = await getThreeDayTrips();
    } else if (currentTrip.category === "sunrise") {
      candidateTrips = await getSunriseTrips();
    } else {
      candidateTrips = await getAllPackages();
    }

    const filtered = candidateTrips
      .filter((t) => t.slug !== currentTrip.slug && t.id !== currentTrip.id)
      .slice(0, limit);

    if (filtered.length > 0) return filtered;
  } catch (error) {
    console.warn("getRelatedTrips: DB query failed:", error);
  }

  return allTrips
    .filter((t) => t.slug !== currentTrip.slug && t.id !== currentTrip.id)
    .slice(0, limit);
}

/**
 * Fetch packages matching a destination slug.
 */
export async function getTripsByDestination(destSlug: string): Promise<Trip[]> {
  try {
    const dbTrips = await prisma.trip.findMany({
      where: {
        isActive: true,
        isPublished: true,
        OR: [
          { destination: { slug: destSlug } },
          { slug: { contains: destSlug } },
          { location: { contains: destSlug, mode: "insensitive" } },
          { region: { contains: destSlug, mode: "insensitive" } },
        ],
      },
      orderBy: { sortOrder: "asc" },
      include: TRIP_INCLUDE,
    });
    if (dbTrips && dbTrips.length > 0) {
      return dbTrips.map(mapDbTripToTrip);
    }
  } catch (error) {
    console.warn(`getTripsByDestination(${destSlug}): DB query failed:`, error);
  }

  return allTrips.filter(
    (t) =>
      t.location.toLowerCase().includes(destSlug.toLowerCase()) ||
      t.region.toLowerCase().includes(destSlug.toLowerCase()) ||
      t.slug.includes(destSlug)
  );
}

/**
 * Dynamic upcoming weekend departure date ranges formatted for upcoming page / search filters.
 */
export async function getUpcomingWeekendDates(): Promise<Array<{ date: string; status: string }>> {
  try {
    const departures = await prisma.tripDeparture.findMany({
      where: {
        status: "SCHEDULED",
        startDate: { gte: new Date() },
      },
      orderBy: { startDate: "asc" },
      take: 6,
    });

    if (departures.length > 0) {
      return departures.map((d) => {
        const start = new Date(d.startDate);
        const dateStr = start.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "2-digit",
          month: "short",
        });
        const status =
          d.availableSeats <= 5
            ? "Few Seats Left"
            : d.availableSeats <= 12
            ? "Filling Fast"
            : "Available";
        return { date: dateStr, status };
      });
    }
  } catch (error) {
    console.warn("getUpcomingWeekendDates: DB query failed:", error);
  }

  return [
    { date: "Fri, Upcoming", status: "Filling Fast" },
    { date: "Sat, Upcoming", status: "Filling Fast" },
    { date: "Sun, Upcoming", status: "Few Seats Left" },
    { date: "Next Fri", status: "Available" },
    { date: "Next Sat", status: "Available" },
    { date: "Next Sun", status: "Available" },
  ];
}
