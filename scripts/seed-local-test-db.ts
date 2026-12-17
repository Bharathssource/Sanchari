import fs from "node:fs";
import path from "node:path";
import { PrismaClient, Difficulty, DepartureStatus, UserRole } from "@prisma/client";
import { allTrips } from "../data/trips";
import { destinationsData } from "../data/destinations";
import { hashDevPassword } from "../lib/admin-auth";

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

loadEnvFile(".env.local");
loadEnvFile(".env");

function assertIsolatedTestDatabase(urlStr: string | undefined, label: string) {
  if (!urlStr) {
    throw new Error(`SAFETY ABORT: ${label} is not set.`);
  }
  const parsed = new URL(urlStr);
  const dbName = parsed.pathname.replace(/^\//, "");
  if (
    parsed.hostname !== "127.0.0.1" ||
    parsed.port !== "55432" ||
    dbName !== "sanchari_test"
  ) {
    throw new Error(
      `SAFETY ABORT: ${label} must target 127.0.0.1:55432/sanchari_test (got ${parsed.hostname}:${parsed.port}/${dbName}).`
    );
  }
}

assertIsolatedTestDatabase(process.env.DATABASE_URL, "DATABASE_URL");
assertIsolatedTestDatabase(process.env.DIRECT_URL, "DIRECT_URL");

const prisma = new PrismaClient();

const CATEGORIES = [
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
];

async function main() {
  console.log("Populating isolated test DB (non-destructive, idempotent)...");

  for (const cat of CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: cat,
      create: cat,
    });
  }

  const destinationMap = new Map<string, string>();
  for (const dest of destinationsData) {
    const upserted = await prisma.destination.upsert({
      where: { slug: dest.slug },
      update: {
        title: dest.title,
        location: dest.location,
        state: dest.state,
        region: dest.region,
        overview: dest.description,
        longDescription: dest.longDescription || "",
        bestSeason: dest.bestSeason || "October - March",
        weatherSummary: dest.weather ? JSON.parse(JSON.stringify(dest.weather)) : null,
        latitude: dest.coordinates?.lat ?? null,
        longitude: dest.coordinates?.lng ?? null,
        heroImage: dest.heroImage || dest.image,
      },
      create: {
        slug: dest.slug,
        title: dest.title,
        location: dest.location,
        state: dest.state,
        region: dest.region,
        overview: dest.description,
        longDescription: dest.longDescription || "",
        bestSeason: dest.bestSeason || "October - March",
        weatherSummary: dest.weather ? JSON.parse(JSON.stringify(dest.weather)) : null,
        latitude: dest.coordinates?.lat ?? null,
        longitude: dest.coordinates?.lng ?? null,
        heroImage: dest.heroImage || dest.image,
      },
    });
    destinationMap.set(dest.slug, upserted.id);
  }

  for (let idx = 0; idx < allTrips.length; idx++) {
    const sourceTrip = allTrips[idx];
    const isSpiritual = Boolean(
      sourceTrip.isSpiritual || sourceTrip.subCategory === "spiritual"
    );
    const isSunrise = Boolean(
      sourceTrip.isSunrise || sourceTrip.category === "sunrise"
    );
    const categoryId = isSpiritual ? "spiritual-one-day" : sourceTrip.category;

    let matchedDestinationId: string | null = null;
    for (const [slug, id] of destinationMap.entries()) {
      if (
        sourceTrip.slug.includes(slug) ||
        sourceTrip.location.toLowerCase().includes(slug)
      ) {
        matchedDestinationId = id;
        break;
      }
    }

    const originalPrice = sourceTrip.originalPrice ?? sourceTrip.price + 500;
    const discountPercentage =
      sourceTrip.discountPercentage ??
      Math.round((500 / originalPrice) * 100);
    const fullDesc = sourceTrip.longDescription || sourceTrip.description;

    const trip = await prisma.trip.upsert({
      where: { slug: sourceTrip.slug },
      update: {
        title: sourceTrip.title,
        destinationId: matchedDestinationId,
        categoryId,
        duration: sourceTrip.duration,
        basePrice: sourceTrip.price,
        price: sourceTrip.price,
        originalPrice,
        discountPercentage,
        description: fullDesc,
        location: sourceTrip.location,
        region: sourceTrip.region,
        isSpiritual,
        isSunrise,
        isFeatured: true,
        isActive: true,
        isPublished: true,
        sortOrder: idx + 1,
      },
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
        description: fullDesc,
        shortDescription: fullDesc.slice(0, 150),
        longDescription: fullDesc,
        badge: sourceTrip.badge || null,
        activityLocation: sourceTrip.activityLocation || sourceTrip.location,
        distanceFromBangalore: sourceTrip.distanceFromBangalore || "",
        activityDuration: sourceTrip.activityDuration || sourceTrip.duration,
        reportingTime: sourceTrip.reportingTime || sourceTrip.startTime || "",
        departureTime: sourceTrip.departureTime || sourceTrip.startTime || "",
        returnTime: sourceTrip.returnTime || sourceTrip.endTime || "",
        minAge: sourceTrip.minAge || "5+",
        tax: sourceTrip.tax || "No Hidden Charges",
        location: sourceTrip.location,
        region: sourceTrip.region,
        trekDistance: sourceTrip.trekDistance || "",
        height: sourceTrip.height || "",
        weekdayRequirement: sourceTrip.weekdayRequirement || "",
        adventureType: sourceTrip.adventureType || "Trek & Adventure",
        difficulty: Difficulty.MODERATE,
        mealsIncluded: sourceTrip.mealsIncluded ?? true,
        transportIncluded: sourceTrip.transportIncluded ?? true,
        guideIncluded: sourceTrip.guideIncluded ?? true,
        isSpiritual,
        isSunrise,
        isFeatured: true,
        isActive: true,
        isPublished: true,
        sortOrder: idx + 1,
      },
    });

    const imageCount = await prisma.tripImage.count({
      where: { tripId: trip.id },
    });
    if (imageCount === 0 && sourceTrip.image) {
      await prisma.tripImage.create({
        data: {
          tripId: trip.id,
          imageUrl: sourceTrip.image,
          altText: sourceTrip.title,
          isHero: true,
          sortOrder: 0,
        },
      });
    }

    const noteCount = await prisma.tripNote.count({
      where: { tripId: trip.id },
    });
    if (noteCount === 0 && sourceTrip.notes && sourceTrip.notes.length > 0) {
      await prisma.tripNote.createMany({
        data: sourceTrip.notes.map((n, noteIdx) => ({
          tripId: trip.id,
          noteText: n,
          sortOrder: noteIdx + 1,
        })),
      });
    }
  }

  // Create 1 baseline departure only if table is completely empty (non-destructive)
  const existingDepCount = await prisma.tripDeparture.count();
  if (existingDepCount === 0) {
    const firstTrip = await prisma.trip.findFirst({
      where: { isActive: true, isPublished: true },
      orderBy: { sortOrder: "asc" },
    });
    if (firstTrip) {
      await prisma.tripDeparture.create({
        data: {
          tripId: firstTrip.id,
          startDate: new Date(Date.UTC(2026, 11, 19)),
          endDate: new Date(Date.UTC(2026, 11, 19)),
          totalSeats: 20,
          availableSeats: 18,
          priceOverride: null,
          status: DepartureStatus.SCHEDULED,
        },
      });
    }
  }

  // Non-destructively upsert a local test ADMIN profile for authenticated E2E
  const testAdminId = "00000000-0000-4000-8000-000000000001";
  const { hash, salt } = hashDevPassword("AdminSecretPass2026!");
  await prisma.profile.upsert({
    where: { id: testAdminId },
    update: {
      fullName: "Local Test Administrator",
      role: UserRole.ADMIN,
      preferences: {
        email: "admin@sanchari.in",
        passwordHash: hash,
        salt,
      },
    },
    create: {
      id: testAdminId,
      fullName: "Local Test Administrator",
      role: UserRole.ADMIN,
      preferences: {
        email: "admin@sanchari.in",
        passwordHash: hash,
        salt,
      },
    },
  });

  const [catCount, destCount, tripCount, depCount, adminCount] =
    await Promise.all([
      prisma.category.count(),
      prisma.destination.count(),
      prisma.trip.count({ where: { isActive: true, isPublished: true } }),
      prisma.tripDeparture.count(),
      prisma.profile.count({ where: { role: UserRole.ADMIN } }),
    ]);

  console.log("Test DB counts:", {
    categories: catCount,
    destinations: destCount,
    activePublishedTrips: tripCount,
    departures: depCount,
    adminProfiles: adminCount,
  });
}

main()
  .catch((err) => {
    console.error("Failed to populate local test DB:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
