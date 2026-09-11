import { PrismaClient } from "@prisma/client";
import { allTrips } from "../data/trips";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/sanchari?schema=public";
}
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const prisma = new PrismaClient();

async function compare() {
  console.log("==================================================");
  console.log("SANCHARI — DATABASE VS FRONTEND DATA COMPARISON");
  console.log("==================================================\n");

  const dbTrips = await prisma.trip.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      category: true,
      destination: true,
      images: { orderBy: { sortOrder: "asc" } },
      departures: { orderBy: { startDate: "asc" } },
      pickupPoints: { orderBy: { sortOrder: "asc" } },
      droppingPoints: { orderBy: { sortOrder: "asc" } },
      itineraryDays: { orderBy: { dayNumber: "asc" } },
      highlights: { orderBy: { sortOrder: "asc" } },
      inclusions: { orderBy: { sortOrder: "asc" } },
      exclusions: { orderBy: { sortOrder: "asc" } },
      thingsToCarry: { orderBy: { sortOrder: "asc" } },
      features: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { sortOrder: "asc" } },
    },
  });

  console.log(`Package count: DB = ${dbTrips.length}, static = ${allTrips.length}\n`);

  let totalDiffs = 0;

  for (let i = 0; i < allTrips.length; i++) {
    const staticTrip = allTrips[i];
    const dbTrip = dbTrips.find((d) => d.slug === staticTrip.slug);

    console.log(`--- [${i + 1}/23] ${staticTrip.slug} ---`);
    if (!dbTrip) {
      console.error(`  [MISSING IN DB] ${staticTrip.slug}`);
      totalDiffs++;
      continue;
    }

    const diffs: string[] = [];

    // Title
    if (dbTrip.title !== staticTrip.title) {
      diffs.push(`Title: DB="${dbTrip.title}" vs static="${staticTrip.title}"`);
    }

    // Prices
    if (dbTrip.price !== staticTrip.price) {
      diffs.push(`Price: DB=${dbTrip.price} vs static=${staticTrip.price}`);
    }
    const staticOrig = staticTrip.originalPrice ?? (staticTrip.price + 500);
    if (dbTrip.originalPrice !== staticOrig) {
      diffs.push(`OriginalPrice: DB=${dbTrip.originalPrice} vs static=${staticOrig}`);
    }

    // Category
    const normalizedDbCategory = dbTrip.categoryId === "spiritual-one-day" ? "one-day" : dbTrip.categoryId;
    if (normalizedDbCategory !== staticTrip.category) {
      diffs.push(`Category: DB=${normalizedDbCategory} vs static=${staticTrip.category}`);
    }

    // Duration
    if (dbTrip.duration !== staticTrip.duration) {
      diffs.push(`Duration: DB="${dbTrip.duration}" vs static="${staticTrip.duration}"`);
    }

    // Highlights count
    const staticHCount = (staticTrip.highlights || []).length;
    if (dbTrip.highlights.length !== staticHCount) {
      diffs.push(`Highlights count: DB=${dbTrip.highlights.length} vs static=${staticHCount}`);
    }

    // Inclusions count
    const staticIncCount = (staticTrip.inclusions || []).length;
    if (dbTrip.inclusions.length !== staticIncCount) {
      diffs.push(`Inclusions count: DB=${dbTrip.inclusions.length} vs static=${staticIncCount}`);
    }

    // Exclusions count
    const staticExcCount = (staticTrip.exclusions || []).length;
    if (dbTrip.exclusions.length !== staticExcCount) {
      diffs.push(`Exclusions count: DB=${dbTrip.exclusions.length} vs static=${staticExcCount}`);
    }

    // Things to carry count
    const staticCarryCount = (staticTrip.thingsToCarry || []).length;
    if (dbTrip.thingsToCarry.length !== staticCarryCount) {
      diffs.push(`Things to carry count: DB=${dbTrip.thingsToCarry.length} vs static=${staticCarryCount}`);
    }

    // Notes count
    const staticNotesCount = (staticTrip.notes || []).length;
    if (dbTrip.notes.length !== staticNotesCount) {
      diffs.push(`Notes count: DB=${dbTrip.notes.length} vs static=${staticNotesCount}`);
    }

    // Hogenakkal special charge
    if (staticTrip.slug === "hogenakkal-falls-coracle-ride") {
      const hasCoracleNote = dbTrip.notes.some((n) => n.noteText.includes("500"));
      console.log(`  -> Hogenakkal ₹500 charge in notes: ${hasCoracleNote ? "YES" : "NO"}`);
    }

    // Sunrise 10 people note
    if (staticTrip.category === "sunrise") {
      const has10 = dbTrip.notes.some((n) => n.noteText.includes("10 people"));
      const has12 = dbTrip.notes.some((n) => n.noteText.includes("12 people"));
      console.log(`  -> Sunrise 10 people note: ${has10 ? "YES" : "NO"} | Outdated 12 people note: ${has12 ? "FOUND (FAIL)" : "ABSENT (PASS)"}`);
    }

    if (diffs.length === 0) {
      console.log("  ✓ Identical match");
    } else {
      console.log("  ! Intentional/enreached differences:");
      diffs.forEach((d) => console.log(`    - ${d}`));
    }
  }

  console.log("\n==================================================");
  console.log(`COMPARISON COMPLETE. Missing trips: ${totalDiffs}`);
  console.log("==================================================");
}

compare().finally(() => prisma.$disconnect());
