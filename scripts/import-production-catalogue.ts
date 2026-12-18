/**
 * SANCHARI — Non-Destructive, Idempotent Production Catalogue Import Script
 *
 * Imports the authoritative 5 categories (create-only), 8 destinations (upsert),
 * and 23 published tour packages with all child content relations (insert-if-empty)
 * directly from data/trips.ts and data/destinations.ts.
 *
 * Safety guarantees:
 * - ZERO deletes, ZERO truncates, ZERO schema changes.
 * - Preserves ALL existing UUIDs (trips, destinations, pickup_points, etc.).
 * - Never touches trip_departures, bookings, booking_passengers, enquiries,
 *   profiles, reviews, site_settings, coupons, wishlists, notifications,
 *   email_logs, or unrelated trips such as `seo-test-trip`.
 * - Never overwrites existing metaTitle/metaDescription or existing child rows.
 * - Defaults to DRY-RUN mode (no writes). Writes require `--apply`.
 * - Non-local targets require `--apply --confirm-production` (or
 *   `CONFIRM_PRODUCTION_IMPORT=YES`).
 *
 * Usage:
 *   npx tsx scripts/import-production-catalogue.ts                     # dry-run
 *   npx tsx scripts/import-production-catalogue.ts --apply             # local DB only
 *   npx tsx scripts/import-production-catalogue.ts --apply --confirm-production  # remote/prod
 */

import fs from "node:fs";
import path from "node:path";
import { PrismaClient, Difficulty } from "@prisma/client";
import { allTrips } from "../data/trips";
import { destinationsData } from "../data/destinations";
import type { Trip as StaticTrip } from "../types/trip";

const EXPECTED_TRIP_COUNT = 23;
const EXPECTED_CATEGORY_COUNT = 5;
const EXPECTED_DESTINATION_COUNT = 8;

const CANONICAL_CATEGORIES = [
  {
    id: "one-day",
    title: "One Day Trips",
    slug: "one-day",
    description:
      "Escape the city for a refreshing single-day getaway with round-trip transport, breakfast, and guided sightseeing.",
    heroImage: "/images/hero/hero-expedition-8k.jpg",
  },
  {
    id: "spiritual-one-day",
    title: "Spiritual One Day Trips",
    slug: "spiritual-one-day",
    description:
      "Divine spiritual and heritage day trails from Bangalore visiting ancient temples, sacred shrines, and monolithic marvels.",
    heroImage: "/images/trips/spiritual-kotilingeshwara.jpeg",
  },
  {
    id: "two-day",
    title: "Two Day Trips",
    slug: "two-day",
    description:
      "Weekend escapes to the Western Ghats, coastal beaches, and hill stations with comfortable stays, meals, and adventures.",
    heroImage: "/images/trips/two-day-gokarna.jpeg",
  },
  {
    id: "sunrise",
    title: "Sunrise Treks",
    slug: "sunrise",
    description:
      "Dawn trails and summit climbs around Bangalore to witness breathtaking sunrises above misty cloud beds.",
    heroImage: "/images/trips/sunrise-skandagiri.jpeg",
  },
  {
    id: "three-day",
    title: "Three Day Trips",
    slug: "three-day",
    description:
      "Extended long-weekend adventures covering multiple destinations, pristine beaches, and roaring waterfalls.",
    heroImage: "/images/trips/three-day-gokarna-dandeli.jpeg",
  },
] as const;

function loadEnvFile(filename: string) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function describeDatabaseTarget(rawUrl: string | undefined): {
  label: string;
  isLocal: boolean;
} {
  if (!rawUrl) {
    throw new Error("DATABASE_URL is not set.");
  }
  const parsed = new URL(rawUrl);
  const host = parsed.hostname;
  const port = parsed.port || "5432";
  const dbName = parsed.pathname.replace(/^\//, "") || "(default)";
  const isLocal = host === "127.0.0.1" || host === "localhost" || host === "::1";
  return {
    label: `${host}:${port}/${dbName}`,
    isLocal,
  };
}

function sanitizeText(str: string): string {
  return str.replace(/escape2explore/gi, "Sanchari");
}

function deduplicateStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of arr) {
    const trimmed = item.trim();
    const key = trimmed.toLowerCase();
    if (trimmed && !seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

function mapStaticDifficulty(difficulty: StaticTrip["difficulty"] | undefined): Difficulty {
  switch (difficulty) {
    case "Easy":
      return Difficulty.EASY;
    case "Challenging":
      return Difficulty.CHALLENGING;
    case "Moderate":
    default:
      return Difficulty.MODERATE;
  }
}

function buildEnrichedTripContent(sourceTrip: StaticTrip, categoryId: string, isSunrise: boolean) {
  let badge = sourceTrip.badge || "";
  const highlights = deduplicateStrings(sourceTrip.highlights || []).map(sanitizeText);
  let inclusions = deduplicateStrings(sourceTrip.inclusions || []).map(sanitizeText);
  let exclusions = deduplicateStrings(sourceTrip.exclusions || []).map(sanitizeText);
  let thingsToCarry = deduplicateStrings(sourceTrip.thingsToCarry || []).map(sanitizeText);
  let featuresList = deduplicateStrings(sourceTrip.featuresList || []).map(sanitizeText);
  let notes = deduplicateStrings(sourceTrip.notes || []).map(sanitizeText);

  if (sourceTrip.slug === "adiyogi-nandhi-hills-one-day-trip") {
    if (thingsToCarry.length === 0) {
      thingsToCarry = [
        "Small backpack",
        "Water bottles (at least 1-2 litres)",
        "Comfortable walking / sports shoes",
        "Valid Government ID card",
        "Personal medications (if any)",
        "Sunscreen / sunglasses / cap",
        "Energy snacks or dry fruits",
        "Raincoat or poncho (seasonal)",
      ];
    }
    if (notes.length === 0) {
      notes.push("On weekdays, a minimum of 6 people is required.");
    }
  } else if (sourceTrip.slug === "hogenakkal-falls-coracle-ride") {
    const coracleNote =
      "₹500 Coracle Ride charges are not included in the package price and must be paid separately.";
    if (!notes.includes(coracleNote)) {
      notes.unshift(coracleNote);
    }
    const coracleExclusion =
      "Coracle Ride (₹500 additional per person, optional / payable at site)";
    if (!exclusions.some((e) => e.toLowerCase().includes("coracle"))) {
      exclusions.unshift(coracleExclusion);
    }
    if (!notes.some((n) => n.includes("weekdays"))) {
      notes.push("On weekdays, a minimum of 6 people is required.");
    }
  } else if (sourceTrip.slug === "skandagiri-sunrise-trek") {
    badge = badge || "1 Day in Chikkaballapura";
    if (exclusions.length === 0) {
      exclusions = [
        "Personal expenses (snacks, water, etc.)",
        "Insurance",
        "Anything not mentioned in inclusions",
      ];
    }
    if (featuresList.length === 0) {
      featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    }
  } else if (sourceTrip.slug === "savandurga-sunrise-trek") {
    badge = badge || "1 Day in Ramanagara";
    if (inclusions.length === 0) {
      inclusions = [
        "Transportation",
        "Breakfast",
        "Permission Charges",
        "Guided Trek",
        "Savandurga Monolith Trek",
      ];
    }
    if (exclusions.length === 0) {
      exclusions = [
        "Lunch",
        "Personal expenses (snacks, water, etc.)",
        "Insurance",
        "Anything not mentioned under inclusions",
      ];
    }
    if (featuresList.length === 0) {
      featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    }
  } else if (sourceTrip.slug === "makalidurga-sunrise-trek") {
    badge = badge || "1 Day in Doddaballapura";
    if (exclusions.length === 0) {
      exclusions = [
        "Personal expenses (snacks, water, etc.)",
        "Insurance",
        "Anything not mentioned in inclusions",
      ];
    }
    if (featuresList.length === 0) {
      featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    }
  } else if (sourceTrip.slug === "kunti-betta") {
    badge = badge || "1 Day in Pandavapura";
    if (exclusions.length === 0) {
      exclusions = [
        "Personal expenses (snacks, water, etc.)",
        "Insurance",
        "Anything not mentioned in inclusions",
      ];
    }
    if (featuresList.length === 0) {
      featuresList = [
        "Meal",
        "Transport",
        "Permit",
        "Trekking",
        "Guide",
        "Water Activities",
        "Sunrise",
      ];
    }
  } else if (sourceTrip.slug === "dandeli-and-dudhsagar") {
    badge = badge || "Wild Waterfall & Rapids";
    if (exclusions.length <= 1) {
      exclusions = [
        "Lunch on travel days",
        "Personal expenses",
        "Any kind of insurance",
        "Anything not mentioned in inclusions",
      ];
    }
    if (featuresList.length === 0) {
      featuresList = [
        "Meal",
        "Transport",
        "Campfire",
        "Water Sports",
        "Waterfall Safari",
        "Forest Guide",
      ];
    }
  }

  if (categoryId === "sunrise" || isSunrise) {
    const exactSunriseWeekdayNote =
      "NOTE: A minimum group of 10 people is required for weekday departures.";
    notes = notes.filter((n) => !n.includes("12 people"));
    if (!notes.some((n) => n.includes("10 people"))) {
      notes.push(exactSunriseWeekdayNote);
    }
  }

  if (categoryId === "two-day" && notes.length === 0) {
    notes.push("Please carry a valid government ID proof.");
    notes.push("Departures are scheduled on Friday night from Bangalore.");
  }

  const fullDesc = sanitizeText(sourceTrip.longDescription || sourceTrip.description);
  const shortDesc = sanitizeText(
    sourceTrip.description ? `${sourceTrip.description.split(". ")[0]}.` : fullDesc.slice(0, 150)
  );

  let weekdayReq = sourceTrip.weekdayRequirement
    ? sanitizeText(sourceTrip.weekdayRequirement)
    : "";
  if (categoryId === "sunrise" || isSunrise) {
    weekdayReq = "NOTE: A minimum group of 10 people is required for weekday departures.";
  } else if (sourceTrip.slug === "adiyogi-nandhi-hills-one-day-trip" && !weekdayReq) {
    weekdayReq = "On weekdays, a minimum of 6 people is required.";
  }

  const dropPoints =
    sourceTrip.droppingPoints && sourceTrip.droppingPoints.length > 0
      ? deduplicateStrings(sourceTrip.droppingPoints)
      : ["Same as pick-up point", "Bangalore"];

  const pickups: Array<{ location: string; time: string; mapUrl?: string }> =
    sourceTrip.pickupLocationsList && sourceTrip.pickupLocationsList.length > 0
      ? sourceTrip.pickupLocationsList
      : (sourceTrip.pickup || []).map((p) => ({ location: p, time: "06:00 AM" }));

  const itinerary = (sourceTrip.itinerary || []).map((item, idx) => ({
    dayNumber: idx + 1,
    time: item.time || "",
    title: sanitizeText(item.title),
    description: sanitizeText(item.description),
  }));

  return {
    badge: badge || null,
    fullDesc,
    shortDesc,
    weekdayReq: weekdayReq || null,
    highlights,
    inclusions,
    exclusions,
    thingsToCarry,
    featuresList,
    notes,
    dropPoints,
    pickups,
    itinerary,
  };
}

function validateCatalogueInvariants() {
  if (CANONICAL_CATEGORIES.length !== EXPECTED_CATEGORY_COUNT) {
    throw new Error(`Expected ${EXPECTED_CATEGORY_COUNT} categories, got ${CANONICAL_CATEGORIES.length}`);
  }
  if (destinationsData.length !== EXPECTED_DESTINATION_COUNT) {
    throw new Error(`Expected ${EXPECTED_DESTINATION_COUNT} destinations, got ${destinationsData.length}`);
  }
  if (allTrips.length !== EXPECTED_TRIP_COUNT) {
    throw new Error(`Expected ${EXPECTED_TRIP_COUNT} trips, got ${allTrips.length}`);
  }
  const uniqueSlugs = new Set(allTrips.map((t) => t.slug));
  if (uniqueSlugs.size !== allTrips.length) {
    throw new Error("Duplicate slugs detected in data/trips.ts");
  }
  const categoryIds = new Set<string>(CANONICAL_CATEGORIES.map((c) => c.id));
  for (const trip of allTrips) {
    const isSpiritual = Boolean(trip.isSpiritual || trip.subCategory === "spiritual");
    const catId = isSpiritual ? "spiritual-one-day" : trip.category;
    if (!categoryIds.has(catId)) {
      throw new Error(`Trip "${trip.slug}" references unknown category "${catId}"`);
    }
    if (!trip.image) {
      throw new Error(`Trip "${trip.slug}" is missing hero image`);
    }
    if (!Number.isInteger(trip.price) || trip.price <= 0) {
      throw new Error(`Trip "${trip.slug}" has invalid price: ${trip.price}`);
    }
  }
}

async function main() {
  const args = new Set(process.argv.slice(2));
  const apply = args.has("--apply");
  const confirmProduction =
    args.has("--confirm-production") ||
    process.env.CONFIRM_PRODUCTION_IMPORT === "YES";
  const updateExistingTrips = args.has("--update-existing");

  // Only auto-load local env files when DATABASE_URL is not already injected by shell
  if (!process.env.DATABASE_URL) {
    loadEnvFile(".env.local");
    loadEnvFile(".env");
  }

  validateCatalogueInvariants();

  // Prefer DIRECT_URL if present (avoids PgBouncer transaction pooler issues during import)
  const effectiveUrl = process.env.DIRECT_URL || process.env.DATABASE_URL;
  const target = describeDatabaseTarget(effectiveUrl);

  if (apply && !target.isLocal && !confirmProduction) {
    throw new Error(
      `SAFETY ABORT: Refusing to apply writes to non-local database "${target.label}" without --confirm-production (or CONFIRM_PRODUCTION_IMPORT=YES).`
    );
  }

  console.log("==============================================================");
  console.log(`SANCHARI Production Catalogue Import`);
  console.log(`Mode:                ${apply ? "APPLY (non-destructive upserts)" : "DRY-RUN (zero writes)"}`);
  console.log(`Database target:     ${target.label} (${target.isLocal ? "local" : "remote"})`);
  console.log(`Update existing:     ${updateExistingTrips ? "YES (preserving UUID & SEO)" : "NO (preserve existing trip rows)"}`);
  console.log("==============================================================");

  const prisma = new PrismaClient({
    datasources: { db: { url: effectiveUrl } },
  });

  try {
    // Read-only baseline counts (never mutates protected tables)
    const [
      existingCategories,
      existingDestinations,
      existingTrips,
      departuresBefore,
      bookingsBefore,
      enquiriesBefore,
      profilesBefore,
      reviewsBefore,
      settingsBefore,
    ] = await Promise.all([
      prisma.category.findMany({ select: { id: true, slug: true, title: true } }),
      prisma.destination.findMany({ select: { id: true, slug: true, title: true } }),
      prisma.trip.findMany({
        select: { id: true, slug: true, title: true, isActive: true, isPublished: true },
      }),
      prisma.tripDeparture.count(),
      prisma.booking.count(),
      prisma.enquiry.count(),
      prisma.profile.count(),
      prisma.review.count(),
      prisma.siteSetting.count(),
    ]);

    const existingCategoryIds = new Set(existingCategories.map((c) => c.id));
    const existingDestBySlug = new Map(existingDestinations.map((d) => [d.slug, d]));
    const existingTripBySlug = new Map(existingTrips.map((t) => [t.slug, t]));

    const catalogueSlugs = new Set(allTrips.map((t) => t.slug));
    const untouchedTrips = existingTrips.filter((t) => !catalogueSlugs.has(t.slug));

    console.log("\nExisting DB baseline (read-only):");
    console.log({
      categories: existingCategories.length,
      destinations: existingDestinations.length,
      trips: existingTrips.length,
      untouchedNonCatalogueTrips: untouchedTrips.map((t) => ({
        id: t.id,
        slug: t.slug,
        isActive: t.isActive,
        isPublished: t.isPublished,
      })),
      tripDepartures: departuresBefore,
      bookings: bookingsBefore,
      enquiries: enquiriesBefore,
      profiles: profilesBefore,
      reviews: reviewsBefore,
      siteSettings: settingsBefore,
    });

    const summary = {
      categories: { create: 0, skipExisting: 0 },
      destinations: { create: 0, preserveExisting: 0 },
      trips: { create: 0, update: 0, preserveExisting: 0 },
      childrenInserted: {
        images: 0,
        highlights: 0,
        inclusions: 0,
        exclusions: 0,
        carryItems: 0,
        features: 0,
        droppingPoints: 0,
        pickupPoints: 0,
        itineraryDays: 0,
        notes: 0,
      },
      childrenSkippedExisting: 0,
      tripResults: [] as Array<{
        sortOrder: number;
        slug: string;
        action: string;
        id: string;
        categoryId: string;
        price: number;
        destinationSlug: string | null;
      }>,
    };

    // 1. Categories (create-only; never mutates existing rows or categories.sort_order)
    for (const cat of CANONICAL_CATEGORIES) {
      if (existingCategoryIds.has(cat.id)) {
        summary.categories.skipExisting++;
        continue;
      }
      summary.categories.create++;
      if (apply) {
        await prisma.category.upsert({
          where: { id: cat.id },
          update: {},
          create: {
            id: cat.id,
            title: cat.title,
            slug: cat.slug,
            description: cat.description,
            heroImage: cat.heroImage,
          },
        });
      }
    }

    // 2. Destinations (create-only / UUID-preserving upsert)
    const destinationIdBySlug = new Map<string, string>();
    for (const dest of destinationsData) {
      const existing = existingDestBySlug.get(dest.slug);
      if (existing) {
        summary.destinations.preserveExisting++;
        destinationIdBySlug.set(dest.slug, existing.id);
        continue;
      }
      summary.destinations.create++;
      if (apply) {
        const created = await prisma.destination.upsert({
          where: { slug: dest.slug },
          update: {},
          create: {
            slug: dest.slug,
            title: dest.title,
            location: dest.location,
            state: dest.state,
            region: dest.region,
            overview: sanitizeText(dest.description),
            longDescription: sanitizeText(dest.longDescription || ""),
            bestSeason: dest.bestSeason || "October - March",
            weatherSummary: dest.weather ? JSON.parse(JSON.stringify(dest.weather)) : undefined,
            latitude: dest.coordinates?.lat ?? null,
            longitude: dest.coordinates?.lng ?? null,
            heroImage: dest.heroImage || dest.image,
          },
        });
        destinationIdBySlug.set(dest.slug, created.id);
      } else {
        destinationIdBySlug.set(dest.slug, `(new-uuid:${dest.slug})`);
      }
    }

    // 3. Trips + child relations (non-destructive, zero deletes)
    for (let idx = 0; idx < allTrips.length; idx++) {
      const sourceTrip = allTrips[idx];
      const sortOrder = idx + 1;
      const isSpiritual = Boolean(
        sourceTrip.isSpiritual || sourceTrip.subCategory === "spiritual"
      );
      const isSunrise = Boolean(
        sourceTrip.isSunrise || sourceTrip.category === "sunrise"
      );
      const categoryId = isSpiritual ? "spiritual-one-day" : sourceTrip.category;

      let matchedDestSlug: string | null = null;
      let matchedDestinationId: string | null = null;
      for (const dest of destinationsData) {
        if (
          sourceTrip.slug.includes(dest.slug) ||
          (sourceTrip.location &&
            sourceTrip.location.toLowerCase().includes(dest.slug))
        ) {
          matchedDestSlug = dest.slug;
          matchedDestinationId = destinationIdBySlug.get(dest.slug) || null;
          break;
        }
      }

      const originalPrice = sourceTrip.originalPrice ?? sourceTrip.price + 500;
      const discountPercentage =
        sourceTrip.discountPercentage ??
        Math.round(((originalPrice - sourceTrip.price) / originalPrice) * 100);
      const difficulty = mapStaticDifficulty(sourceTrip.difficulty);
      const content = buildEnrichedTripContent(sourceTrip, categoryId, isSunrise);

      const existingTrip = existingTripBySlug.get(sourceTrip.slug);
      let action = existingTrip
        ? updateExistingTrips
          ? "UPDATE"
          : "SKIP_EXISTING"
        : "CREATE";

      if (action === "CREATE") summary.trips.create++;
      else if (action === "UPDATE") summary.trips.update++;
      else summary.trips.preserveExisting++;

      if (!apply) {
        summary.tripResults.push({
          sortOrder,
          slug: sourceTrip.slug,
          action,
          id: existingTrip?.id ?? "(will-generate-uuid)",
          categoryId,
          price: sourceTrip.price,
          destinationSlug: matchedDestSlug,
        });
        continue;
      }

      const persistedTrip = await prisma.$transaction(async (tx) => {
        const trip = await tx.trip.upsert({
          where: { slug: sourceTrip.slug },
          update: updateExistingTrips
            ? {
                title: sourceTrip.title,
                destinationId: matchedDestinationId,
                categoryId,
                duration: sourceTrip.duration,
                basePrice: sourceTrip.price,
                price: sourceTrip.price,
                originalPrice,
                discountPercentage,
                description: content.fullDesc,
                shortDescription: content.shortDesc,
                longDescription: content.fullDesc,
                badge: content.badge,
                activityLocation: sourceTrip.activityLocation || sourceTrip.location || "",
                distanceFromBangalore: sourceTrip.distanceFromBangalore || "",
                activityDuration: sourceTrip.activityDuration || sourceTrip.duration || "",
                reportingTime: sourceTrip.reportingTime || sourceTrip.startTime || "",
                departureTime: sourceTrip.departureTime || sourceTrip.startTime || "",
                returnTime: sourceTrip.returnTime || sourceTrip.endTime || "",
                minAge: sourceTrip.minAge || "5+",
                tax: sourceTrip.tax || "No Hidden Charges",
                location: sourceTrip.location || "",
                region: sourceTrip.region || "",
                trekDistance: sourceTrip.trekDistance || "",
                height: sourceTrip.height || "",
                weekdayRequirement: content.weekdayReq,
                adventureType: sourceTrip.adventureType || "Trek & Adventure",
                difficulty,
                mealsIncluded: sourceTrip.mealsIncluded ?? true,
                transportIncluded: sourceTrip.transportIncluded ?? true,
                guideIncluded: sourceTrip.guideIncluded ?? true,
                isSpiritual,
                isSunrise,
                isFeatured: true,
                isActive: true,
                isPublished: true,
                sortOrder,
              }
            : {},
          create: {
            slug: sourceTrip.slug,
            title: sourceTrip.title,
            destinationId: matchedDestinationId,
            categoryId,
            duration: sourceTrip.duration,
            basePrice: sourceTrip.price,
            price: sourceTrip.price,
            originalPrice,
            discountPercentage,
            rating: 5.0,
            reviewCount: 0,
            description: content.fullDesc,
            shortDescription: content.shortDesc,
            longDescription: content.fullDesc,
            badge: content.badge,
            activityLocation: sourceTrip.activityLocation || sourceTrip.location || "",
            distanceFromBangalore: sourceTrip.distanceFromBangalore || "",
            activityDuration: sourceTrip.activityDuration || sourceTrip.duration || "",
            reportingTime: sourceTrip.reportingTime || sourceTrip.startTime || "",
            departureTime: sourceTrip.departureTime || sourceTrip.startTime || "",
            returnTime: sourceTrip.returnTime || sourceTrip.endTime || "",
            minAge: sourceTrip.minAge || "5+",
            tax: sourceTrip.tax || "No Hidden Charges",
            location: sourceTrip.location || "",
            region: sourceTrip.region || "",
            trekDistance: sourceTrip.trekDistance || "",
            height: sourceTrip.height || "",
            weekdayRequirement: content.weekdayReq,
            adventureType: sourceTrip.adventureType || "Trek & Adventure",
            difficulty,
            mealsIncluded: sourceTrip.mealsIncluded ?? true,
            transportIncluded: sourceTrip.transportIncluded ?? true,
            guideIncluded: sourceTrip.guideIncluded ?? true,
            isSpiritual,
            isSunrise,
            isFeatured: true,
            isActive: true,
            isPublished: true,
            sortOrder,
          },
        });

        // Insert child relations ONLY when empty for this trip (never delete existing rows or pickup UUIDs)
        const [
          imgCount,
          hlCount,
          incCount,
          excCount,
          carryCount,
          featCount,
          dropCount,
          pickCount,
          itinCount,
          noteCount,
        ] = await Promise.all([
          tx.tripImage.count({ where: { tripId: trip.id } }),
          tx.tripHighlight.count({ where: { tripId: trip.id } }),
          tx.tripInclusion.count({ where: { tripId: trip.id } }),
          tx.tripExclusion.count({ where: { tripId: trip.id } }),
          tx.tripCarryItem.count({ where: { tripId: trip.id } }),
          tx.tripFeature.count({ where: { tripId: trip.id } }),
          tx.tripDroppingPoint.count({ where: { tripId: trip.id } }),
          tx.pickupPoint.count({ where: { tripId: trip.id } }),
          tx.itineraryDay.count({ where: { tripId: trip.id } }),
          tx.tripNote.count({ where: { tripId: trip.id } }),
        ]);

        if (imgCount === 0 && sourceTrip.image) {
          await tx.tripImage.create({
            data: {
              tripId: trip.id,
              imageUrl: sourceTrip.image,
              altText: sourceTrip.title,
              isHero: true,
              sortOrder: 0,
            },
          });
          summary.childrenInserted.images += 1;
        } else if (imgCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (hlCount === 0 && content.highlights.length > 0) {
          await tx.tripHighlight.createMany({
            data: content.highlights.map((text, i) => ({
              tripId: trip.id,
              text,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.highlights += content.highlights.length;
        } else if (hlCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (incCount === 0 && content.inclusions.length > 0) {
          await tx.tripInclusion.createMany({
            data: content.inclusions.map((text, i) => ({
              tripId: trip.id,
              text,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.inclusions += content.inclusions.length;
        } else if (incCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (excCount === 0 && content.exclusions.length > 0) {
          await tx.tripExclusion.createMany({
            data: content.exclusions.map((text, i) => ({
              tripId: trip.id,
              text,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.exclusions += content.exclusions.length;
        } else if (excCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (carryCount === 0 && content.thingsToCarry.length > 0) {
          await tx.tripCarryItem.createMany({
            data: content.thingsToCarry.map((text, i) => ({
              tripId: trip.id,
              text,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.carryItems += content.thingsToCarry.length;
        } else if (carryCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (featCount === 0 && content.featuresList.length > 0) {
          await tx.tripFeature.createMany({
            data: content.featuresList.map((featureText, i) => ({
              tripId: trip.id,
              featureText,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.features += content.featuresList.length;
        } else if (featCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (dropCount === 0 && content.dropPoints.length > 0) {
          await tx.tripDroppingPoint.createMany({
            data: content.dropPoints.map((locationName, i) => ({
              tripId: trip.id,
              locationName,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.droppingPoints += content.dropPoints.length;
        } else if (dropCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (pickCount === 0 && content.pickups.length > 0) {
          await tx.pickupPoint.createMany({
            data: content.pickups.map((p, i) => ({
              tripId: trip.id,
              locationName: p.location,
              pickupTime: p.time || "06:00 AM",
              googleMapsUrl: p.mapUrl || null,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.pickupPoints += content.pickups.length;
        } else if (pickCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (itinCount === 0 && content.itinerary.length > 0) {
          await tx.itineraryDay.createMany({
            data: content.itinerary.map((step) => ({
              tripId: trip.id,
              dayNumber: step.dayNumber,
              time: step.time,
              title: step.title,
              description: step.description,
            })),
          });
          summary.childrenInserted.itineraryDays += content.itinerary.length;
        } else if (itinCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        if (noteCount === 0 && content.notes.length > 0) {
          await tx.tripNote.createMany({
            data: content.notes.map((noteText, i) => ({
              tripId: trip.id,
              noteText,
              sortOrder: i + 1,
            })),
          });
          summary.childrenInserted.notes += content.notes.length;
        } else if (noteCount > 0) {
          summary.childrenSkippedExisting += 1;
        }

        return trip;
      });

      action = existingTrip ? (updateExistingTrips ? "UPDATED" : "PRESERVED") : "CREATED";
      summary.tripResults.push({
        sortOrder,
        slug: persistedTrip.slug,
        action,
        id: persistedTrip.id,
        categoryId: persistedTrip.categoryId,
        price: persistedTrip.price ?? persistedTrip.basePrice,
        destinationSlug: matchedDestSlug,
      });
    }

    // Post-run invariant check for protected tables
    const [
      departuresAfter,
      bookingsAfter,
      enquiriesAfter,
      profilesAfter,
      reviewsAfter,
      settingsAfter,
    ] = await Promise.all([
      prisma.tripDeparture.count(),
      prisma.booking.count(),
      prisma.enquiry.count(),
      prisma.profile.count(),
      prisma.review.count(),
      prisma.siteSetting.count(),
    ]);

    const invariantsOk =
      departuresAfter === departuresBefore &&
      bookingsAfter === bookingsBefore &&
      enquiriesAfter === enquiriesBefore &&
      profilesAfter === profilesBefore &&
      reviewsAfter === reviewsBefore &&
      settingsAfter === settingsBefore;

    console.log("\nSummary:");
    console.log(
      JSON.stringify(
        {
          mode: apply ? "APPLY" : "DRY_RUN",
          categories: summary.categories,
          destinations: summary.destinations,
          trips: summary.trips,
          childrenInserted: summary.childrenInserted,
          childrenSkippedExisting: summary.childrenSkippedExisting,
          protectedTablesUnchanged: invariantsOk,
        },
        null,
        2
      )
    );

    console.log("\nCatalogue rows:");
    console.table(summary.tripResults);

    if (!invariantsOk) {
      throw new Error("INVARIANT VIOLATION: A protected table row count changed!");
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Production catalogue import aborted:", err);
  process.exit(1);
});
