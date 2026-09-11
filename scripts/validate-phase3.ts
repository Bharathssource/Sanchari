import {
  getAllPackages,
  getPackageBySlug,
  getOneDayTrips,
  getSpiritualTrips,
  getAllOneDayTrips,
  getTwoDayTrips,
  getThreeDayTrips,
  getSunriseTrips,
  getUpcomingDepartures,
  getRelatedTrips,
  getTripsByDestination,
  getUpcomingWeekendDates,
} from "../lib/packages";
import { searchTrips } from "../lib/search";

async function runValidation() {
  console.log("=== PHASE 3 VALIDATION SUITE ===\n");
  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, msg: string) {
    if (condition) {
      console.log(`✓ PASS: ${msg}`);
      passed++;
    } else {
      console.error(`✗ FAIL: ${msg}`);
      failed++;
    }
  }

  // 1. Total Catalogue Count
  const all = await getAllPackages();
  assert(all.length === 23, `getAllPackages returns exactly 23 packages (got ${all.length})`);

  // 2. Category Breakdowns
  const oneDay = await getOneDayTrips();
  assert(oneDay.length === 5, `getOneDayTrips returns 5 packages (got ${oneDay.length})`);

  const spiritual = await getSpiritualTrips();
  assert(spiritual.length === 3, `getSpiritualTrips returns 3 packages (got ${spiritual.length})`);

  const allOneDay = await getAllOneDayTrips();
  assert(allOneDay.length === 8, `getAllOneDayTrips returns 8 packages (got ${allOneDay.length})`);

  const twoDay = await getTwoDayTrips();
  assert(twoDay.length === 8, `getTwoDayTrips returns 8 packages (got ${twoDay.length})`);

  const threeDay = await getThreeDayTrips();
  assert(threeDay.length === 2, `getThreeDayTrips returns 2 packages (got ${threeDay.length})`);

  const sunrise = await getSunriseTrips();
  assert(sunrise.length === 5, `getSunriseTrips returns 5 packages (got ${sunrise.length})`);

  // 3. Price Integrity (originalPrice === price + 500)
  const priceErrors = all.filter((t) => t.originalPrice !== t.price + 500);
  assert(
    priceErrors.length === 0,
    `All 23 packages maintain originalPrice === price + 500 (failed: ${priceErrors.map((t) => t.slug).join(", ")})`
  );

  // 4. Zero Reviews Policy
  const reviewErrors = all.filter((t) => t.reviewCount !== 0 || !t.hideReviews);
  assert(
    reviewErrors.length === 0,
    `All 23 packages enforce zero fake reviews policy (failed: ${reviewErrors.map((t) => t.slug).join(", ")})`
  );

  // 5. Hogenakkal Coracle Ride Additional Charge Notice
  const hogenakkal = await getPackageBySlug("hogenakkal-falls-coracle-ride");
  assert(
    hogenakkal !== null &&
      hogenakkal.additionalChargeNotice === "₹500 additional charge applies for the coracle ride.",
    `Hogenakkal has explicit ₹500 additional charge notice`
  );

  // 6. Five Sunrise Treks Weekday Note
  const sunriseSlugs = [
    "nandi-hills-trek",
    "skandagiri-sunrise-trek",
    "savandurga-sunrise-trek",
    "makalidurga-sunrise-trek",
    "kunti-betta",
  ];
  const expectedWeekdayNote = "NOTE: A minimum group of 10 people is required for weekday departures.";
  for (const slug of sunriseSlugs) {
    const pkg = await getPackageBySlug(slug);
    const hasNote =
      pkg?.weekdayRequirement === expectedWeekdayNote ||
      pkg?.notes?.some((n) => n.includes("minimum group of 10 people"));
    assert(
      Boolean(hasNote),
      `${slug} contains required weekday note: "${expectedWeekdayNote}"`
    );
  }

  // 7. Upcoming Departures
  const upcoming = await getUpcomingDepartures();
  assert(upcoming.length === 4, `getUpcomingDepartures returns exactly 4 packages (got ${upcoming.length})`);
  assert(
    upcoming.filter((t) => t.badge === "Friday Departure").length === 2 &&
      upcoming.filter((t) => t.badge === "Saturday Departure").length === 2,
    `Upcoming departures has 2 Friday and 2 Saturday badges`
  );

  // 8. Related Trips
  const related = await getRelatedTrips(all[0], 3);
  assert(
    related.length === 3 && !related.some((t) => t.id === all[0].id),
    `getRelatedTrips returns 3 distinct packages excluding current package`
  );

  // 9. Destination Query
  const coorgTrips = await getTripsByDestination("coorg");
  assert(coorgTrips.length > 0, `getTripsByDestination('coorg') returns at least 1 trip (got ${coorgTrips.length})`);

  // 10. Upcoming Weekend Dates
  const weekendDates = await getUpcomingWeekendDates();
  assert(weekendDates.length >= 4, `getUpcomingWeekendDates returns >= 4 date slots (got ${weekendDates.length})`);

  // 11. Search Functionality
  const searchSunrise = searchTrips("sunrise", all);
  assert(
    searchSunrise.length >= 5,
    `searchTrips('sunrise') returns all sunrise treks (got ${searchSunrise.length})`
  );

  const searchTemple = searchTrips("temple", all);
  assert(
    searchTemple.length >= 3,
    `searchTrips('temple') returns spiritual trips (got ${searchTemple.length})`
  );

  console.log(`\n========================================`);
  console.log(`TOTAL CHECKS: ${passed + failed}`);
  console.log(`PASSED: ${passed}`);
  console.log(`FAILED: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runValidation().catch((err) => {
  console.error("Validation error:", err);
  process.exit(1);
});
