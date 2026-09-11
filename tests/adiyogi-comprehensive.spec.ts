import { test, expect } from "@playwright/test";

test.describe("Adiyogi & Nandhi hills One Day Trip - Comprehensive Verification", () => {
  test.beforeEach(async ({ page }) => {
    // Disable intro animation
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies exact information hierarchy, enquiry form, tabs, accordion, and maps", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/one-day-trips/adiyogi-nandhi-hills-one-day-trip", { waitUntil: "domcontentloaded" });

    // 1. Package Name & Header Details
    await expect(page.locator("h1")).toContainText("Adiyogi & Nandhi hills One Day Trip");
    await expect(page.locator("text=Chikkaballapur").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 2. Strict Pricing
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const sidebar = page.locator("div.sticky");
    await expect(sidebar).toContainText("₹1,199");
    await expect(sidebar).toContainText("₹1,699");

    // Must NOT contain screenshot prices
    const bodyText = await page.textContent("body");
    expect(bodyText).not.toContain("₹1499");
    expect(bodyText).not.toContain("₹2141");
    expect(bodyText).not.toContain("30% Off");
    expect(bodyText?.toLowerCase()).not.toContain("escape2explore");

    // 3. Absolute Rule: No Reviews, Testimonials, Ratings
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Customer Reviews")).toHaveCount(0);
    await expect(page.locator("text=444 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.7 / 5")).toHaveCount(0);
    await expect(page.locator("text=Things To Carry")).toHaveCount(0);

    // 4. Feature Strip: Exactly 8 Features
    const features = ["Trekking", "Guide", "Temple Visit", "Sunset", "Fort", "Meal", "Transport", "Permit"];
    for (const f of features) {
      await expect(page.locator(`text=${f}`).first()).toBeVisible();
    }

    // 5. Highlights Heading & Items
    await expect(page.locator("h2:has-text('Adiyogi Trip: Highlights')")).toBeVisible();
    await expect(page.locator("text=112-foot statue represents Adiyogi").first()).toBeVisible();
    await expect(page.locator("text=symbolizes the first yogi").first()).toBeVisible();
    await expect(page.locator("text=open daily from 6:00 AM to 8:00 PM").first()).toBeVisible();

    // 6. Overview Heading & Activity Details Grid
    await expect(page.locator("h2:has-text('Adiyogi Trip: Overview')")).toBeVisible();
    await expect(page.locator("text=Chikkaballapura, Bangalore").first()).toBeVisible();
    await expect(page.locator("text=75 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=09:00 PM").first()).toBeVisible();
    await expect(page.locator("text=4 km (both way)").first()).toBeVisible();
    await expect(page.locator("text=4,849 ft").first()).toBeVisible();
    await expect(page.locator("text=15 hours (approx.)").first()).toBeVisible();
    await expect(page.locator("text=Trek Difficulty")).toHaveCount(0);
    await expect(page.locator("text=On weekdays, a minimum of 6 people is required.").first()).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    await expect(page.locator("h2:has-text('Inclusions & Exclusions')")).toBeVisible();
    await expect(page.locator("button:has-text('View Both')")).toBeVisible();
    await expect(page.locator("button:has-text('Inclusions (9)')")).toBeVisible();
    await expect(page.locator("button:has-text('Exclusions (4)')")).toBeVisible();

    // Test Exclusions tab filter
    await page.locator("button:has-text('Exclusions (4)')").click();
    await expect(page.locator("text=What's Not Included")).toBeVisible();
    await expect(page.locator("text=What's Included")).toHaveCount(0);

    // Test Inclusions tab filter
    await page.locator("button:has-text('Inclusions (9)')").click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toHaveCount(0);

    // Reset to View Both
    await page.locator("button:has-text('View Both')").click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toBeVisible();

    // Inclusions exact list
    const inclusions = [
      "Transportation (Non-AC)",
      "Breakfast (Veg)",
      "Nandi Hills Visit",
      "Nandi Temple Visit",
      "Bhoga Nandishwara Gudi",
      "Adiyogi Light Show",
      "Gudibande Fort Trekking",
      "Permission Charges",
      "Professional Guide",
    ];
    for (const inc of inclusions) {
      await expect(page.locator(`text=${inc}`).first()).toBeVisible();
    }

    // Exclusions exact list
    const exclusions = [
      "Lunch",
      "Personal expenses (snacks, water, etc.)",
      "Insurance",
      "Anything not mentioned in the inclusions",
    ];
    for (const exc of exclusions) {
      await expect(page.locator(`text=${exc}`).first()).toBeVisible();
    }

    // 8. Tour Plan Accordion
    await expect(page.locator("h2:has-text('Tour Plan')")).toBeVisible();
    await expect(page.locator("button:has-text('Day 1')")).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=09:30 PM").first()).toBeVisible();
    await expect(page.locator("text=Arrive back in Bangalore").first()).toBeVisible();

    // Test accordion collapse
    await page.locator("button:has-text('Day 1')").click();
    await expect(page.locator("text=Arrive back in Bangalore")).toHaveCount(0);
    // Expand again
    await page.locator("button:has-text('Day 1')").click();
    await expect(page.locator("text=Arrive back in Bangalore")).toBeVisible();

    // 9. Pickup Points & Map URLs
    await expect(page.locator("h2:has-text('Pickup Points')")).toBeVisible();
    const pickupMapLinks = [
      { name: "RR Nagar", url: "https://maps.app.goo.gl/48rmkcAMwDvFcfYQA" },
      { name: "Banashankari", url: "https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7" },
      { name: "BTM", url: "https://maps.app.goo.gl/jbnFxtaRS7K24Fcp6" },
      { name: "Silk Board", url: "https://maps.app.goo.gl/X3mbGS9B3VgiGGur9" },
      { name: "Marathalli", url: "https://maps.app.goo.gl/XyqaaEt9pHLqVeb99" },
      { name: "Tin Factory", url: "https://maps.app.goo.gl/toeKASjZgxzuerE46" },
      { name: "Hebbal", url: "https://maps.app.goo.gl/mYTi1WViCdU9abnZA" },
    ];
    for (const p of pickupMapLinks) {
      await expect(page.locator(`text=${p.name}`).first()).toBeVisible();
      const link = page.locator(`a[href="${p.url}"]`);
      await expect(link).toBeVisible();
    }

    // 10. Dropping Points
    await expect(page.locator("h2:has-text('Dropping Points')")).toBeVisible();
    await expect(page.locator("text=Same as pick-up point").first()).toBeVisible();
    const droppingLink = page.locator('a[href="https://maps.app.goo.gl/cCHaahomGhQq9M2z7"]').first();
    await expect(droppingLink).toBeVisible();

    // 11. Sanchari Dedicated Enquiry Form in Sidebar
    await expect(page.locator("h3:has-text('Quick Trip Enquiry')")).toBeVisible();
    await expect(page.locator("input[placeholder='Your full name']")).toBeVisible();
    await expect(page.locator("input[placeholder='name@example.com']")).toBeVisible();
    await expect(page.locator("input[placeholder='+91 98765 43210']")).toBeVisible();
    await expect(page.locator("input[type='date']").nth(1)).toBeVisible();
    await expect(page.locator("input[placeholder='Travelers count']")).toBeVisible();
    await expect(page.locator("textarea[placeholder='Tell us about your requirements or questions...']")).toBeVisible();
    await expect(page.locator("button:has-text('Submit Enquiry via WhatsApp')")).toBeVisible();
    await expect(page.locator("text=Your information is securely encrypted")).toBeVisible();

    // Fill enquiry form
    await page.locator("input[placeholder='Your full name']").fill("Ramesh Sharma");
    await page.locator("input[placeholder='name@example.com']").fill("ramesh@example.com");
    await page.locator("input[placeholder='+91 98765 43210']").fill("9876543210");
    await page.locator("input[type='date']").nth(1).fill("2026-09-20");
    await page.locator("input[placeholder='Travelers count']").fill("4");
    await page.locator("textarea[placeholder='Tell us about your requirements or questions...']").fill("Need group discount and pickup at Silk Board.");

    // Take screenshots for artifacts
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/adiyogi_desktop_full.png", fullPage: true });
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/adiyogi_desktop_hero.png" });
  });

  const mobileViewports = [
    { name: "320px", width: 320, height: 600 },
    { name: "360px", width: 360, height: 740 },
    { name: "375px", width: 375, height: 667 },
    { name: "390px", width: 390, height: 844 },
    { name: "412px", width: 412, height: 915 },
    { name: "430px", width: 430, height: 932 },
  ];

  for (const vp of mobileViewports) {
    test(`Mobile ${vp.name}: verifies responsiveness, zero horizontal overflow, and sticky booking bar`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/one-day-trips/adiyogi-nandhi-hills-one-day-trip", { waitUntil: "domcontentloaded" });

      await expect(page.locator("h1")).toContainText("Adiyogi & Nandhi hills One Day Trip");

      // Verify no horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(1);

      // Verify sticky bottom bar
      const bottomBar = page.locator("div.fixed.bottom-0");
      await expect(bottomBar).toBeVisible();
      await expect(bottomBar).toContainText("₹1,199");
      await expect(bottomBar).toContainText("Book Now");

      if (vp.name === "390px") {
        await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/81a8abf1-8387-44f1-b6d6-6aae5b120e3a/adiyogi_mobile_full.png", fullPage: true });
      }
    });
  }
});
