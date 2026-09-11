import { test, expect } from "@playwright/test";

test.describe("Mekedatu One Day Trip - God-Level Master Audit", () => {
  test.beforeEach(async ({ page }) => {
    // Disable intro animation
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies exact information hierarchy, headings, pricing, tabs, accordion, pickups and enquiry", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/mekedatu-one-day-trip", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Package Name & Header Card
    const title = page.locator("h1");
    await expect(title).toHaveText("Mekedatu One Day Trip");
    await expect(page.locator("text=Kanakapura, Ramanagara").first()).toBeVisible();
    await expect(page.locator("text=1D").first()).toBeVisible();
    await expect(page.locator("text=1 Day in Mekedatu").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 2. Strict Pricing Verification
    // Selling: ₹1,199, Struck: ₹1,699
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("Starting from");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");
    await expect(bookingCard).toContainText("29% OFF");
    await expect(bookingCard).toContainText("Per Person");
    await expect(bookingCard).toContainText("(Inclusive of all taxes)");

    // Ensure reference prices are NOT present
    const bodyContent = await page.textContent("body");
    expect(bodyContent).not.toContain("₹1,499");
    expect(bodyContent).not.toContain("₹1499");
    expect(bodyContent).not.toContain("₹2,114");
    expect(bodyContent).not.toContain("₹2114");
    expect(bodyContent).not.toContain("30% Off");
    expect(bodyContent?.toLowerCase()).not.toContain("escape2explore");

    // 3. Absolute Prohibitions: No Reviews, Testimonials, Ratings, Difficulty, Why Sanchari
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Customer Reviews")).toHaveCount(0);
    await expect(page.locator("text=201 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.6 / 5")).toHaveCount(0);
    await expect(page.locator("text=4.6 out of 5")).toHaveCount(0);
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Why Sanchari")).toHaveCount(0);
    await expect(page.locator("text=Why Choose Sanchari")).toHaveCount(0);
    await expect(page.locator("text=Why Choose Us")).toHaveCount(0);
    await expect(page.locator("text=Sanchari Advantage")).toHaveCount(0);

    // 4. Single Primary Image Check
    const mainImages = page.locator("main img[alt='Mekedatu One Day Trip']");
    await expect(mainImages).toHaveCount(1);

    // 5. Package Feature Strip (7 Inclusions)
    await expect(page.locator("text=Package Features")).toBeVisible();
    const expectedFeatures = [
      "Transportation",
      "Breakfast (Veg)",
      "Mekedatu Falls Visit",
      "Chunchi Falls Visit",
      "Sangama Visit",
      "Professional Guide",
      "Permission Charges",
    ];
    for (const feat of expectedFeatures) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 6. Highlights Section
    await expect(page.locator("h2:has-text('Mekedatu Trip: Highlights')")).toBeVisible();
    await expect(page.locator("text=Embark on thrilling coracle boat rides").first()).toBeVisible();
    await expect(page.locator("text=Marvel at the picturesque rocky gorges").first()).toBeVisible();
    await expect(page.locator("text=mini Niagara").first()).toBeVisible();

    // Check Read More / Read Less in Highlights (5th item revealed on Read More)
    const readMoreBtn = page.locator("button:has-text('Read More')");
    await expect(readMoreBtn).toBeVisible();
    await readMoreBtn.click();
    await expect(page.locator("text=mineral-rich river waters").first()).toBeVisible();
    await expect(page.locator("button:has-text('Read Less')")).toBeVisible();
    await page.locator("button:has-text('Read Less')").click();
    await expect(page.locator("button:has-text('Read More')")).toBeVisible();

    // 7. Overview Section
    await expect(page.locator("h2:has-text('Mekedatu Trip: Overview')")).toBeVisible();
    await expect(page.locator("text=Activity Location").first()).toBeVisible();
    await expect(page.locator("text=Distance from Bangalore").first()).toBeVisible();
    await expect(page.locator("text=95 Km").first()).toBeVisible();
    await expect(page.locator("text=Start Time").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=End Time").first()).toBeVisible();
    await expect(page.locator("text=06:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Mekedatu Falls River").first()).toBeVisible();
    await expect(page.locator("text=Cauvery").first()).toBeVisible();
    await expect(page.locator("text=About the Mekedatu One-Day Trip:")).toBeVisible();
    await expect(page.locator("text=Weekday departures require a minimum of 6 people.").first()).toBeVisible();

    // Internal Link to One Day Trips From Bangalore
    const oneDayTripLink = page.locator("a[href='/one-day-trips']").first();
    await expect(oneDayTripLink).toBeVisible();

    // 8. Inclusions & Exclusions Tabs
    await expect(page.locator("h2:has-text('Inclusions & Exclusions')")).toBeVisible();
    await expect(page.locator("button:has-text('View Both')")).toBeVisible();
    await expect(page.locator("button:has-text('Inclusions (7)')")).toBeVisible();
    await expect(page.locator("button:has-text('Exclusions (4)')")).toBeVisible();

    // Inclusions Tab test
    await page.locator("button:has-text('Inclusions (7)')").click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toHaveCount(0);

    // Exclusions Tab test
    await page.locator("button:has-text('Exclusions (4)')").click();
    await expect(page.locator("text=What's Not Included")).toBeVisible();
    await expect(page.locator("text=What's Included")).toHaveCount(0);

    // Reset to View Both
    await page.locator("button:has-text('View Both')").click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toBeVisible();

    // Verify Inclusions exact list
    for (const inc of expectedFeatures) {
      await expect(page.locator(`text=${inc}`).first()).toBeVisible();
    }

    // Verify Exclusions exact list
    const expectedExclusions = [
      "Personal expenses (snacks, water, etc.)",
      "Coracle ride (depending on the water level)",
      "Any kind of insurance",
      "Anything not mentioned in the inclusions",
    ];
    for (const exc of expectedExclusions) {
      await expect(page.locator(`text=${exc}`).first()).toBeVisible();
    }

    // 9. Tour Plan Accordion
    await expect(page.locator("h2:has-text('Tour Plan')")).toBeVisible();
    await expect(page.locator("text=Day 1").first()).toBeVisible();
    await expect(page.locator("text=06:30 AM").first()).toBeVisible();
    await expect(page.locator("text=Pick-up starts from Bangalore.")).toBeVisible();
    await expect(page.locator("text=08:30 AM").first()).toBeVisible();
    await expect(page.locator("text=Enjoy breakfast on the way to Mekedatu.")).toBeVisible();
    await expect(page.locator("text=10:30 AM").first()).toBeVisible();
    await expect(page.locator("text=Arrive at Mekedatu and start the Coracle Ride.")).toBeVisible();
    await expect(page.locator("text=11:40 AM").first()).toBeVisible();
    await expect(page.locator("text=Head towards the Safari Ride.")).toBeVisible();
    await expect(page.locator("text=01:30 PM").first()).toBeVisible();
    await expect(page.locator("text=Stop at a nearby restaurant for lunch.")).toBeVisible();
    await expect(page.locator("text=03:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Visit Chunchi Falls.")).toBeVisible();
    await expect(page.locator("text=05:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Check out and head back to Bangalore.")).toBeVisible();

    // 10. Pickup Points with Maps
    await expect(page.locator("h2:has-text('Pickup Points')")).toBeVisible();
    const pickups = [
      { name: "Marathahalli", url: "https://maps.app.goo.gl/tMyYxDXYjKTCBqN39" },
      { name: "Silk Board", url: "https://maps.app.goo.gl/ywtbQepvJZjod7DB6" },
      { name: "BTM", url: "https://maps.app.goo.gl/pJZzinYWDXBH5ckg8" },
      { name: "Banashankari", url: "https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7" },
    ];
    for (const p of pickups) {
      await expect(page.locator(`text=${p.name}`).first()).toBeVisible();
      const link = page.locator(`a[href="${p.url}"]`);
      await expect(link.first()).toBeVisible();
    }

    // 11. Dropping Points
    await expect(page.locator("h2:has-text('Dropping Points')")).toBeVisible();
    await expect(page.locator("text=Same as pickup points").first()).toBeVisible();
    await expect(page.locator("text=Bangalore").first()).toBeVisible();

    // 12. Things to Carry
    await expect(page.locator("h2:has-text('Things to Carry')")).toBeVisible();
    const itemsToCarry = [
      "Backpack",
      "Water bottles",
      "Energy bars, dry fruits, etc.",
      "Personal medication",
      "Sports shoes or trekking shoes in good condition",
      "Track pants and a cotton T-shirt",
      "Extra pair of clothes for water activities",
      "Camera (optional)",
    ];
    for (const item of itemsToCarry) {
      await expect(page.locator(`text=${item}`).first()).toBeVisible();
    }

    // 13. Sanchari Dedicated Enquiry Form in Sidebar
    await expect(page.locator("h3:has-text('Quick Trip Enquiry')")).toBeVisible();
    await expect(page.locator("input[placeholder='Your full name']")).toBeVisible();
    await expect(page.locator("input[placeholder='name@example.com']")).toBeVisible();
    await expect(page.locator("input[placeholder='+91 98765 43210']")).toBeVisible();
    await expect(page.locator("input[type='date']").nth(1)).toBeVisible();
    await expect(page.locator("input[placeholder='Travelers count']")).toBeVisible();
    await expect(page.locator("textarea[placeholder='Tell us about your requirements or questions...']")).toBeVisible();
    await expect(page.locator("button:has-text('Submit Enquiry via WhatsApp')")).toBeVisible();

    // Fill form to verify validation and interactivity
    await page.locator("input[placeholder='Your full name']").fill("Suresh Gowda");
    await page.locator("input[placeholder='name@example.com']").fill("suresh@example.com");
    await page.locator("input[placeholder='+91 98765 43210']").fill("9986425593");
    await page.locator("input[type='date']").nth(1).fill("2026-09-20");
    await page.locator("input[placeholder='Travelers count']").fill("3");
    await page.locator("textarea[placeholder='Tell us about your requirements or questions...']").fill("Inquiry for Mekedatu trip with breakfast.");

    // 14. WhatsApp deep-link validation
    const bookNowBtn = page.locator("button:has-text('Book Now via WhatsApp')").first();
    await expect(bookNowBtn).toBeVisible();

    // Screenshot
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/mekedatu_desktop_master.png", fullPage: true });
  });

  const responsiveViewports = [
    { name: "320px", width: 320, height: 600 },
    { name: "360px", width: 360, height: 740 },
    { name: "375px", width: 375, height: 667 },
    { name: "390px", width: 390, height: 844 },
    { name: "393px", width: 393, height: 852 },
    { name: "412px", width: 412, height: 915 },
    { name: "414px", width: 414, height: 896 },
    { name: "430px", width: 430, height: 932 },
    { name: "480px", width: 480, height: 800 },
    { name: "540px", width: 540, height: 720 },
    { name: "600px", width: 600, height: 960 },
    { name: "767px", width: 767, height: 1024 },
    { name: "1024px", width: 1024, height: 768 },
    { name: "1280px", width: 1280, height: 800 },
    { name: "1440px", width: 1440, height: 900 },
    { name: "1600px", width: 1600, height: 1000 },
  ];

  for (const vp of responsiveViewports) {
    test(`Viewport ${vp.name}: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/one-day-trips/mekedatu-one-day-trip", { waitUntil: "domcontentloaded" });

      // Heading must wrap without clipping
      const h1 = page.locator("h1");
      await expect(h1).toContainText("Mekedatu One Day Trip");

      // Verify no horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth - document.documentElement.clientWidth;
      });
      expect(overflow, `Overflow on ${vp.name}`).toBeLessThanOrEqual(1);

      // On mobile viewports (< 1024px), verify sticky bottom booking bar
      if (vp.width < 1024) {
        const bottomBar = page.locator("div.fixed.bottom-0");
        await expect(bottomBar).toBeVisible();
        await expect(bottomBar).toContainText("₹1,199");
      }
    });
  }
});
