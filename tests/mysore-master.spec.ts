import { test, expect } from "@playwright/test";

test.describe("Mysore One Day Trip & Sitewide Cleanup Verification", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies Mysore One Day Trip package detail page", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/mysore-one-day-trip", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Title
    const title = page.locator("h1");
    await expect(title).toContainText("Mysore One Day Trip");

    // 2. Pricing Verification: Selling ₹1,299, Original ₹1,799, 28% OFF
    // Reject reference pricing (₹1,699 / ₹2,427 / 30% OFF)
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,299");
    await expect(headerPricing).toContainText("₹1,799");
    await expect(headerPricing).not.toContainText("₹2,427");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,299");
    await expect(bookingCard).toContainText("₹1,799");
    await expect(bookingCard).toContainText("28% OFF");

    // 3. Badges: 1 Day in Mysore, Age: 5+, Tax: No Hidden Charges
    await expect(page.locator("text=1 Day in Mysore").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 4. Weekday Requirement
    await expect(page.locator("text=On weekdays, a minimum of 6 people is required.").first()).toBeVisible();

    // 5. Zero Reviews & Zero Difficulty
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Why Book Your Trip With Sanchari?")).toHaveCount(0);

    // 6. 6 Features
    const featuresList = ["Temple Visit", "Meal", "Transport", "Permit", "Guide", "Sightseeing"];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 7. Dynamic Section Headings
    await expect(page.locator("text=Mysore One Day Trip: Highlights").first()).toBeVisible();
    await expect(page.locator("text=Mysore One Day Trip: Overview").first()).toBeVisible();

    // 8. Highlights
    await expect(page.locator("text=Encounter ancient temples and historical sites along the way.").first()).toBeVisible();
    await expect(page.locator("text=One Day Trip to Mysore is a perfect weekend getaway").first()).toBeVisible();
    await expect(page.locator("text=Visit Chamundi Hill").first()).toBeVisible();
    await expect(page.locator("text=St. Philomena's Church is a popular attraction").first()).toBeVisible();
    await expect(page.locator("text=Mysore Palace is a major attraction").first()).toBeVisible();
    await expect(page.locator("text=Brindavan Gardens is a scenic destination").first()).toBeVisible();

    // 9. Overview Description & Metadata Grid
    await expect(page.locator("text=Mysore is known as the Cultural Capital of Karnataka").first()).toBeVisible();
    await expect(page.locator("text=Mysuru, Karnataka").first()).toBeVisible();
    await expect(page.locator("text=150 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:00 PM").first()).toBeVisible();

    // 10. Tour Plan Accordion
    await expect(page.locator("text=Mysore One Day Trip").first()).toBeVisible();
    await expect(page.locator("text=Ranganatha Swamy Temple").first()).toBeVisible();
    await expect(page.locator("text=Payana Car Museum").first()).toBeVisible();
    await expect(page.locator("text=Brindavan Garden").first()).toBeVisible();
    await expect(page.locator("text=Mysore Zoo").first()).toBeVisible();
    await expect(page.locator("text=Mysore Palace").first()).toBeVisible();
    await expect(page.locator("text=Chamundi Hills").first()).toBeVisible();

    // 11. Inclusions
    await expect(page.locator("text=Transportation (Non-AC | To /Fro Bengaluru)").first()).toBeVisible();
    await expect(page.locator("text=Breakfast (Veg)").first()).toBeVisible();
    await expect(page.locator("text=Ranganatha Swamy Temple Visit").first()).toBeVisible();
    await expect(page.locator("text=Payana Car Museum Visit").first()).toBeVisible();
    await expect(page.locator("text=Brindawan Garden Visit").first()).toBeVisible();
    await expect(page.locator("text=Mysore Palace Visit").first()).toBeVisible();
    await expect(page.locator("text=Mysore Zoo Visit").first()).toBeVisible();
    await expect(page.locator("text=Chamundi Hills Visit").first()).toBeVisible();

    // 12. Exclusions
    await expect(page.locator("text=All Entry Tickets").first()).toBeVisible();
    await expect(page.locator("text=Any Personal Expenses").first()).toBeVisible();

    // 13. Pickups & Dropping
    await expect(page.locator("text=Marathahalli (Near Kalamandir)").first()).toBeVisible();
    await expect(page.locator("text=Silk Board (Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=BTM (Udupi - Garden Bus Stop, Opposite To A2B)").first()).toBeVisible();
    await expect(page.locator("text=Banashankari (Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=RR Nagar (Gopalan Arcade, Mysore Road)").first()).toBeVisible();
    await expect(page.locator("text=Same as pick-up point (Bangalore)").first()).toBeVisible();

    // 14. Things to Carry
    await expect(page.locator("text=Backpack").first()).toBeVisible();
    await expect(page.locator("text=Raincoat/Poncho").first()).toBeVisible();
    await expect(page.locator("text=Sports shoes or trekking shoes in good condition").first()).toBeVisible();

    // Screenshots
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/mysore_desktop_full.png", fullPage: true });
  });

  test("Mobile: verifies Mysore One Day Trip responsive layout", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/one-day-trips/mysore-one-day-trip", { waitUntil: "domcontentloaded" });

    await expect(page.locator("h1")).toContainText("Mysore One Day Trip");
    await expect(page.locator("text=₹1,299").first()).toBeVisible();
    await expect(page.locator("text=1 Day in Mysore").first()).toBeVisible();
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);

    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/mysore_mobile_full.png", fullPage: true });
  });

  test("Sitewide: verifies zero reviews, zero difficulty, and zero Why Sanchari across pages", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Check Sunrise Treks listing
    await page.goto("/sunrise-treks", { waitUntil: "domcontentloaded" });
    await expect(page.locator("text=Difficulty:")).toHaveCount(0);
    await expect(page.locator("button:has-text('Challenging')")).toHaveCount(0);

    // 2. Check Sunrise Trek detail page
    await page.goto("/sunrise-treks/skandagiri-sunrise-trek", { waitUntil: "domcontentloaded" });
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Why Book Your Trek With Sanchari?")).toHaveCount(0);

    // 3. Check Two Day Trip detail page
    await page.goto("/two-day-trips/gokarna-murudeshwar-two-day-trip", { waitUntil: "domcontentloaded" });
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Why Book Your Trip With Sanchari?")).toHaveCount(0);

    // 4. Check Three Day Trip detail page
    await page.goto("/three-day-trips/kerala-munnar-three-day-trip", { waitUntil: "domcontentloaded" });
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Why Book Your Trip With Sanchari?")).toHaveCount(0);
  });
});
