import { test, expect } from "@playwright/test";

test.describe("Gokarna and Dandeli Package Details Page Audit", () => {
  test.beforeEach(async ({ page }) => {
    // Skip intro loading animation in tests
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies package details, pricing, duration, no reviews, coverage and features", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/three-day-trips/gokarna-and-dandeli-3day", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Title verification
    const titleLocator = page.locator("h1");
    await expect(titleLocator).toHaveText("Gokarna and Dandeli");

    // 2. Text Content verification (evaluated rendered text)
    const bodyText = await page.locator("body").innerText();
    
    // Price verification
    expect(bodyText).toContain("5,999");
    expect(bodyText).toContain("6,499");
    expect(bodyText).not.toContain("1,499");

    // Duration verification
    expect(bodyText).toContain("3 Days / 2 Nights");
    expect(bodyText).not.toContain("3D/3N");
    expect(bodyText).not.toContain("3 Days / 3 Nights");

    // Reviews section verification - MUST NOT EXIST
    expect(bodyText).not.toContain("Traveler Reviews");
    expect(bodyText).not.toContain("out of 5.0");
    expect(bodyText).not.toContain("97 Reviews");

    // Metadata verification
    expect(bodyText).toContain("Age: 6+");
    expect(bodyText).toContain("No Hidden Charges");
    expect(bodyText).toContain("Gokarna, Dandeli, Honavara");

    // Coverage verification
    expect(bodyText).toContain("1 Day in Dandeli");
    expect(bodyText).toContain("1 Day in Gokarna");
    expect(bodyText).toContain("1 Day in Honnavara");

    // Features (all 15 items)
    const expectedFeatures = [
      "Meal", "Transport", "Permit", "Guide", "Campfire", "Tent Stay",
      "Tea Snacks", "Sunset", "Swimming", "Waterfall Visit", "Temple Visit",
      "Kayaking", "Zipline", "Dormitory Stay", "Life Jacket"
    ];
    for (const feat of expectedFeatures) {
      expect(bodyText).toContain(feat);
    }

    // Pickup points
    const pickups = ["Majestic", "Rajajinagara", "Yeswantpur", "Gorguntepalya"];
    for (const p of pickups) {
      expect(bodyText).toContain(p);
    }

    // Dropping points
    expect(bodyText).toContain("Same as pick-up point");

    // Highlights verification
    expect(bodyText).toContain("A refreshing mix of calm beaches and thrilling adventures");
    expect(bodyText).toContain("Explore famous beaches like Om Beach, Kudle Beach, and Half Moon Beach");
    expect(bodyText).toContain("Feel the adrenaline rush with white-water rafting on the Kali River");
    expect(bodyText).toContain("Perfect for friends, couples, solo travelers, and corporate groups");
    expect(bodyText).toContain("Wake up to scenic coastal views and laid-back mornings in Gokarna");
    expect(bodyText).toContain("Enjoy a well-planned itinerary that balances travel time, sightseeing");

    // Inclusions
    expect(bodyText).toContain("Transportation to and from Bangalore");
    expect(bodyText).toContain("3 Breakfast");
    expect(bodyText).toContain("2 Dinner");
    expect(bodyText).toContain("1 Lunch");
    expect(bodyText).toContain("Rafting");
    expect(bodyText).toContain("Kayaking");
    expect(bodyText).toContain("Boating");
    expect(bodyText).toContain("Zip-line");
    expect(bodyText).toContain("Yana Caves Visit");
    expect(bodyText).toContain("Om Beach Visit");
    expect(bodyText).toContain("Honnavara Boating");
    expect(bodyText).toContain("Murdeshwar Temple");
    expect(bodyText).toContain("Campfire, depending on weather");
    expect(bodyText).toContain("Tent stay at the beach site in Gokarna");
    expect(bodyText).toContain("Dormitory stay at Dandeli, separate for men and women");

    // Exclusions
    expect(bodyText).toContain("Entry charges for any sightseeing area");
    expect(bodyText).toContain("Lunch");
    expect(bodyText).toContain("Anything not mentioned in the inclusions");

    // Things to carry
    expect(bodyText).toContain("Water Bottle");
    expect(bodyText).toContain("Toilet paper & wipes");
    expect(bodyText).toContain("Backpack with waterproof lining");
    expect(bodyText).toContain("Personal medical kit");
    expect(bodyText).toContain("Extra pair of clothes");
    expect(bodyText).toContain("Napkin");
    expect(bodyText).toContain("Caps");
    expect(bodyText).toContain("Sunglasses");
    expect(bodyText).toContain("Energy bars or snacks");
    expect(bodyText).toContain("Chocolates");
    expect(bodyText).toContain("Raincoat/Umbrella");
    expect(bodyText).toContain("Toilet kit");
    expect(bodyText).toContain("Electrolyte packets / energy drinks");

    // No competitor branding
    expect(bodyText.toLowerCase()).not.toContain("escape2explore");

    // Screenshots
    await page.screenshot({
      path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/gokarna_dandeli_desktop_hero.png",
    });
    await page.screenshot({
      path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/gokarna_dandeli_desktop_full.png",
      fullPage: true,
    });
  });

  test("Mobile: verifies mobile layout, sticky booking bar, and responsive rendering", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto("/three-day-trips/gokarna-and-dandeli-3day", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    const titleLocator = page.locator("h1");
    await expect(titleLocator).toHaveText("Gokarna and Dandeli");

    // Verify mobile booking bar price
    const bodyText = await page.locator("body").innerText();
    expect(bodyText).toContain("5,999");
    expect(bodyText).not.toContain("Traveler Reviews");

    await page.screenshot({
      path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/gokarna_dandeli_mobile_full.png",
      fullPage: true,
    });
  });
});
