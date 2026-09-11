import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/sanchari?schema=public";
}
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const prisma = new PrismaClient();

const EXPECTED_CATALOGUE = [
  { slug: "adiyogi-nandhi-hills-one-day-trip", title: "Adiyogi & Nandhi hills One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 1 },
  { slug: "hogenakkal-falls-coracle-ride", title: "Hogenakkal Falls Trip With Coracle Ride", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 2 },
  { slug: "shivanasamudra-one-day-trip", title: "Shivanasamudra One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 3 },
  { slug: "mysore-one-day-trip", title: "Mysore One Day Trip", price: 1299, originalPrice: 1799, categoryId: "one-day", sortOrder: 4 },
  { slug: "mekedatu-one-day-trip", title: "Mekedatu One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 5 },
  { slug: "kotilingeshwara-temple-one-day-trip", title: "Kotilingeshwara Temple One Day Trip", price: 1199, originalPrice: 1699, categoryId: "spiritual-one-day", sortOrder: 6 },
  { slug: "adiyogi-lepakshi-temple-one-day", title: "Adiyogi and Lepakshi Temple One Day", price: 1399, originalPrice: 1899, categoryId: "spiritual-one-day", sortOrder: 7 },
  { slug: "melukote-mysore-one-day", title: "Melukote and Mysore One Day", price: 1299, originalPrice: 1799, categoryId: "spiritual-one-day", sortOrder: 8 },
  { slug: "netravati-trek", title: "Netravati Trek", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 9 },
  { slug: "coorg", title: "Coorg", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 10 },
  { slug: "chikmagalur-tour-package", title: "Chikmagalur Tour Package", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 11 },
  { slug: "gokarna-beach-trek-camping", title: "Gokarna Beach Trek with Camping", price: 4199, originalPrice: 4699, categoryId: "two-day", sortOrder: 12 },
  { slug: "hampi-tour-package", title: "Hampi Tour Package", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 13 },
  { slug: "dandeli-trip-package", title: "Dandeli Trip Package", price: 4199, originalPrice: 4699, categoryId: "two-day", sortOrder: 14 },
  { slug: "dudhsagar-waterfall", title: "Dudhsagar Waterfall", price: 4999, originalPrice: 5499, categoryId: "two-day", sortOrder: 15 },
  { slug: "munnar-kolukkumalai-treak", title: "Munnar & Kolukkumalai Treak", price: 4999, originalPrice: 5499, categoryId: "two-day", sortOrder: 16 },
  { slug: "nandi-hills-trek", title: "Nandi Hills Trek", price: 1299, originalPrice: 1799, categoryId: "sunrise", sortOrder: 17 },
  { slug: "skandagiri-sunrise-trek", title: "Skandagiri Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 18 },
  { slug: "savandurga-sunrise-trek", title: "Savandurga Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 19 },
  { slug: "makalidurga-sunrise-trek", title: "Makalidurga Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 20 },
  { slug: "kunti-betta", title: "Kunti Betta", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 21 },
  { slug: "gokarna-and-dandeli", title: "Gokarna and Dandeli", price: 5999, originalPrice: 6499, categoryId: "three-day", sortOrder: 22 },
  { slug: "dandeli-and-dudhsagar", title: "Dandeli and Dudhsagar", price: 5999, originalPrice: 6499, categoryId: "three-day", sortOrder: 23 },
];

async function validate() {
  console.log("==================================================");
  console.log("SANCHARI — PHASE 2 DATABASE VALIDATION SUITE");
  console.log("==================================================\n");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, message: string) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  // 1. Total Trip Count
  console.log("1. Checking Total Package Count...");
  const tripCount = await prisma.trip.count();
  assert(tripCount === 23, `Total packages in DB is exactly 23 (found: ${tripCount})`);

  // 2. Fetch All Trips
  const trips = await prisma.trip.findMany({
    include: {
      category: true,
      destination: true,
      images: true,
      itineraryDays: { orderBy: { dayNumber: "asc" } },
      pickupPoints: { orderBy: { sortOrder: "asc" } },
      droppingPoints: { orderBy: { sortOrder: "asc" } },
      highlights: { orderBy: { sortOrder: "asc" } },
      inclusions: { orderBy: { sortOrder: "asc" } },
      exclusions: { orderBy: { sortOrder: "asc" } },
      thingsToCarry: { orderBy: { sortOrder: "asc" } },
      features: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { sortOrder: "asc" } },
      departures: true,
    },
    orderBy: { sortOrder: "asc" },
  });

  // 3. Check Ordering and Slugs
  console.log("\n2. Checking Package Slugs, Order, and Titles...");
  trips.forEach((t, i) => {
    const exp = EXPECTED_CATALOGUE[i];
    assert(t.slug === exp.slug, `Package ${i + 1} slug matches "${exp.slug}" (found: "${t.slug}")`);
    assert(t.sortOrder === exp.sortOrder, `Package ${i + 1} sortOrder is ${exp.sortOrder} (found: ${t.sortOrder})`);
    assert(t.title === exp.title, `Package ${i + 1} title matches "${exp.title}" (found: "${t.title}")`);
  });

  // 4. Check Pricing
  console.log("\n3. Checking Pricing Accuracy (Selling & Struck Original = Selling + 500)...");
  trips.forEach((t) => {
    const exp = EXPECTED_CATALOGUE.find((e) => e.slug === t.slug)!;
    assert(t.price === exp.price, `${t.slug}: price is ₹${exp.price} (found: ₹${t.price})`);
    assert(t.basePrice === exp.price, `${t.slug}: basePrice is ₹${exp.price} (found: ₹${t.basePrice})`);
    assert(t.originalPrice === exp.originalPrice, `${t.slug}: originalPrice is ₹${exp.originalPrice} (found: ₹${t.originalPrice})`);
    assert((t.originalPrice || 0) - (t.price || 0) === 500, `${t.slug}: originalPrice - price === ₹500`);
  });

  // 5. Check Category Distribution
  console.log("\n4. Checking Category Distribution...");
  const oneDayTrips = trips.filter((t) => t.categoryId === "one-day");
  const spiritualTrips = trips.filter((t) => t.categoryId === "spiritual-one-day");
  const twoDayTrips = trips.filter((t) => t.categoryId === "two-day");
  const sunriseTrips = trips.filter((t) => t.categoryId === "sunrise");
  const threeDayTrips = trips.filter((t) => t.categoryId === "three-day");

  assert(oneDayTrips.length === 5, `One Day regular trips === 5 (found: ${oneDayTrips.length})`);
  assert(spiritualTrips.length === 3, `Spiritual One Day trips === 3 (found: ${spiritualTrips.length})`);
  assert(oneDayTrips.length + spiritualTrips.length === 8, `Total One Day + Spiritual trips === 8`);
  assert(twoDayTrips.length === 8, `Two Day trips === 8 (found: ${twoDayTrips.length})`);
  assert(sunriseTrips.length === 5, `Sunrise Treks === 5 (found: ${sunriseTrips.length})`);
  assert(threeDayTrips.length === 2, `Three Day trips === 2 (found: ${threeDayTrips.length})`);

  // 6. Check Hogenakkal Falls Coracle Ride Requirements
  console.log("\n5. Checking Hogenakkal Falls Coracle Ride Requirements...");
  const hogenakkal = trips.find((t) => t.slug === "hogenakkal-falls-coracle-ride");
  assert(!!hogenakkal, "Hogenakkal trip found in database");
  if (hogenakkal) {
    const hasCoracleNote = hogenakkal.notes.some((n) =>
      n.noteText.includes("₹500 Coracle Ride charges are not included in the package price and must be paid separately.")
    );
    assert(hasCoracleNote, "Hogenakkal notes has ₹500 Coracle Ride charge clarification");

    const hasCoracleExclusion = hogenakkal.exclusions.some((e) =>
      e.text.toLowerCase().includes("coracle") && e.text.includes("500")
    );
    assert(hasCoracleExclusion, "Hogenakkal exclusions has Coracle Ride (₹500 payable directly on site / optional)");
    assert(hogenakkal.price === 1199, "Hogenakkal price is ₹1,199");
    assert(hogenakkal.originalPrice === 1699, "Hogenakkal original price is ₹1,699");
  }

  // 7. Check Sunrise Treks Weekday Note
  console.log("\n6. Checking Sunrise Treks (10 people weekday requirement)...");
  const sunriseSlugs = [
    "nandi-hills-trek",
    "skandagiri-sunrise-trek",
    "savandurga-sunrise-trek",
    "makalidurga-sunrise-trek",
    "kunti-betta",
  ];

  sunriseSlugs.forEach((slug) => {
    const trip = trips.find((t) => t.slug === slug);
    assert(!!trip, `Sunrise trek found: ${slug}`);
    if (trip) {
      const hasExactNote = trip.notes.some((n) =>
        n.noteText.includes("A minimum group of 10 people is required for weekday departures.")
      );
      assert(hasExactNote, `${slug}: notes contains exact "10 people" weekday requirement`);

      const hasOutdated12 = trip.notes.some((n) => n.noteText.includes("12 people"));
      assert(!hasOutdated12, `${slug}: notes does NOT contain outdated "12 people"`);

      const weekdayFieldOk = trip.weekdayRequirement?.includes("10 people");
      assert(!!weekdayFieldOk, `${slug}: trip.weekdayRequirement mentions "10 people"`);
    }
  });

  // 8. Check Primary Hero Images
  console.log("\n7. Checking Hero Images (Single primary hero image per package)...");
  trips.forEach((t) => {
    assert(t.images.length === 1, `${t.slug}: exactly 1 hero image stored in TripImage (found: ${t.images.length})`);
    if (t.images[0]) {
      assert(t.images[0].isHero === true, `${t.slug}: image isHero === true`);
      const imgPath = path.join(process.cwd(), "public", t.images[0].imageUrl.replace(/^\//, ""));
      assert(fs.existsSync(imgPath), `${t.slug}: local image file exists at public${t.images[0].imageUrl}`);
    }
  });

  // 9. Check Completeness of Child Relations
  console.log("\n8. Checking Completeness of Child Relations...");
  trips.forEach((t) => {
    assert(t.itineraryDays.length > 0, `${t.slug}: itineraryDays count > 0 (${t.itineraryDays.length})`);
    assert(t.pickupPoints.length > 0, `${t.slug}: pickupPoints count > 0 (${t.pickupPoints.length})`);
    assert(t.droppingPoints.length > 0, `${t.slug}: droppingPoints count > 0 (${t.droppingPoints.length})`);
    assert(t.inclusions.length > 0, `${t.slug}: inclusions count > 0 (${t.inclusions.length})`);
    assert(t.exclusions.length > 0, `${t.slug}: exclusions count > 0 (${t.exclusions.length})`);
    assert(t.thingsToCarry.length > 0, `${t.slug}: thingsToCarry count > 0 (${t.thingsToCarry.length})`);
    assert(t.features.length > 0, `${t.slug}: features count > 0 (${t.features.length})`);
    assert(t.highlights.length > 0, `${t.slug}: highlights count > 0 (${t.highlights.length})`);
    assert(t.notes.length > 0, `${t.slug}: notes count > 0 (${t.notes.length})`);
    assert(t.departures.length > 0, `${t.slug}: departures count > 0 (${t.departures.length})`);
  });

  // 10. Check Zero Reviews Policy
  console.log("\n9. Checking Zero Reviews Policy...");
  const reviewCount = await prisma.review.count();
  assert(reviewCount === 0, `reviews table is strictly 0 records (found: ${reviewCount})`);
  trips.forEach((t) => {
    assert(t.reviewCount === 0, `${t.slug}: reviewCount is 0 (found: ${t.reviewCount})`);
  });

  // 11. Check No Physical Office Address
  console.log("\n10. Checking No Physical Office Address Policy...");
  const addressSettings = await prisma.siteSetting.findMany({
    where: {
      OR: [
        { key: { contains: "address" } },
        { key: { contains: "office" } },
      ],
    },
  });
  assert(addressSettings.length === 0, `Zero physical office address records in site_settings (found: ${addressSettings.length})`);

  // 12. Check Zero Third-Party Branding
  console.log("\n11. Checking Zero Third-Party Branding Policy (escape2explore)...");
  let brandMentions = 0;
  trips.forEach((t) => {
    const textToCheck = [
      t.title,
      t.description,
      t.shortDescription || "",
      t.longDescription || "",
      ...t.highlights.map((h) => h.text),
      ...t.inclusions.map((i) => i.text),
      ...t.exclusions.map((e) => e.text),
      ...t.thingsToCarry.map((c) => c.text),
      ...t.features.map((f) => f.featureText),
      ...t.notes.map((n) => n.noteText),
    ].join(" ");

    if (/escape2explore/i.test(textToCheck)) {
      brandMentions++;
      console.error(`  [FAIL] Found "escape2explore" in ${t.slug}!`);
    }
  });
  assert(brandMentions === 0, `Zero occurrences of "escape2explore" across all 23 packages`);

  // Summary
  console.log("\n==================================================");
  console.log(`VALIDATION RESULT: ${passed} PASSED, ${failed} FAILED`);
  console.log("==================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

validate()
  .catch((e) => {
    console.error("Validation error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
