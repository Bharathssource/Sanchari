import { test, expect } from "@playwright/test";

test.describe("Adiyogi & Nandhi hills One Day Trip - Package Details Verification", () => {
  test.beforeEach(async ({ page }) => {
    // Disable intro animation
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies package identity, pricing, no reviews, features, overview, and pickups", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/adiyogi-nandi-hills-one-day", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Name
    const title = page.locator("h1");
    await expect(title).toContainText("Adiyogi & Nandhi hills One Day Trip");

    // 2. Pricing verification
    // Current selling price: ₹1,199, Original/struck price: ₹1,699
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    // Check sticky sidebar price
    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");

    // 3. Location, Duration, Min Age, Tax
    await expect(page.locator("text=Chikkaballapur").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 4. NO Reviews / Ratings on this package page
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=444 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.7 / 5")).toHaveCount(0);

    // 5. 8 Features
    const featuresList = [
      "Meal", "Transport", "Permit", "Trekking", "Guide", "Temple Visit", "Sunset", "Fort"
    ];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 6. Highlights (3 items)
    await expect(page.locator("text=112-foot statue represents Adiyogi").first()).toBeVisible();
    await expect(page.locator("text=symbolizes the first yogi").first()).toBeVisible();
    await expect(page.locator("text=open daily from 6:00 AM to 8:00 PM").first()).toBeVisible();

    // 7. Activity Details
    await expect(page.locator("text=Chikkaballapura, Bangalore").first()).toBeVisible();
    await expect(page.locator("text=75 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=09:00 PM").first()).toBeVisible();
    await expect(page.locator("text=4 km (both way)").first()).toBeVisible();
    await expect(page.locator("text=4,849 ft").first()).toBeVisible();
    await expect(page.locator("text=15 hours (approx.)").first()).toBeVisible();

    // 8. Weekday group requirement
    await expect(page.locator("text=On weekdays, a minimum of 6 people is required.").first()).toBeVisible();

    // 9. Inclusions (9 items)
    const inclusions = [
      "Transportation (Non-AC)",
      "Breakfast (Veg)",
      "Nandi Hills Visit",
      "Nandi Temple Visit",
      "Bhoga Nandishwara Gudi",
      "Adiyogi Light Show",
      "Gudibande Fort Trekking",
      "Permission Charges",
      "Professional Guide"
    ];
    for (const inc of inclusions) {
      await expect(page.locator(`text=${inc}`).first()).toBeVisible();
    }

    // 10. Exclusions (4 items)
    const exclusions = [
      "Lunch",
      "Personal expenses (snacks, water, etc.)",
      "Insurance",
      "Anything not mentioned in the inclusions"
    ];
    for (const exc of exclusions) {
      await expect(page.locator(`text=${exc}`).first()).toBeVisible();
    }

    // 11. Itinerary (Day 1 items from 06:00 AM to 09:30 PM)
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:30 AM").first()).toBeVisible();
    await expect(page.locator("text=10:30 AM").first()).toBeVisible();
    await expect(page.locator("text=12:00 PM").first()).toBeVisible();
    await expect(page.locator("text=01:30 PM").first()).toBeVisible();
    await expect(page.locator("text=03:00 PM").first()).toBeVisible();
    await expect(page.locator("text=06:30 PM").first()).toBeVisible();
    await expect(page.locator("text=07:00 PM").first()).toBeVisible();
    await expect(page.locator("text=07:30 PM").first()).toBeVisible();
    await expect(page.locator("text=09:30 PM").first()).toBeVisible();
    await expect(page.locator("text=Arrive back in Bangalore").first()).toBeVisible();

    // 12. Pickup Points (7 points)
    const pickups = [
      "RR Nagar",
      "Banashankari",
      "BTM",
      "Silk Board",
      "Marathalli",
      "Tin Factory",
      "Hebbal"
    ];
    for (const pickup of pickups) {
      await expect(page.locator(`text=${pickup}`).first()).toBeVisible();
    }

    // 13. Dropping Points
    await expect(page.locator("text=Same as pick-up point").first()).toBeVisible();

    // 14. NO Things to Carry section
    await expect(page.locator("text=Things To Carry")).toHaveCount(0);

    // Capture screenshots
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/adiyogi_desktop_hero.png" });
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/adiyogi_desktop_full.png", fullPage: true });
  });

  test("Mobile: verifies mobile layout and bottom booking bar", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/one-day-trips/adiyogi-nandi-hills-one-day", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // Verify title and mobile bottom bar
    await expect(page.locator("h1")).toContainText("Adiyogi & Nandhi hills One Day Trip");
    const bottomBar = page.locator("div.fixed.bottom-0");
    await expect(bottomBar).toBeVisible();
    await expect(bottomBar).toContainText("₹1,199");
    await expect(bottomBar).toContainText("Book Now");

    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/adiyogi_mobile_full.png", fullPage: true });
  });
});
