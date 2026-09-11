import { test, expect } from "@playwright/test";

test.describe("Mysore and Mekedatu One Day Trips Verification", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Desktop: verifies Mysore One Day Trip From Bangalore", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/mysore-one-day-trip", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Title
    const title = page.locator("h1");
    await expect(title).toContainText("Mysore One Day Trip From Bangalore");

    // 2. Pricing: ₹1,799 struck, ₹1,299 selling
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,799");
    await expect(headerPricing).toContainText("₹1,299");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,299");
    await expect(bookingCard).toContainText("₹1,799");
    await expect(bookingCard).toContainText("28% OFF");

    // 3. Location, Duration, Min Age, Tax
    await expect(page.locator("text=Mysore").first()).toBeVisible();
    await expect(page.locator("text=1 Day").first()).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();

    // 4. Weekday Requirement
    await expect(page.locator('text="On weekdays, a minimum of 6 people is required."').first()).toBeVisible();

    // 5. NO Reviews / Ratings
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=375 Reviews")).toHaveCount(0);
    await expect(page.locator("text=4.7 out of 5.0")).toHaveCount(0);

    // 6. 5 Features
    const featuresList = ["Meal", "Transport", "Permit", "Guide", "Temple Visit"];
    for (const feat of featuresList) {
      await expect(page.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 7. Highlights (6 items)
    await expect(page.locator("text=Encounter ancient temples and historical sites along the way.").first()).toBeVisible();
    await expect(page.locator("text=St. Philomena's Church is a popular attraction in Mysuru").first()).toBeVisible();
    await expect(page.locator("text=Brindavan Gardens is a scenic destination").first()).toBeVisible();

    // 8. Route Details (Overview: 150 km, 06:00 AM, 08:00 PM)
    await expect(page.locator("text=Mysuru, Karnataka").first()).toBeVisible();
    await expect(page.locator("text=150 km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=08:00 PM").first()).toBeVisible();

    // 9. Tour Plan (Itinerary preserves 08:30 PM arrival)
    await expect(page.locator("text=08:30 PM").first()).toBeVisible();
    await expect(page.locator("text=Reach back to Bangalore.").first()).toBeVisible();

    // 10. Inclusions (10 items - St Philomena's Church NOT in inclusions)
    await expect(page.locator("text=Transportation (Non-AC | To /Fro Bengaluru)").first()).toBeVisible();
    await expect(page.locator("text=Ranganatha Swamy Temple Visit").first()).toBeVisible();
    await expect(page.locator("text=Payana Car Museum Visit").first()).toBeVisible();
    await expect(page.locator("text=Brindawan Garden Visit").first()).toBeVisible();
    await expect(page.locator("text=Mysore Palace Visit").first()).toBeVisible();
    await expect(page.locator("text=Mysore Zoo Visit").first()).toBeVisible();
    await expect(page.locator("text=Chamundi Hills Visit").first()).toBeVisible();
    await expect(page.locator('div:has-text("What\'s Included") >> text="St. Philomena"')).toHaveCount(0);

    // 11. Exclusions (4 items)
    await expect(page.locator("text=All Entry Tickets").first()).toBeVisible();
    await expect(page.locator("text=Any Personal Expenses").first()).toBeVisible();

    // 12. Pickups (5 points) & Dropping
    await expect(page.locator("text=Marathahalli (Near Kalamandir)").first()).toBeVisible();
    await expect(page.locator("text=Silk Board (Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=BTM (Udupi - Garden Bus Stop, Opposite To A2B)").first()).toBeVisible();
    await expect(page.locator("text=Banashankari (Bus Stop)").first()).toBeVisible();
    await expect(page.locator("text=RR Nagar (Gopalan Arcade, Mysore Road)").first()).toBeVisible();
    await expect(page.locator("text=Same as pick-up point (Bangalore)").first()).toBeVisible();

    // 13. Things to Carry (8 items)
    await expect(page.locator("text=Raincoat/Poncho").first()).toBeVisible();
    await expect(page.locator("text=Sports shoes or trekking shoes in good condition").first()).toBeVisible();

    // 14. No Escape2Explore
    const bodyContent = await page.textContent("body");
    expect(bodyContent?.toLowerCase()).not.toContain("escape2explore");

    // Screenshot
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/mysore_desktop_full.png", fullPage: true });
  });

  test("Desktop: verifies Mekedatu One Day Trip", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto("/one-day-trips/mekedatu-one-day-trip", { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);

    // 1. Title
    const title = page.locator("h1");
    await expect(title).toContainText("Mekedatu One Day Trip");

    // 2. Pricing: ₹1,699 struck, ₹1,199 selling
    const headerPricing = page.locator("div.mt-4");
    await expect(headerPricing).toContainText("₹1,699");
    await expect(headerPricing).toContainText("₹1,199");

    const bookingCard = page.locator("div.sticky");
    await expect(bookingCard).toContainText("₹1,199");
    await expect(bookingCard).toContainText("₹1,699");
    await expect(bookingCard).toContainText("29% OFF");

    // 3. Location, Duration, Min Age, Tax
    await expect(page.locator("text=Kanakapura, Ramanagara").first()).toBeVisible();
    await expect(page.locator("text=1 Day in Mekedatu").first()).toBeVisible();
    await expect(page.locator("text=Tax: No Hidden Charges")).toBeVisible();
    await expect(page.locator("text=Age: 5+")).toBeVisible();

    // 4. NO Reviews / Ratings / Difficulty
    await expect(page.locator("text=Traveler Reviews")).toHaveCount(0);
    await expect(page.locator("text=Reviews")).toHaveCount(0);
    await expect(page.locator("text=Difficulty")).toHaveCount(0);
    await expect(page.locator("text=Why Sanchari")).toHaveCount(0);
    await expect(page.locator("text=Why Choose Us")).toHaveCount(0);

    // 5. Package Feature Strip (7 items)
    await expect(page.locator("text=Package Features")).toBeVisible();
    await expect(page.locator("text=Transportation").first()).toBeVisible();
    await expect(page.locator("text=Breakfast (Veg)").first()).toBeVisible();
    await expect(page.locator("text=Mekedatu Falls Visit").first()).toBeVisible();
    await expect(page.locator("text=Chunchi Falls Visit").first()).toBeVisible();
    await expect(page.locator("text=Sangama Visit").first()).toBeVisible();
    await expect(page.locator("text=Professional Guide").first()).toBeVisible();
    await expect(page.locator("text=Permission Charges").first()).toBeVisible();

    // 6. Highlights (5 items)
    await expect(page.locator("h2:has-text('Mekedatu Trip: Highlights')")).toBeVisible();
    await expect(page.locator("text=Embark on thrilling coracle boat rides").first()).toBeVisible();
    await expect(page.locator("text=Marvel at the picturesque rocky gorges").first()).toBeVisible();
    await expect(page.locator("text=mini Niagara").first()).toBeVisible();

    // 7. Route Details (Overview: 95 Km, 06:00 AM, 06:00 PM, Cauvery River)
    await expect(page.locator("h2:has-text('Mekedatu Trip: Overview')")).toBeVisible();
    await expect(page.locator("text=95 Km").first()).toBeVisible();
    await expect(page.locator("text=06:00 AM").first()).toBeVisible();
    await expect(page.locator("text=06:00 PM").first()).toBeVisible();
    await expect(page.locator("text=Cauvery").first()).toBeVisible();
    await expect(page.locator("text=About the Mekedatu One-Day Trip:")).toBeVisible();
    await expect(page.locator("text=Weekday departures require a minimum of 6 people.").first()).toBeVisible();

    // 8. Tour Plan (Itinerary preserves 06:30 AM pickup, and Safari Ride)
    await expect(page.locator("text=Tour Plan").first()).toBeVisible();
    await expect(page.locator("text=06:30 AM").first()).toBeVisible();
    await expect(page.locator("text=Safari Ride").first()).toBeVisible();
    await expect(page.locator("text=Visit Chunchi Falls.").first()).toBeVisible();

    // 9. Inclusions & Exclusions Tabs
    await expect(page.locator("h2:has-text('Inclusions & Exclusions')")).toBeVisible();
    await expect(page.locator("text=Mekedatu Falls Visit").first()).toBeVisible();
    await expect(page.locator("text=Chunchi Falls Visit").first()).toBeVisible();
    await expect(page.locator("text=Sangama Visit").first()).toBeVisible();
    await expect(page.locator("text=Permission Charges").first()).toBeVisible();

    // 10. Exclusions section is visible and contains 4 exclusions
    await expect(page.locator("text=What's Not Included")).toBeVisible();
    await expect(page.locator("text=Personal expenses (snacks, water, etc.)")).toBeVisible();
    await expect(page.locator("text=Coracle ride (depending on the water level)")).toBeVisible();
    await expect(page.locator("text=Any kind of insurance")).toBeVisible();
    await expect(page.locator("text=Anything not mentioned in the inclusions")).toBeVisible();

    // 11. Pickups with clickable Google Maps links
    const marathahalliLink = page.locator('a[href="https://maps.app.goo.gl/tMyYxDXYjKTCBqN39"]').first();
    await expect(marathahalliLink).toBeVisible();
    const silkBoardLink = page.locator('a[href="https://maps.app.goo.gl/ywtbQepvJZjod7DB6"]').first();
    await expect(silkBoardLink).toBeVisible();
    const btmLink = page.locator('a[href="https://maps.app.goo.gl/pJZzinYWDXBH5ckg8"]').first();
    await expect(btmLink).toBeVisible();
    const banashankariLink = page.locator('a[href="https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7"]').first();
    await expect(banashankariLink).toBeVisible();

    // 12. Dropping Point with Map link
    const dropLink = page.locator('a[href="https://maps.app.goo.gl/tMyYxDXYjKTCBqN39"]').last();
    await expect(dropLink).toBeVisible();

    // 13. NO "Excluded Pickup Points" section
    await expect(page.locator("text=excluded Pickup Points")).toHaveCount(0);
    await expect(page.locator("text=Excluded Pickup Points")).toHaveCount(0);

    // 14. Things to Carry (8 items)
    await expect(page.locator("text=Energy bars, dry fruits, etc.").first()).toBeVisible();
    await expect(page.locator("text=Extra pair of clothes for water activities").first()).toBeVisible();

    // 15. No Escape2Explore
    const bodyContent = await page.textContent("body");
    expect(bodyContent?.toLowerCase()).not.toContain("escape2explore");

    // Screenshot
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/mekedatu_desktop_full.png", fullPage: true });
  });

  test("Mobile: verifies responsive view for Mysore and Mekedatu", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });

    await page.goto("/one-day-trips/mysore-one-day-trip", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Mysore One Day Trip From Bangalore");
    await expect(page.locator("text=₹1,299").first()).toBeVisible();
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/mysore_mobile_full.png", fullPage: true });

    await page.goto("/one-day-trips/mekedatu-one-day-trip", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Mekedatu One Day Trip");
    await expect(page.locator("text=₹1,199").first()).toBeVisible();
    await page.screenshot({ path: "/home/bharathah/.gemini/antigravity-cli/brain/b813dab7-30d9-41a0-b770-3a912ecfd43a/screenshots/mekedatu_mobile_full.png", fullPage: true });
  });
});
