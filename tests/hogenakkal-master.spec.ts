import { test, expect } from "@playwright/test";

test.describe("Hogenakkal Falls Trip With Coracle Ride - Comprehensive Master Audit", () => {
  test.beforeEach(async ({ page }) => {
    // Disable intro animation
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies exact information hierarchy, headings, pricing, tabs, accordion, pickups and enquiry", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/hogenakkal-falls-coracle-ride", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Name & Header Badges
    const title = page.locator("h1");
    await expect(title).toContainText("Hogenakkal Falls Trip With Coracle Ride");
    await expect(page.locator("text=Pennagaram, Dharmapuri").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=1 Day in Hogenakkal Falls").first()).toBeVisible();
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 2. Strict Pricing verification
    // Current selling price: ₹1,199, Original/struck price: ₹1,699
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");
    await expect(bookingCard).toContainText("29% OFF");

    // Must NOT contain reference screenshot prices or Escape2Explore
    const bodyContent = await page.textContent("body");
    expect(bodyContent).not.toContain("₹1,499");
    expect(bodyContent).not.toContain("₹1499");
    expect(bodyContent).not.toContain("₹2,141");
    expect(bodyContent).not.toContain("₹2141");
    expect(bodyContent).not.toContain("30% Off");
    expect(bodyContent?.toLowerCase()).not.toContain("escape2explore");

    // 3. Absolute Rule: No Reviews, Testimonials, Ratings
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Customer Reviews")).toHaveCount(0);
    await expect(page.locator("text=428 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.6 out of 5.0")).toHaveCount(0);
    await expect(page.locator("text=4.6 / 5")).toHaveCount(0);

    // 4. Feature Badges (8 approved + Coracle Ride)
    const featuresList = [
      "Waterfall Visit",
      "Life Jacket",
      "Temple Visit",
      "Meal",
      "Transport",
      "Permit",
      "Guide",
      "Swimming",
      "Coracle Ride",
    ];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 5. Highlights Section & Read More/Read Less Toggle
    await expect(page.locator("h2:has-text('Hogenakkal Trip: Highlights')")).toBeVisible();
    await expect(page.locator("text=convenient option for a quick outdoor escape").first()).toBeVisible();
    await expect(page.locator("text=famous for its impressive cascades and is often compared to Niagara Falls").first()).toBeVisible();
    await expect(page.locator("text=formed by the River Kaveri as it descends through rocky terrain").first()).toBeVisible();

    // Verify Read More button exists and expand
    const readMoreBtn = page.locator("button:has-text('Read More')");
    await expect(readMoreBtn).toBeVisible();
    await readMoreBtn.click();

    // After expanding, verify remaining highlights
    await expect(page.locator("button:has-text('Read Less')")).toBeVisible();
    await expect(page.locator("text=Coracle boat rides take visitors close to the base of the falls").first()).toBeVisible();
    await expect(page.locator("text=mineral-rich river waters and therapeutic baths").first()).toBeVisible();
    await expect(page.locator("text=rocky hills covered with lush greenery").first()).toBeVisible();

    // Click Read Less and verify toggle back
    await page.locator("button:has-text('Read Less')").click();
    await expect(page.locator("button:has-text('Read More')")).toBeVisible();

    // 6. Overview Section & Activity Details Grid
    await expect(page.locator("h2:has-text('Hogenakkal Trip: Overview')")).toBeVisible();
    await expect(page.locator("text=Hogenakkal Falls, Tamil Nadu.").first()).toBeVisible();
    await expect(page.locator("text=130 Km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:00 PM").first()).toBeVisible();
    await expect(page.locator("text=2,300 ft.").first()).toBeVisible();
    await expect(page.locator("text=Hogenakkal Falls Height").first()).toBeVisible();

    // Description text check
    await expect(page.locator("text=About Hogenakkal Falls Trip:").first()).toBeVisible();
    await expect(page.locator("text=Niagara of India").first()).toBeVisible();

    // Internal link check
    const internalLink = page.locator("a[href='/one-day-trips']");
    await expect(internalLink.first()).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    await expect(page.locator("h2:has-text('Inclusions & Exclusions')")).toBeVisible();
    await expect(page.locator("button:has-text('View Both')")).toBeVisible();
    await expect(page.locator("button:has-text('Inclusions (12)')")).toBeVisible();
    await expect(page.locator("button:has-text('Exclusions (4)')")).toBeVisible();

    // Verify Inclusions (12 items)
    const expectedInclusions = [
      "Transportation",
      "Breakfast",
      "State Permit",
      "Waterfall permission charges",
      "Hogenakkal Falls Visit",
      "Boating / Coracle Ride — ₹500 additional",
      "Swimming in Hogenakkal Falls",
      "Hanging Bridge Visit",
      "Pugaikkal Kaveri Fishing Aquarium Visit",
      "Crocodile Park Visit",
      "Shree Parshwa Susheel Dham Jain Temple & Pink Marble Temple visit (if time permits)",
      "Professional Guide",
    ];
    for (const inc of expectedInclusions) {
      await expect(page.locator(`text=${inc}`).first()).toBeVisible();
    }

    // Verify Exclusions (4 items)
    const expectedExclusions = [
      "Lunch",
      "Coracle Ride (₹500 additional per person, optional / payable at site)",
      "Entry charges of the sightseeing places",
      "insurance, and anything not mentioned in the inclusions",
    ];
    for (const exc of expectedExclusions) {
      await expect(page.locator(`text=${exc}`).first()).toBeVisible();
    }

    // Tab clicks
    await page.locator("button:has-text('Inclusions')").first().click();
    await expect(page.locator("text=Boating / Coracle Ride — ₹500 additional").first()).toBeVisible();

    await page.locator("button:has-text('Exclusions')").first().click();
    await expect(page.locator("text=Lunch").first()).toBeVisible();

    await page.locator("button:has-text('View Both')").click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toBeVisible();

    // 8. Tour Plan Accordion
    await expect(page.locator("h2:has-text('Tour Plan')")).toBeVisible();
    await expect(page.locator("text=Day 1")).toBeVisible();
    await expect(page.locator("text=Hogenakkal Falls Trip").first()).toBeVisible();
    await expect(page.locator("text=Depart from Bangalore for a scenic approximately 140 km drive").first()).toBeVisible();
    await expect(page.locator("text=Arrive at Hogenakkal. Experience the falls, optional coracle ride (₹500 additional)").first()).toBeVisible();
    await expect(page.locator("text=Break for a vegetarian lunch (Self-Sponsored).").first()).toBeVisible();
    await expect(page.locator("text=09:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Arrive back in Bangalore.").first()).toBeVisible();

    // 9. Pickup Points (4 points with timings & Google Maps URLs)
    await expect(page.locator("h2:has-text('Pickup Points')")).toBeVisible();
    const pickups = [
      { name: "Marathahalli (Near Kalamandir)", time: "05:45 AM" },
      { name: "Silk Board (Near Signal)", time: "06:00 AM" },
      { name: "Electronic City (Bus Stop)", time: "06:20 AM" },
      { name: "Chandapura (Chandapura Bus Stop)", time: "06:45 AM" },
    ];
    for (const p of pickups) {
      await expect(page.locator(`text=${p.name}`).first()).toBeVisible();
      await expect(page.locator(`text=${p.time}`).first()).toBeVisible();
    }
    const mapLinks = page.locator("a[href*='maps.app.goo.gl']");
    expect(await mapLinks.count()).toBeGreaterThanOrEqual(4);

    // 10. Dropping Points
    await expect(page.locator("h2:has-text('Dropping Points')")).toBeVisible();
    await expect(page.locator("text=Same as pick-up point (Bangalore)").first()).toBeVisible();
    await expect(page.locator("text=Bangalore").first()).toBeVisible();

    // 11. Things to Carry (6 items)
    await expect(page.locator("h2:has-text('Things to Carry')")).toBeVisible();
    const carryItems = [
      "Backpack",
      "Water bottles",
      "Energy food",
      "Personal medication",
      "Sports shoes in good condition",
      "Track pants and cotton T-shirts",
    ];
    for (const item of carryItems) {
      await expect(page.locator(`text=${item}`).first()).toBeVisible();
    }

    // 12. Booking Card Interactions & Counter
    await expect(bookingCard.locator("text=₹1,199").first()).toBeVisible();
    const plusBtn = bookingCard.locator("button:has-text('+')");
    await plusBtn.click();
    await expect(bookingCard.locator("text=2 Travelers")).toBeVisible();
    await expect(bookingCard.locator("text=₹2,398")).toBeVisible();

    const minusBtn = bookingCard.locator("button:has-text('-')");
    await minusBtn.click();
    await expect(bookingCard.locator("text=1 Traveler")).toBeVisible();
    await expect(bookingCard.locator("text=₹1,199").first()).toBeVisible();

    // 13. Enquiry Form in Sidebar
    await expect(page.locator("h3:has-text('Quick Trip Enquiry')")).toBeVisible();
    await expect(page.locator("text=Have questions about Hogenakkal Falls Trip With Coracle Ride?")).toBeVisible();
    await page.fill("input[name='fullName']", "Test Traveler");
    await page.fill("input[name='email']", "traveler@sanchari.test");
    await page.fill("input[name='phone']", "9876543210");
    await page.fill("textarea[name='message']", "I want to confirm coracle ride timings.");
    await expect(page.locator("button:has-text('Submit Enquiry via WhatsApp')")).toBeVisible();

    // 14. Related Adventures Grid
    await expect(page.locator("text=You Might Also Like")).toBeVisible();

    // Screenshots
    await page.screenshot({
      path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/hogenakkal_desktop_full.png",
      fullPage: true,
    });
    await page.screenshot({
      path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/hogenakkal_desktop_hero.png",
      clip: { x: 0, y: 0, width: 1440, height: 900 },
    });
  });

  const mobileViewports = [
    { name: "375px", width: 375, height: 812 },
    { name: "390px", width: 390, height: 844 },
  ];

  for (const vp of mobileViewports) {
    test(`Mobile ${vp.name}: verifies responsiveness, zero horizontal overflow, and sticky booking bar`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/one-day-trips/hogenakkal-falls-coracle-ride", { waitUntil: "domcontentloaded" });

      // 1. Header & Title in Mobile
      await expect(page.locator("h1")).toContainText("Hogenakkal Falls Trip With Coracle Ride");
      await expect(page.locator("text=₹1,199").first()).toBeVisible();

      // 2. Verify no horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(1);

      // 3. Floating Mobile CTA Bar
      const mobileBar = page.locator("div.fixed.bottom-0");
      await expect(mobileBar).toBeVisible();
      await expect(mobileBar).toContainText("₹1,199");
      await expect(mobileBar.locator("button:has-text('Book Now')")).toBeVisible();

      if (vp.name === "390px") {
        await page.screenshot({
          path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/hogenakkal_mobile_full.png",
          fullPage: true,
        });
      }
    });
  }
});
