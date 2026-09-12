import { test, expect } from "@playwright/test";
import {
  allTrips,
  oneDayTrips,
  spiritualTrips,
  twoDayTrips,
  sunriseTrips,
  threeDayTrips,
} from "../data/trips";

const EXPECTED_23_PACKAGES = [
  // ONE DAY TRIPS
  { id: "adiyogi-nandhi-hills", slug: "adiyogi-nandhi-hills-one-day-trip", title: "Adiyogi & Nandhi hills One Day Trip", category: "one-day", price: 1199, originalPrice: 1699 },
  { id: "hogenakkal-falls-coracle-ride", slug: "hogenakkal-falls-coracle-ride", title: "Hogenakkal Falls Trip With Coracle Ride", category: "one-day", price: 1199, originalPrice: 1699 },
  { id: "shivanasamudra-one-day", slug: "shivanasamudra-one-day-trip", title: "Shivanasamudra One Day Trip", category: "one-day", price: 1199, originalPrice: 1699 },
  { id: "mysore-one-day", slug: "mysore-one-day-trip", title: "Mysore One Day Trip", category: "one-day", price: 1299, originalPrice: 1799 },
  { id: "mekedatu-one-day", slug: "mekedatu-one-day-trip", title: "Mekedatu One Day Trip", category: "one-day", price: 1199, originalPrice: 1699 },

  // SPIRITUAL ONE DAY
  { id: "kotilingeshwara-temple", slug: "kotilingeshwara-temple-one-day-trip", title: "Kotilingeshwara Temple One Day Trip", category: "one-day", subCategory: "spiritual", price: 1199, originalPrice: 1699 },
  { id: "adiyogi-lepakshi-temple", slug: "adiyogi-lepakshi-temple-one-day", title: "Adiyogi and Lepakshi Temple One Day", category: "one-day", subCategory: "spiritual", price: 1399, originalPrice: 1899 },
  { id: "melukote-mysore-one-day", slug: "melukote-mysore-one-day", title: "Melukote and Mysore One Day", category: "one-day", subCategory: "spiritual", price: 1299, originalPrice: 1799 },

  // TWO DAY / ONE NIGHT
  { id: "netravati-trek", slug: "netravati-trek", title: "Netravati Trek", category: "two-day", price: 3999, originalPrice: 4499 },
  { id: "coorg", slug: "coorg", title: "Coorg", category: "two-day", price: 3999, originalPrice: 4499 },
  { id: "chikmagalur-tour-package", slug: "chikmagalur-tour-package", title: "Chikmagalur Tour Package", category: "two-day", price: 3999, originalPrice: 4499 },
  { id: "gokarna-beach-trek-camping", slug: "gokarna-beach-trek-camping", title: "Gokarna Beach Trek with Camping", category: "two-day", price: 4199, originalPrice: 4699 },
  { id: "hampi-tour-package", slug: "hampi-tour-package", title: "Hampi Tour Package", category: "two-day", price: 3999, originalPrice: 4499 },
  { id: "dandeli-trip-package", slug: "dandeli-trip-package", title: "Dandeli Trip Package", category: "two-day", price: 4199, originalPrice: 4699 },
  { id: "dudhsagar-waterfall", slug: "dudhsagar-waterfall", title: "Dudhsagar Waterfall", category: "two-day", price: 4999, originalPrice: 5499 },
  { id: "munnar-kolukkumalai-treak", slug: "munnar-kolukkumalai-treak", title: "Munnar & Kolukkumalai Treak", category: "two-day", price: 4999, originalPrice: 5499 },

  // SUNRISE TREKS
  { id: "nandi-hills-trek", slug: "nandi-hills-trek", title: "Nandi Hills Trek", category: "sunrise", price: 1299, originalPrice: 1799 },
  { id: "skandagiri-sunrise-trek", slug: "skandagiri-sunrise-trek", title: "Skandagiri Sunrise Trek", category: "sunrise", price: 1199, originalPrice: 1699 },
  { id: "savandurga-sunrise-trek", slug: "savandurga-sunrise-trek", title: "Savandurga Sunrise Trek", category: "sunrise", price: 1199, originalPrice: 1699 },
  { id: "makalidurga-sunrise-trek", slug: "makalidurga-sunrise-trek", title: "Makalidurga Sunrise Trek", category: "sunrise", price: 1199, originalPrice: 1699 },
  { id: "kunti-betta", slug: "kunti-betta", title: "Kunti Betta", category: "sunrise", price: 1199, originalPrice: 1699 },

  // THREE DAY / TWO NIGHTS
  { id: "gokarna-dandeli-3day", slug: "gokarna-and-dandeli", title: "Gokarna and Dandeli", category: "three-day", price: 5999, originalPrice: 6499 },
  { id: "dandeli-dudhsagar-3day", slug: "dandeli-and-dudhsagar", title: "Dandeli and Dudhsagar", category: "three-day", price: 5999, originalPrice: 6499 },
];

const OBSOLETE_NAMES = [
  "Netravati Peak Trek",
  "Kudremukha",
  "Gokarna & Murudeshwar",
  "Dandeli Adventure Trip",
  "Coorg Weekend Getaway",
  "Chikmagalur Coffee Trail",
  "Hampi Heritage Exploration",
  "Wayanad Rainforest Tour",
  "Ooty & Coonoor Escape",
  "Dudhsagar Waterfall Trek",
  "Kodaikanal Mist Tour",
  "Pondicherry French Colony Tour",
  "Gokarna - Dandeli Combo Tour",
  "Munnar & Kolukkumalai Sunrise Trek",
  "Hampi & Badami Heritage Circuit",
  "Wayanad & Coorg Double Gateway",
  "Uttari Betta",
];

test.describe("SANCHARI Authoritative 23 Packages & Catalogue Integrity", () => {
  test("1. Verify exactly 23 active packages exist in static catalogue", () => {
    expect(allTrips.length).toBe(23);
    expect(oneDayTrips.length).toBe(5);
    expect(spiritualTrips.length).toBe(3);
    expect(twoDayTrips.length).toBe(8);
    expect(sunriseTrips.length).toBe(5);
    expect(threeDayTrips.length).toBe(2);
  });

  test("2. Verify exact sequence, title, and pricing for all 23 packages", () => {
    for (let i = 0; i < EXPECTED_23_PACKAGES.length; i++) {
      const expected = EXPECTED_23_PACKAGES[i];
      const actual = allTrips[i];

      expect(actual.id, `Index ${i} ID mismatch`).toBe(expected.id);
      expect(actual.title, `Index ${i} Title mismatch`).toBe(expected.title);
      expect(actual.price, `Index ${i} Price mismatch`).toBe(expected.price);
      expect(actual.originalPrice, `Index ${i} Struck Price mismatch`).toBe(expected.originalPrice);
      expect((actual.originalPrice ?? 0) - actual.price, `Index ${i} Struck - Selling must equal 500`).toBe(500);
      expect(actual.category, `Index ${i} Category mismatch`).toBe(expected.category);
    }
  });

  test("3. Hogenakkal Special Rule verification", async ({ page }) => {
    const hogenakkal = allTrips.find((t) => t.id === "hogenakkal-falls-coracle-ride");
    expect(hogenakkal).toBeDefined();
    expect(hogenakkal!.price).toBe(1199);
    expect(hogenakkal!.originalPrice).toBe(1699);
    expect(hogenakkal!.additionalChargeNotice).toContain("₹500 additional charge applies for the coracle ride.");

    await page.goto("http://localhost:3000/one-day-trips/hogenakkal-falls-coracle-ride");
    const content = await page.evaluate(() => document.body.innerText);
    expect(content).toContain("₹1,199");
    expect(content).toContain("₹1,699");
    expect(content).toContain("₹500 additional charge applies for the coracle ride");
  });

  test("4. Sunrise Treks Weekday Note on ONLY the 5 approved sunrise treks", async ({ page }) => {
    const SUNRISE_IDS = ["nandi-hills-trek", "skandagiri-sunrise-trek", "savandurga-sunrise-trek", "makalidurga-sunrise-trek", "kunti-betta"];
    const REQUIRED_NOTE = "NOTE: A minimum group of 10 people is required for weekday departures.";

    for (const trip of allTrips) {
      const isSunrise = SUNRISE_IDS.includes(trip.id);
      const hasNote = Boolean(trip.notes?.some((n) => n.includes("minimum group of 10 people is required for weekday departures")));

      if (isSunrise) {
        expect(hasNote, `Sunrise trip ${trip.title} MUST have weekday 10 people note`).toBe(true);
      } else {
        expect(hasNote, `Non-sunrise trip ${trip.title} must NOT have weekday 10 people note`).toBe(false);
      }
    }

    // Verify Kunti Betta on the website
    await page.goto("http://localhost:3000/sunrise-treks/kunti-betta");
    const pageText = await page.evaluate(() => document.body.innerText);
    expect(pageText).toContain(REQUIRED_NOTE);
  });

  test("5. Absence of obsolete package names in entire active catalogue", () => {
    for (const trip of allTrips) {
      for (const obsolete of OBSOLETE_NAMES) {
        expect(trip.title).not.toBe(obsolete);
      }
    }
  });

  test("6. API endpoint /api/v1/trips returns authoritative 23 packages", async ({ request }) => {
    const response = await request.get("http://localhost:3000/api/v1/trips?limit=50");
    expect(response.status()).toBe(200);
    const data = await response.json();
    expect(data.pagination.totalCount).toBe(23);
    const tripsList = Array.isArray(data) ? data : data.trips;
    expect(tripsList).toBeDefined();
    expect(tripsList.length).toBe(23);

    for (let i = 0; i < EXPECTED_23_PACKAGES.length; i++) {
      expect(tripsList[i].title).toBe(EXPECTED_23_PACKAGES[i].title);
      expect(tripsList[i].price).toBe(EXPECTED_23_PACKAGES[i].price);
      expect(tripsList[i].originalPrice).toBe(EXPECTED_23_PACKAGES[i].originalPrice);
    }
  });

  test("7. Public Prohibitions Check: zero Difficulty, zero reviews/stars, zero fake stats on public pages", async ({ page }) => {
    const routes = ["/", "/one-day-trips", "/two-day-trips", "/three-day-trips", "/sunrise-treks"];
    for (const r of routes) {
      await page.goto(`http://localhost:3000${r}`);
      const bodyText = await page.evaluate(() => document.body.innerText);

      expect(bodyText).not.toContain("Difficulty: Moderate");
      expect(bodyText).not.toContain("Difficulty: Easy");
      expect(bodyText).not.toContain("Difficulty: Challenging");
      expect(bodyText).not.toContain("Why Sanchari");
      expect(bodyText).not.toContain("Popular Destinations");
      expect(bodyText).not.toContain("Adventure Statistics");
      expect(bodyText).not.toContain("500+ Happy Travelers");
    }
  });
});
