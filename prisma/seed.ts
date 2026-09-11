import { PrismaClient, Difficulty, DepartureStatus } from "@prisma/client";
import { allTrips } from "../data/trips";
import { destinationsData } from "../data/destinations";
import { siteConfig } from "../data/site-config";

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/sanchari?schema=public";
}
if (!process.env.DIRECT_URL) {
  process.env.DIRECT_URL = process.env.DATABASE_URL;
}

const prisma = new PrismaClient();

// The Authoritative 23 Packages in exact order, with exact selling price and struck price (selling + 500)
const AUTHORITATIVE_CATALOGUE = [
  { slug: "adiyogi-nandhi-hills-one-day-trip", title: "Adiyogi & Nandhi hills One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 1 },
  { slug: "hogenakkal-falls-coracle-ride", title: "Hogenakkal Falls Trip With Coracle Ride", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 2 },
  { slug: "shivanasamudra-one-day-trip", title: "Shivanasamudra One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 3 },
  { slug: "mysore-one-day-trip", title: "Mysore One Day Trip", price: 1299, originalPrice: 1799, categoryId: "one-day", sortOrder: 4 },
  { slug: "mekedatu-one-day-trip", title: "Mekedatu One Day Trip", price: 1199, originalPrice: 1699, categoryId: "one-day", sortOrder: 5 },
  { slug: "kotilingeshwara-temple-one-day-trip", title: "Kotilingeshwara Temple One Day Trip", price: 1199, originalPrice: 1699, categoryId: "spiritual-one-day", sortOrder: 6, isSpiritual: true },
  { slug: "adiyogi-lepakshi-temple-one-day", title: "Adiyogi and Lepakshi Temple One Day", price: 1399, originalPrice: 1899, categoryId: "spiritual-one-day", sortOrder: 7, isSpiritual: true },
  { slug: "melukote-mysore-one-day", title: "Melukote and Mysore One Day", price: 1299, originalPrice: 1799, categoryId: "spiritual-one-day", sortOrder: 8, isSpiritual: true },
  { slug: "netravati-trek", title: "Netravati Trek", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 9 },
  { slug: "coorg", title: "Coorg", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 10 },
  { slug: "chikmagalur-tour-package", title: "Chikmagalur Tour Package", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 11 },
  { slug: "gokarna-beach-trek-camping", title: "Gokarna Beach Trek with Camping", price: 4199, originalPrice: 4699, categoryId: "two-day", sortOrder: 12 },
  { slug: "hampi-tour-package", title: "Hampi Tour Package", price: 3999, originalPrice: 4499, categoryId: "two-day", sortOrder: 13 },
  { slug: "dandeli-trip-package", title: "Dandeli Trip Package", price: 4199, originalPrice: 4699, categoryId: "two-day", sortOrder: 14 },
  { slug: "dudhsagar-waterfall", title: "Dudhsagar Waterfall", price: 4999, originalPrice: 5499, categoryId: "two-day", sortOrder: 15 },
  { slug: "munnar-kolukkumalai-treak", title: "Munnar & Kolukkumalai Treak", price: 4999, originalPrice: 5499, categoryId: "two-day", sortOrder: 16 },
  { slug: "nandi-hills-trek", title: "Nandi Hills Trek", price: 1299, originalPrice: 1799, categoryId: "sunrise", sortOrder: 17, isSunrise: true },
  { slug: "skandagiri-sunrise-trek", title: "Skandagiri Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 18, isSunrise: true },
  { slug: "savandurga-sunrise-trek", title: "Savandurga Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 19, isSunrise: true },
  { slug: "makalidurga-sunrise-trek", title: "Makalidurga Sunrise Trek", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 20, isSunrise: true },
  { slug: "kunti-betta", title: "Kunti Betta", price: 1199, originalPrice: 1699, categoryId: "sunrise", sortOrder: 21, isSunrise: true },
  { slug: "gokarna-and-dandeli", title: "Gokarna and Dandeli", price: 5999, originalPrice: 6499, categoryId: "three-day", sortOrder: 22 },
  { slug: "dandeli-and-dudhsagar", title: "Dandeli and Dudhsagar", price: 5999, originalPrice: 6499, categoryId: "three-day", sortOrder: 23 },
];

// Deduplication helper to prevent document repetitions
function deduplicateStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of arr) {
    const trimmed = item.trim();
    const normalized = trimmed.toLowerCase();
    if (trimmed && !seen.has(normalized)) {
      seen.add(normalized);
      result.push(trimmed);
    }
  }
  return result;
}

// Generate next 4 weekend departure dates (Friday or Saturday)
function getUpcomingWeekendDepartures() {
  const departures: { startDate: Date; endDate: Date }[] = [];
  const now = new Date();
  const current = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Find next Friday (day 5)
  while (current.getDay() !== 5) {
    current.setDate(current.getDate() + 1);
  }

  for (let i = 0; i < 4; i++) {
    const start = new Date(current);
    start.setHours(20, 0, 0, 0); // Friday night
    const end = new Date(current);
    end.setDate(end.getDate() + 2); // Sunday
    end.setHours(22, 0, 0, 0);
    departures.push({ startDate: start, endDate: end });
    current.setDate(current.getDate() + 7); // Next week
  }
  return departures;
}

async function main() {
  console.log("==================================================");
  console.log("SANCHARI — PHASE 2 DATABASE SEEDING");
  console.log("==================================================");

  // 1. Seed Categories
  console.log("\n1. Seeding Categories...");
  const categories = [
    {
      id: "one-day",
      title: "One Day Trips",
      slug: "one-day",
      description: "Escape the city for a refreshing single-day getaway with round-trip transport, breakfast, and guided sightseeing.",
      heroImage: "/images/hero/hero-expedition-8k.jpg",
    },
    {
      id: "spiritual-one-day",
      title: "Spiritual One Day Trips",
      slug: "spiritual-one-day",
      description: "Divine spiritual and heritage day trails from Bangalore visiting ancient temples, sacred shrines, and monolithic marvels.",
      heroImage: "/images/trips/spiritual-kotilingeshwara.jpeg",
    },
    {
      id: "two-day",
      title: "Two Day Trips",
      slug: "two-day",
      description: "Weekend escapes to the Western Ghats, coastal beaches, and hill stations with comfortable stays, meals, and adventures.",
      heroImage: "/images/trips/two-day-gokarna.jpeg",
    },
    {
      id: "sunrise",
      title: "Sunrise Treks",
      slug: "sunrise",
      description: "Dawn trails and summit climbs around Bangalore to witness breathtaking sunrises above misty cloud beds.",
      heroImage: "/images/trips/sunrise-skandagiri.jpeg",
    },
    {
      id: "three-day",
      title: "Three Day Trips",
      slug: "three-day",
      description: "Extended long-weekend adventures covering multiple destinations, pristine beaches, and roaring waterfalls.",
      heroImage: "/images/trips/three-day-gokarna-dandeli.jpeg",
    },
  ];

  for (const cat of categories) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: cat,
      create: cat,
    });
  }
  console.log(`✓ Seeded ${categories.length} categories.`);

  // 2. Seed Destinations
  console.log("\n2. Seeding Destinations...");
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
  console.log(`✓ Seeded ${destinationsData.length} destinations.`);

  // 3. Seed Site Settings (Public runtime configs, zero secrets)
  console.log("\n3. Seeding Site Settings...");
  const siteSettings = [
    { key: "whatsapp_number", value: siteConfig.contact.whatsapp.number, description: "Primary WhatsApp contact number", category: "contact" },
    { key: "whatsapp_url", value: siteConfig.contact.whatsapp.url, description: "Direct click-to-WhatsApp link", category: "contact" },
    { key: "support_email", value: siteConfig.contact.email.general, description: "Support & booking email address", category: "contact" },
    { key: "phone_display", value: siteConfig.contact.phone.display, description: "Customer care display phone number", category: "contact" },
    { key: "operating_hours", value: siteConfig.contact.hours, description: "Customer care operational timings", category: "contact" },
    { key: "instagram_url", value: siteConfig.socialLinks.find(s => s.name === "Instagram")?.url || "https://www.instagram.com/sancharix.in?stkn=dHJuZWlydHJnZDhm", description: "Official Instagram profile", category: "social" },
    { key: "site_name", value: siteConfig.brand.name, description: "Brand name", category: "general" },
    { key: "brand_tagline", value: siteConfig.brand.tagline, description: "Brand tagline", category: "general" },
    { key: "hero_video_desktop", value: "/videos/homepage-video.mp4", description: "Desktop hero video asset path", category: "media" },
    { key: "hero_video_mobile", value: "/videos/homepage-video-mobile.mp4", description: "Mobile hero video asset path", category: "media" },
    { key: "hero_banner_image", value: "/images/hero/banner.jpeg", description: "Hero background banner image", category: "media" },
  ];

  // Strictly ensure no physical office address exists in database
  await prisma.siteSetting.deleteMany({
    where: {
      OR: [
        { key: { contains: "address" } },
        { key: { contains: "office" } },
      ],
    },
  });

  for (const s of siteSettings) {
    await prisma.siteSetting.upsert({
      where: { key: s.key },
      update: s,
      create: s,
    });
  }
  console.log(`✓ Seeded ${siteSettings.length} site settings (verified zero physical office address).`);

  // Strictly ensure zero fake reviews policy
  await prisma.review.deleteMany({});
  console.log("✓ Verified 0 reviews in reviews table.");

  // Strictly remove any extraneous packages not in the authoritative 23 catalogue
  await prisma.trip.deleteMany({
    where: {
      slug: {
        notIn: AUTHORITATIVE_CATALOGUE.map((c) => c.slug),
      },
    },
  });

  // Helper to sanitize any third-party branding mentions
  function sanitize(str: string): string {
    return str.replace(/escape2explore/gi, "Sanchari");
  }

  // 4. Seed the 23 Authoritative Packages
  console.log("\n4. Seeding 23 Authoritative Packages...");
  const upcomingWeekends = getUpcomingWeekendDepartures();

  for (let i = 0; i < AUTHORITATIVE_CATALOGUE.length; i++) {
    const meta = AUTHORITATIVE_CATALOGUE[i];
    const sourceTrip = allTrips.find((t) => t.slug === meta.slug);

    if (!sourceTrip) {
      throw new Error(`CRITICAL: Source trip with slug "${meta.slug}" not found in data/trips.ts!`);
    }

    // Match destination if available
    let matchedDestinationId: string | null = null;
    for (const [slug, id] of destinationMap.entries()) {
      if (meta.slug.includes(slug) || (sourceTrip.location && sourceTrip.location.toLowerCase().includes(slug))) {
        matchedDestinationId = id;
        break;
      }
    }

    // Field enrichment for packages with sparse Word doc data
    let badge = sourceTrip.badge || "";
    const highlights = deduplicateStrings(sourceTrip.highlights || []).map(sanitize);
    let inclusions = deduplicateStrings(sourceTrip.inclusions || []).map(sanitize);
    let exclusions = deduplicateStrings(sourceTrip.exclusions || []).map(sanitize);
    let thingsToCarry = deduplicateStrings(sourceTrip.thingsToCarry || []).map(sanitize);
    let featuresList = deduplicateStrings(sourceTrip.featuresList || []).map(sanitize);
    let notes = deduplicateStrings(sourceTrip.notes || []).map(sanitize);

    // Specific enrichments
    if (meta.slug === "adiyogi-nandhi-hills-one-day-trip") {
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
    } else if (meta.slug === "hogenakkal-falls-coracle-ride") {
      const coracleNote = "₹500 Coracle Ride charges are not included in the package price and must be paid separately.";
      if (!notes.includes(coracleNote)) {
        notes.unshift(coracleNote);
      }
      const coracleExclusion = "Coracle Ride (₹500 additional per person, optional / payable at site)";
      if (!exclusions.some((e) => e.toLowerCase().includes("coracle"))) {
        exclusions.unshift(coracleExclusion);
      }
      if (!notes.some((n) => n.includes("weekdays"))) {
        notes.push("On weekdays, a minimum of 6 people is required.");
      }
    } else if (meta.slug === "skandagiri-sunrise-trek") {
      badge = badge || "1 Day in Chikkaballapura";
      if (exclusions.length === 0) exclusions = ["Personal expenses (snacks, water, etc.)", "Insurance", "Anything not mentioned in inclusions"];
      if (featuresList.length === 0) featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    } else if (meta.slug === "savandurga-sunrise-trek") {
      badge = badge || "1 Day in Ramanagara";
      if (inclusions.length === 0) inclusions = ["Transportation", "Breakfast", "Permission Charges", "Guided Trek", "Savandurga Monolith Trek"];
      if (exclusions.length === 0) exclusions = ["Lunch", "Personal expenses (snacks, water, etc.)", "Insurance", "Anything not mentioned under inclusions"];
      if (featuresList.length === 0) featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    } else if (meta.slug === "makalidurga-sunrise-trek") {
      badge = badge || "1 Day in Doddaballapura";
      if (exclusions.length === 0) exclusions = ["Personal expenses (snacks, water, etc.)", "Insurance", "Anything not mentioned in inclusions"];
      if (featuresList.length === 0) featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Sunrise"];
    } else if (meta.slug === "kunti-betta") {
      badge = badge || "1 Day in Pandavapura";
      if (exclusions.length === 0) exclusions = ["Personal expenses (snacks, water, etc.)", "Insurance", "Anything not mentioned in inclusions"];
      if (featuresList.length === 0) featuresList = ["Meal", "Transport", "Permit", "Trekking", "Guide", "Water Activities", "Sunrise"];
    } else if (meta.slug === "dandeli-and-dudhsagar") {
      badge = badge || "Wild Waterfall & Rapids";
      if (exclusions.length <= 1) exclusions = ["Lunch on travel days", "Personal expenses", "Any kind of insurance", "Anything not mentioned in inclusions"];
      if (featuresList.length === 0) featuresList = ["Meal", "Transport", "Campfire", "Water Sports", "Waterfall Safari", "Forest Guide"];
    }

    // Exact Sunrise Treks weekday requirement
    if (meta.categoryId === "sunrise" || meta.isSunrise) {
      const exactSunriseWeekdayNote = "NOTE: A minimum group of 10 people is required for weekday departures.";
      // Clean out any outdated "12 people" reference
      notes = notes.filter((n) => !n.includes("12 people"));
      if (!notes.some((n) => n.includes("10 people"))) {
        notes.push(exactSunriseWeekdayNote);
      }
    }

    // Default note for Two Day trips if empty
    if (meta.categoryId === "two-day" && notes.length === 0) {
      notes.push("Please carry a valid government ID proof.");
      notes.push("Departures are scheduled on Friday night from Bangalore.");
    }

    // Default short description from first sentence
    const fullDesc = sanitize(sourceTrip.longDescription || sourceTrip.description);
    const shortDesc = sanitize(sourceTrip.description ? sourceTrip.description.split(". ")[0] + "." : fullDesc.slice(0, 150));

    let weekdayReq = sourceTrip.weekdayRequirement ? sanitize(sourceTrip.weekdayRequirement) : "";
    if (meta.categoryId === "sunrise" || meta.isSunrise) {
      weekdayReq = "NOTE: A minimum group of 10 people is required for weekday departures.";
    } else if (meta.slug === "adiyogi-nandhi-hills-one-day-trip" && !weekdayReq) {
      weekdayReq = "On weekdays, a minimum of 6 people is required.";
    }

    // Upsert Trip
    const trip = await prisma.trip.upsert({
      where: { slug: meta.slug },
      update: {
        title: meta.title,
        destinationId: matchedDestinationId,
        categoryId: meta.categoryId,
        duration: sourceTrip.duration,
        basePrice: meta.price,
        price: meta.price,
        originalPrice: meta.originalPrice,
        discountPercentage: Math.round((500 / meta.originalPrice) * 100),
        rating: 5.0,
        reviewCount: 0,
        description: fullDesc,
        shortDescription: shortDesc,
        longDescription: fullDesc,
        badge,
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
        weekdayRequirement: weekdayReq,
        adventureType: sourceTrip.adventureType || "Trek & Adventure",
        difficulty: Difficulty.MODERATE,
        mealsIncluded: sourceTrip.mealsIncluded ?? true,
        transportIncluded: sourceTrip.transportIncluded ?? true,
        guideIncluded: sourceTrip.guideIncluded ?? true,
        isSpiritual: Boolean(meta.isSpiritual || sourceTrip.isSpiritual),
        isSunrise: Boolean(meta.isSunrise || sourceTrip.isSunrise),
        isFeatured: true,
        isActive: true,
        isPublished: true,
        sortOrder: meta.sortOrder,
      },
      create: {
        slug: meta.slug,
        title: meta.title,
        destinationId: matchedDestinationId,
        categoryId: meta.categoryId,
        duration: sourceTrip.duration,
        basePrice: meta.price,
        price: meta.price,
        originalPrice: meta.originalPrice,
        discountPercentage: Math.round((500 / meta.originalPrice) * 100),
        rating: 5.0,
        reviewCount: 0,
        description: fullDesc,
        shortDescription: shortDesc,
        longDescription: fullDesc,
        badge,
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
        weekdayRequirement: weekdayReq,
        adventureType: sourceTrip.adventureType || "Trek & Adventure",
        difficulty: Difficulty.MODERATE,
        mealsIncluded: sourceTrip.mealsIncluded ?? true,
        transportIncluded: sourceTrip.transportIncluded ?? true,
        guideIncluded: sourceTrip.guideIncluded ?? true,
        isSpiritual: Boolean(meta.isSpiritual || sourceTrip.isSpiritual),
        isSunrise: Boolean(meta.isSunrise || sourceTrip.isSunrise),
        isFeatured: true,
        isActive: true,
        isPublished: true,
        sortOrder: meta.sortOrder,
      },
    });

    // Idempotent child relations replacement
    // A. Hero Image
    await prisma.tripImage.deleteMany({ where: { tripId: trip.id } });
    await prisma.tripImage.create({
      data: {
        tripId: trip.id,
        imageUrl: sourceTrip.image,
        altText: meta.title,
        isHero: true,
        sortOrder: 0,
      },
    });

    // B. Highlights
    await prisma.tripHighlight.deleteMany({ where: { tripId: trip.id } });
    if (highlights.length > 0) {
      await prisma.tripHighlight.createMany({
        data: highlights.map((h, idx) => ({ tripId: trip.id, text: h, sortOrder: idx + 1 })),
      });
    }

    // C. Inclusions
    await prisma.tripInclusion.deleteMany({ where: { tripId: trip.id } });
    if (inclusions.length > 0) {
      await prisma.tripInclusion.createMany({
        data: inclusions.map((inc, idx) => ({ tripId: trip.id, text: inc, sortOrder: idx + 1 })),
      });
    }

    // D. Exclusions
    await prisma.tripExclusion.deleteMany({ where: { tripId: trip.id } });
    if (exclusions.length > 0) {
      await prisma.tripExclusion.createMany({
        data: exclusions.map((exc, idx) => ({ tripId: trip.id, text: exc, sortOrder: idx + 1 })),
      });
    }

    // E. Things to Carry
    await prisma.tripCarryItem.deleteMany({ where: { tripId: trip.id } });
    if (thingsToCarry.length > 0) {
      await prisma.tripCarryItem.createMany({
        data: thingsToCarry.map((item, idx) => ({ tripId: trip.id, text: item, sortOrder: idx + 1 })),
      });
    }

    // F. Features
    await prisma.tripFeature.deleteMany({ where: { tripId: trip.id } });
    if (featuresList.length > 0) {
      await prisma.tripFeature.createMany({
        data: featuresList.map((f, idx) => ({ tripId: trip.id, featureText: f, sortOrder: idx + 1 })),
      });
    }

    // G. Dropping Points
    await prisma.tripDroppingPoint.deleteMany({ where: { tripId: trip.id } });
    const dropPoints = sourceTrip.droppingPoints && sourceTrip.droppingPoints.length > 0
      ? deduplicateStrings(sourceTrip.droppingPoints)
      : ["Same as pick-up point", "Bangalore"];
    await prisma.tripDroppingPoint.createMany({
      data: dropPoints.map((d, idx) => ({ tripId: trip.id, locationName: d, sortOrder: idx + 1 })),
    });

    // H. Pickup Points
    await prisma.pickupPoint.deleteMany({ where: { tripId: trip.id } });
    const pickups: Array<{ location: string; time: string; mapUrl?: string }> = sourceTrip.pickupLocationsList
      ? sourceTrip.pickupLocationsList
      : (sourceTrip.pickup || []).map((p) => ({ location: p, time: "06:00 AM" }));
    if (pickups.length > 0) {
      await prisma.pickupPoint.createMany({
        data: pickups.map((p, idx) => ({
          tripId: trip.id,
          locationName: p.location,
          pickupTime: p.time || "06:00 AM",
          googleMapsUrl: p.mapUrl || null,
          sortOrder: idx + 1,
        })),
      });
    }

    // I. Itinerary Days / Steps
    await prisma.itineraryDay.deleteMany({ where: { tripId: trip.id } });
    const itinerary = sourceTrip.itinerary || [];
    if (itinerary.length > 0) {
      await prisma.itineraryDay.createMany({
        data: itinerary.map((item, idx) => ({
          tripId: trip.id,
          dayNumber: idx + 1,
          time: item.time || "",
          title: item.title,
          description: item.description,
        })),
      });
    }

    // J. Notes
    await prisma.tripNote.deleteMany({ where: { tripId: trip.id } });
    if (notes.length > 0) {
      await prisma.tripNote.createMany({
        data: notes.map((n, idx) => ({ tripId: trip.id, noteText: n, sortOrder: idx + 1 })),
      });
    }

    // K. Departures (Upcoming Weekends)
    await prisma.tripDeparture.deleteMany({ where: { tripId: trip.id } });
    await prisma.tripDeparture.createMany({
      data: upcomingWeekends.map((w) => ({
        tripId: trip.id,
        startDate: w.startDate,
        endDate: w.endDate,
        totalSeats: 20,
        availableSeats: 18,
        status: DepartureStatus.SCHEDULED,
      })),
    });

    console.log(`✓ [${(i + 1).toString().padStart(2)}/23] ${meta.title} (₹${meta.price} / ₹${meta.originalPrice}) seeded.`);
  }

  console.log("\n==================================================");
  console.log("SEED COMPLETED SUCCESSFULLY");
  console.log("==================================================");
}

main()
  .catch((e) => {
    console.error("Seed execution failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
