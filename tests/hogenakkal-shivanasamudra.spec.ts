import { test, expect } from "@playwright/test";

test.describe("Hogenakkal and Shivanasamudra One Day Trips Verification", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies Hogenakkal Falls Trip With Coracle Ride", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/hogenakkal-falls-coracle-ride", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Name
    const title = page.locator("h1");
    await expect(title).toContainText("Hogenakkal Falls Trip With Coracle Ride");

    // 2. Pricing verification
    // Current selling price: ₹1,199, Original/struck price: ₹1,699
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");
    await expect(bookingCard).toContainText("29% OFF");

    // 3. Location, Duration, Min Age, Tax
    await expect(page.locator("text=Pennagaram, Dharmapuri").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 4. NO Reviews / Ratings
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=428 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.6 out of 5.0")).toHaveCount(0);

    // 5. 9 Features
    const featuresList = [
      "Meal", "Transport", "Permit", "Guide", "Swimming", "Coracle Ride", "Waterfall Visit", "Life Jacket", "Temple Visit"
    ];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 6. Highlights (8 client items)
    await expect(page.locator("text=convenient option for a quick outdoor escape").first()).toBeVisible();
    await expect(page.locator("text=famous for its impressive cascades and is often compared to Niagara Falls").first()).toBeVisible();
    await expect(page.locator("text=formed by the River Kaveri as it descends through rocky terrain").first()).toBeVisible();
    await expect(page.locator("text=mineral-rich river waters and therapeutic baths").first()).toBeVisible();
    await expect(page.locator("text=rocky hills covered with lush greenery").first()).toBeVisible();

    const readMoreHogenakkal = page.locator("button:has-text('Read More')");
    if (await readMoreHogenakkal.count() > 0) {
      await readMoreHogenakkal.first().click();
    }
    await expect(page.locator("text=Coracle boat rides take visitors close to the base of the falls").first()).toBeVisible();

    // 7. Route Details (Overview: 130 km, 06:00 AM, 08:00 PM, 2,300 ft)
    await expect(page.locator("text=Hogenakkal Falls, Tamil Nadu").first()).toBeVisible();
    await expect(page.locator("text=130 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:00 PM").first()).toBeVisible();
    await expect(page.locator("text=2,300 ft").first()).toBeVisible();
    await expect(page.locator("text=Hogenakkal Falls Height").first()).toBeVisible();

    // 8. Tour Plan (Itinerary preserves 140 km and 09:00 PM)
    await expect(page.locator("text=Depart from Bangalore for a scenic approximately 140 km drive").first()).toBeVisible();
    await expect(page.locator("text=09:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Arrive back in Bangalore.").first()).toBeVisible();

    // 9. Inclusions (12 items)
    await expect(page.locator("text=Shree Parshwa Susheel Dham Jain Temple & Pink Marble Temple visit (if time permits)").first()).toBeVisible();
    await expect(page.locator("text=Pugaikkal Kaveri Fishing Aquarium Visit").first()).toBeVisible();
    await expect(page.locator("text=Crocodile Park Visit").first()).toBeVisible();

    // 10. Exclusions (5 items)
    await expect(page.locator("text=Lunch").first()).toBeVisible();
    await expect(page.locator("text=Insurance").first()).toBeVisible();

    // 11. Pickups & Dropping
    await expect(page.locator("text=Marathahalli (Near Kalamandir)").first()).toBeVisible();
    await expect(page.locator("text=Silk Board (Near Signal)").first()).toBeVisible();
    await expect(page.locator("text=Electronic City (Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=Chandapura (Chandapura Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=Same as pick-up point (Bangalore)").first()).toBeVisible();

    // 12. Things to Carry
    await expect(page.locator("text=Sports shoes in good condition").first()).toBeVisible();
    await expect(page.locator("text=Track pants and cotton T-shirts").first()).toBeVisible();

    // 13. No Escape2Explore
    const bodyContent = await page.textContent("body");
    expect(bodyContent?.toLowerCase()).not.toContain("escape2explore");

    // Screenshot
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/hogenakkal_desktop_full.png", fullPage: true });
  });

  test("Desktop: verifies Shivanasamudra One Day Trip", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/shivanasamudra-one-day-trip", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Name
    const title = page.locator("h1");
    await expect(title).toContainText("Shivanasamudra One Day Trip");

    // 2. Pricing verification
    // Current selling price: ₹1,199, Original/struck price: ₹1,699
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");
    await expect(bookingCard).toContainText("29% OFF");

    // 3. Location, Duration, Min Age, Tax
    await expect(page.locator("text=Malavalli, Mandya").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 4. Weekday Requirement
    await expect(page.locator("text=For weekday departures, a minimum of 6 people is required.").first()).toBeVisible();

    // 5. NO Reviews / Ratings
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=364 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.7 / 5")).toHaveCount(0);

    // 6. 5 Features
    const featuresList = ["Meal", "Transport", "Permit", "Guide", "Waterfall Visit"];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    await expect(page.locator("text=Gaganachukki is the larger of the two falls").first()).toBeVisible();
    await expect(page.locator("text=Barachukki is smaller but equally striking").first()).toBeVisible();
    await expect(page.locator("text=City of Sand").first()).toBeVisible();

    const readMoreShivanasamudra = page.locator("button:has-text('Read More')");
    if (await readMoreShivanasamudra.count() > 0) {
      await readMoreShivanasamudra.first().click();
    }
    await expect(page.locator("text=Talakadu sits on the Kaveri River").first()).toBeVisible();

    // 8. Route Details (Overview: 125 km, 06:00 AM, 08:00 PM)
    await expect(page.locator("text=Shivanasamudra, Karnataka").first()).toBeVisible();
    await expect(page.locator("text=125 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:00 PM").first()).toBeVisible();

    // 9. Tour Plan
    await expect(page.locator("text=09:30 PM or 10:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Reach Gaganachukki Falls").first()).toBeVisible();
    await expect(page.locator("text=Head towards Barachukki").first()).toBeVisible();

    // 10. Inclusions (7 items)
    await expect(page.locator("text=Transportation (Non-AC)").first()).toBeVisible();
    await expect(page.locator("text=Breakfast (Veg)").first()).toBeVisible();
    await expect(page.locator("text=Gaganachukki and Barachukki Falls Visit").first()).toBeVisible();
    await expect(page.locator("text=Visit Talakadu Beach").first()).toBeVisible();

    // 11. Pickups & Dropping
    await expect(page.locator("text=Marathahalli — Near Kalamandir").first()).toBeVisible();
    await expect(page.locator("text=Silk Board — Bus Stop").first()).toBeVisible();
    await expect(page.locator("text=BTM — Udupi Garden Bus Stop, opposite A2B").first()).toBeVisible();
    await expect(page.locator("text=Banashankari — Bus Stop").first()).toBeVisible();
    await expect(page.locator("text=Same as pick-up point").first()).toBeVisible();

    // 12. Things to Carry
    await expect(page.locator("text=Raincoat/Poncho").first()).toBeVisible();
    await expect(page.locator("text=Sports or trekking shoes in good condition").first()).toBeVisible();
    await expect(page.locator("text=Track pants and a cotton T-shirt").first()).toBeVisible();
    await expect(page.locator("text=Camera (optional)").first()).toBeVisible();

    // 13. Zero Difficulty & Zero Why Book
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Why Book Your Trip With Sanchari?")).toHaveCount(0);

    // Screenshot
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/shivanasamudra_desktop_full.png", fullPage: true });
  });

  test("Mobile: verifies responsive view for Hogenakkal and Shivanasamudra", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.goto("/one-day-trips/hogenakkal-falls-coracle-ride", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Hogenakkal Falls Trip With Coracle Ride");
    await expect(page.locator("text=₹1,199").first()).toBeVisible();
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/hogenakkal_mobile_full.png", fullPage: true });

    await page.goto("/one-day-trips/shivanasamudra-one-day-trip", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Shivanasamudra One Day Trip");
    await expect(page.locator("text=₹1,199").first()).toBeVisible();
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/shivanasamudra_mobile_full.png", fullPage: true });
  });
});
