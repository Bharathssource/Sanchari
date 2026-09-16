import { test, expect } from "@playwright/test";
import path from "path";

const ALL_VIEWPORTS = [
  { width: 320, height: 800, name: "320x800_narrow_mobile" },
  { width: 360, height: 800, name: "360x800_mobile" },
  { width: 375, height: 812, name: "375x812_iphone_x" },
  { width: 390, height: 844, name: "390x844_iphone_12" },
  { width: 393, height: 851, name: "393x851_pixel_7" },
  { width: 430, height: 932, name: "430x932_iphone_pro_max" },
  { width: 480, height: 900, name: "480x900_large_mobile" },
  { width: 768, height: 1024, name: "768x1024_tablet" },
  { width: 1024, height: 1366, name: "1024x1366_ipad_pro" },
  { width: 1280, height: 800, name: "1280x800_laptop" },
  { width: 1440, height: 900, name: "1440x900_desktop" },
  { width: 1920, height: 1080, name: "1920x1080_full_hd" },
];

test.describe("SANCHARI — Master Engineering & Client Acceptance Audit", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
      window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
    });
  });

  test("1. One Day Trips Listing: All=8, One Day=5, Spiritual=3", async ({ page }) => {
    await page.goto("/one-day-trips");
    await page.waitForLoadState("domcontentloaded");

    // Category tabs: All (8), One Day (5), Spiritual (3)
    const allTripsCount = page.locator("button[data-filter-tab='all']:visible").first();
    await expect(allTripsCount).toContainText("8");

    const oneDayTripsCount = page.locator("button[data-filter-tab='standard']:visible").first();
    await expect(oneDayTripsCount).toContainText("5");

    const spiritualTripsCount = page.locator("button[data-filter-tab='spiritual']:visible").first();
    await expect(spiritualTripsCount).toContainText("3");

    // In default view, all 8 are shown
    const visibleH3s = await page.locator("h3:visible").allTextContents();
    const tripTitles = visibleH3s.filter((t) =>
      ["Adiyogi & Nandhi", "Hogenakkal", "Shivanasamudra", "Mysore One Day", "Mekedatu", "Kotilingeshwara", "Adiyogi and Lepakshi", "Melukote and Mysore"].some((sub) => t.includes(sub))
    );
    expect(tripTitles.length).toBe(8);

    // Switch to Standard One Day
    await oneDayTripsCount.click();
    const standardVisible = await page.locator("h3:visible").allTextContents();
    const filteredStandard = standardVisible.filter((t) =>
      ["Adiyogi & Nandhi", "Hogenakkal", "Shivanasamudra", "Mysore One Day", "Mekedatu"].some((sub) => t.includes(sub))
    );
    expect(filteredStandard.length).toBe(5);

    // Switch to Spiritual One Day
    await spiritualTripsCount.click();
    const spiritualVisible = await page.locator("h3:visible").allTextContents();
    const filteredSpiritual = spiritualVisible.filter((t) =>
      ["Kotilingeshwara", "Adiyogi and Lepakshi", "Melukote and Mysore"].some((sub) => t.includes(sub))
    );
    expect(filteredSpiritual.length).toBe(3);
  });

  test("2. Dedicated Spiritual One Day Page: exactly 3 packages with correct prices & links", async ({ page }) => {
    const response = await page.goto("/spiritual-one-day-trips");
    expect(response?.status()).toBe(200);
    await page.waitForLoadState("domcontentloaded");

    const h1 = page.locator("h1");
    await expect(h1).toContainText("Spiritual One Day Trips Packages");

    // Package cards (visible h3s)
    const visibleH3s = await page.locator("h3:visible").allTextContents();
    const spiritualPackages = visibleH3s.filter((t) =>
      t.includes("Kotilingeshwara") || t.includes("Adiyogi and Lepakshi") || t.includes("Melukote and Mysore")
    );
    expect(spiritualPackages.length).toBe(3);

    // Verify Kotilingeshwara Temple: ₹1,199 / ₹1,699
    const kotilingeshwaraCard = page.locator("div", { has: page.locator("h3:has-text('Kotilingeshwara')") }).first();
    await expect(kotilingeshwaraCard).toContainText("₹1,199");
    await expect(kotilingeshwaraCard).toContainText("₹1,699");

    // Verify Adiyogi and Lepakshi: ₹1,399 / ₹1,899
    const adiyogiCard = page.locator("div", { has: page.locator("h3:has-text('Adiyogi and Lepakshi')") }).first();
    await expect(adiyogiCard).toContainText("₹1,399");
    await expect(adiyogiCard).toContainText("₹1,899");

    // Verify Melukote and Mysore: ₹1,299 / ₹1,799
    const melukoteCard = page.locator("div", { has: page.locator("h3:has-text('Melukote and Mysore')") }).first();
    await expect(melukoteCard).toContainText("₹1,299");
    await expect(melukoteCard).toContainText("₹1,799");

    // Check detail links work
    const links = await page.$$eval("a[href*='/one-day-trips/']", (els) => els.map((e) => e.getAttribute("href")));
    expect(links.some((l) => l?.includes("kotilingeshwara"))).toBe(true);
    expect(links.some((l) => l?.includes("adiyogi-lepakshi"))).toBe(true);
    expect(links.some((l) => l?.includes("melukote-mysore"))).toBe(true);
  });

  test("3. Homepage Main Banner Slider: Banner 1 & 3 only, no Banner 2, no arrow buttons, auto-slides every 5s", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const carousel = page.locator('[aria-roledescription="carousel"]');
    await expect(carousel).toBeVisible();

    // Verify Banner 1 and Banner 3 present, Banner 2 absent
    const banner1 = carousel.locator('img[src*="banner1"]');
    const banner3 = carousel.locator('img[src*="banner3"]');
    const banner2 = carousel.locator('img[src*="banner2"]');

    await expect(banner1).toBeAttached();
    await expect(banner3).toBeAttached();
    await expect(banner2).toHaveCount(0);

    // Verify left/right arrow buttons removed
    const prevBtn = carousel.locator('button[aria-label="Previous Banner Slide"]');
    const nextBtn = carousel.locator('button[aria-label="Next Banner Slide"]');
    await expect(prevBtn).toHaveCount(0);
    await expect(nextBtn).toHaveCount(0);

    // Indicator dots are present
    const indicatorDots = carousel.locator('div[role="tablist"] button[role="tab"]');
    await expect(indicatorDots).toHaveCount(2);

    // Verify initial slide is Slide 1
    const slide1 = carousel.locator('[aria-label*="Slide 1 of 2"]');
    await expect(slide1).toHaveClass(/opacity-100/);

    // Wait for 5-second transition
    await page.waitForTimeout(5500);

    // Verify slide 2 is now active
    const slide2 = carousel.locator('[aria-label*="Slide 2 of 2"]');
    await expect(slide2).toHaveClass(/opacity-100/);
  });

test("4. Logo Click & Preview Integrity: clicking logo maintains selected preview variant", async ({ page }) => {
    // Normal visit: Logo 3 (client-approved default)
    await page.goto("/");
    const navLogoImg = page.locator('header img[alt*="Official Logo"]').first();
    await expect(navLogoImg).toBeVisible();
    const defaultSrc = await navLogoImg.getAttribute("src");
    expect(defaultSrc).toContain("logo-option-3.png");

    const brandLinkDefault = page.locator('header a:has(img[alt*="Official Logo"])').first();
    await expect(brandLinkDefault).toHaveAttribute("href", "/");

    // Visit with ?preview_logo=2
    await page.goto("/?preview_logo=2");
    const logo2Img = page.locator('header img[alt*="Official Logo"]').first();
    await expect(logo2Img).toBeVisible();
    const src2 = await logo2Img.getAttribute("src");
    expect(src2).toContain("logo-option-2.png");

    const brandLink2 = page.locator('header a:has(img[alt*="Official Logo"])').first();
    await expect(brandLink2).toHaveAttribute("href", "/?preview_logo=2");

    // Click logo on ?preview_logo=2 -> still on ?preview_logo=2!
    await brandLink2.click();
    await expect(page).toHaveURL(/\/\?preview_logo=2/);

    // Visit with ?preview_logo=3
    await page.goto("/?preview_logo=3");
    const logo3Img = page.locator('header img[alt*="Official Logo"]').first();
    await expect(logo3Img).toBeVisible();
    const src3 = await logo3Img.getAttribute("src");
    expect(src3).toContain("logo-option-3.png");

    const brandLink3 = page.locator('header a:has(img[alt*="Official Logo"])').first();
    await expect(brandLink3).toHaveAttribute("href", "/?preview_logo=3");

    // Click logo on ?preview_logo=3 -> still on ?preview_logo=3!
    await brandLink3.click();
    await expect(page).toHaveURL(/\/\?preview_logo=3/);
  });

  for (const vp of ALL_VIEWPORTS) {
    test(`5. Responsive Zero Overflow: ${vp.name} (${vp.width}px)`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      // Test 1: Homepage
      await page.goto("/");
      await page.waitForLoadState("domcontentloaded");
      let overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `Horizontal overflow on Homepage at ${vp.name}`).toBe(false);

      // Test 2: One Day Trips
      await page.goto("/one-day-trips");
      await page.waitForLoadState("domcontentloaded");
      overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `Horizontal overflow on One Day Trips at ${vp.name}`).toBe(false);

      // Verify category pills and filter button are visible and usable on One Day Trips
      if (vp.width <= 480) {
        const filterBtn = page.locator('button:has-text("FILTER")').first();
        await expect(filterBtn).toBeVisible();
        const allTab = page.locator('button:has-text("All (8)")').first();
        await expect(allTab).toBeVisible();
      }

      // Test 3: Dedicated Spiritual Page
      await page.goto("/spiritual-one-day-trips");
      await page.waitForLoadState("domcontentloaded");
      overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow, `Horizontal overflow on Spiritual One Day Trips at ${vp.name}`).toBe(false);

      // Capture screenshots for artifacts at key viewports (320px, 393px, 1440px)
      if (vp.width === 320 || vp.width === 393 || vp.width === 1440) {
        const artifactDir = "/home/bharathah/.gemini/antigravity-cli/brain/2feb2017-a346-43bd-9531-d88f3769861f";
        await page.screenshot({ path: path.join(artifactDir, `one_day_trips_${vp.width}px.png`) });
        await page.goto("/spiritual-one-day-trips");
        await page.screenshot({ path: path.join(artifactDir, `spiritual_one_day_${vp.width}px.png`) });
      }
    });
  }
});
