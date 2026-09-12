import { test, expect } from "@playwright/test";
import { allTrips, spiritualTrips } from "../data/trips";
import { DEFAULT_HERO_SLIDES } from "../lib/admin-cms";

test.describe("SANCHARI — Master Client Change Automated Test Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("1. Banner System: Banner 1 & Banner 3 active, Banner 2 inactive", async ({ page }) => {
    const banner1Src = "/images/banners/banner1.jpeg";
    const banner3Src = "/images/banners/banner3.png";
    const banner2Src = "/images/banners/banner2.jpeg";

    const banner1Active = DEFAULT_HERO_SLIDES.some((s) => s.src === banner1Src && s.isActive === true);
    const banner3Active = DEFAULT_HERO_SLIDES.some((s) => s.src === banner3Src && s.isActive === true);
    const banner2Inactive = DEFAULT_HERO_SLIDES.some((s) => s.src === banner2Src && s.isActive === false);

    expect(banner1Active).toBe(true);
    expect(banner3Active).toBe(true);
    expect(banner2Inactive).toBe(true);

    await page.goto("/");
    const heroCarousel = page.locator('[aria-roledescription="carousel"]');
    await expect(heroCarousel).toBeVisible();

    const banner1Img = heroCarousel.locator('img[src*="banner1"]');
    const banner3Img = heroCarousel.locator('img[src*="banner3"]');
    const banner2Img = heroCarousel.locator('img[src*="banner2"]');

    await expect(banner1Img).toBeAttached();
    await expect(banner3Img).toBeAttached();
    await expect(banner2Img).toHaveCount(0);
  });

  test("2. Homepage Package Sections: Strict non-negotiable order with Spiritual and Sunrise Treks", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const sectionHeadings = await page.$$eval("section h2", (elements) =>
      elements.map((el) => el.textContent?.trim() || "")
    );

    const upcomingIdx = sectionHeadings.findIndex((h) => h.includes("Upcoming Departures") || h.includes("Departures"));
    const spiritualIdx = sectionHeadings.findIndex((h) => h === "Spiritual One Day Trips");
    const sunriseIdx = sectionHeadings.findIndex((h) => h === "Sunrise Treks");
    const oneDayIdx = sectionHeadings.findIndex((h) => h === "One Day Trips");
    const twoDayIdx = sectionHeadings.findIndex((h) => h === "Two Day Trips");
    const threeDayIdx = sectionHeadings.findIndex((h) => h === "Three Day Trips");

    expect(upcomingIdx).toBeGreaterThan(-1);
    expect(spiritualIdx).toBeGreaterThan(-1);
    expect(sunriseIdx).toBeGreaterThan(-1);
    expect(oneDayIdx).toBeGreaterThan(-1);
    expect(twoDayIdx).toBeGreaterThan(-1);
    expect(threeDayIdx).toBeGreaterThan(-1);

    // 1. UPCOMING DEPARTURES
    // 2. SPIRITUAL ONE DAY TRIPS
    // 3. SUNRISE TREKS
    // 4. ONE DAY TRIPS
    // 5. TWO DAY TRIPS
    // 6. THREE DAY TRIPS
    expect(upcomingIdx).toBeLessThan(spiritualIdx);
    expect(spiritualIdx).toBeLessThan(sunriseIdx);
    expect(sunriseIdx).toBeLessThan(oneDayIdx);
    expect(oneDayIdx).toBeLessThan(twoDayIdx);
    expect(twoDayIdx).toBeLessThan(threeDayIdx);

    // Spiritual immediately follows Upcoming Departures
    expect(spiritualIdx).toBe(upcomingIdx + 1);

    // Sunrise Treks immediately follows Spiritual One Day Trips
    expect(sunriseIdx).toBe(spiritualIdx + 1);

    // One Day Trips immediately follows Sunrise Treks
    expect(oneDayIdx).toBe(sunriseIdx + 1);
  });

  test("3. Spiritual One Day Trips: Standalone section with exactly 3 approved packages", async ({ page }) => {
    expect(spiritualTrips.length).toBe(3);

    const kotilingeshwara = spiritualTrips.find((t) => t.id === "kotilingeshwara-temple");
    const adiyogiLepakshi = spiritualTrips.find((t) => t.id === "adiyogi-lepakshi-temple");
    const melukoteMysore = spiritualTrips.find((t) => t.id === "melukote-mysore-one-day");

    expect(kotilingeshwara).toBeDefined();
    expect(kotilingeshwara?.price).toBe(1199);
    expect(kotilingeshwara?.originalPrice).toBe(1699);

    expect(adiyogiLepakshi).toBeDefined();
    expect(adiyogiLepakshi?.price).toBe(1399);
    expect(adiyogiLepakshi?.originalPrice).toBe(1899);

    expect(melukoteMysore).toBeDefined();
    expect(melukoteMysore?.price).toBe(1299);
    expect(melukoteMysore?.originalPrice).toBe(1799);

    await page.goto("/");
    const spiritualSection = page.locator("section#spiritual-one-day");
    await expect(spiritualSection).toBeVisible();

    const titlesInDom = await spiritualSection.locator("h3").allTextContents();
    expect(titlesInDom.some((t) => t.includes("Kotilingeshwara"))).toBe(true);
    expect(titlesInDom.some((t) => t.includes("Adiyogi and Lepakshi"))).toBe(true);
    expect(titlesInDom.some((t) => t.includes("Melukote and Mysore"))).toBe(true);
  });

  test("4. 23 Package Catalogue & Pricing Rules Preserved", async () => {
    expect(allTrips.length).toBe(23);

    const validPrices = [1199, 1299, 1399, 3999, 4199, 4999, 5999];
    for (const trip of allTrips) {
      expect(validPrices).toContain(trip.price);
      expect(trip.originalPrice).toBe(trip.price + 500);
    }
  });

  test("5. Admin CMS Endpoints: Banners, Homepage, Settings, Trips", async ({ page }) => {
    const loginRes = await page.request.post("/api/v1/admin/login", {
      data: {
        email: "admin@sanchari.in",
        password: "AdminSecretPass2026!",
      },
    });
    expect(loginRes.status()).toBe(200);

    const authHeaders = {
      Cookie: loginRes.headers()["set-cookie"] || "",
    };

    // Banners API
    const bannersRes = await page.request.get("/api/v1/admin/banners", { headers: authHeaders });
    expect(bannersRes.status()).toBe(200);
    const bannersData = await bannersRes.json();
    expect(bannersData.heroBanners.length).toBeGreaterThanOrEqual(2);

    // Homepage Sections API
    const homepageRes = await page.request.get("/api/v1/admin/homepage", { headers: authHeaders });
    expect(homepageRes.status()).toBe(200);
    const homepageData = await homepageRes.json();
    expect(homepageData.sections.length).toBeGreaterThanOrEqual(5);

    // Settings API
    const settingsRes = await page.request.get("/api/v1/admin/settings", { headers: authHeaders });
    expect(settingsRes.status()).toBe(200);
    const settingsData = await settingsRes.json();
    expect(settingsData.settings.siteLogo).toBeDefined();

    // Trips API
    const tripsRes = await page.request.get("/api/v1/admin/trips", { headers: authHeaders });
    expect(tripsRes.status()).toBe(200);
    const tripsData = await tripsRes.json();
    expect(tripsData.trips.length).toBe(23);
  });

  test("6. Explore by Travel Style: Exactly 5 cards in order with proper titles and links", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const exploreSection = page.locator("section", { hasText: "Explore by Travel Style" });
    await expect(exploreSection).toBeVisible();

    const categoryCardTitles = await exploreSection.locator("h3").allTextContents();
    expect(categoryCardTitles).toHaveLength(5);
    expect(categoryCardTitles[0]).toBe("One Day Trips");
    expect(categoryCardTitles[1]).toBe("Spiritual One Day Trips");
    expect(categoryCardTitles[2]).toBe("Two Day Trips");
    expect(categoryCardTitles[3]).toBe("Three Day Trips");
    expect(categoryCardTitles[4]).toBe("Sunrise Treks");

    const taglines = await exploreSection.locator("span.text-sanchari-gold").allTextContents();
    expect(taglines.some((t) => t.includes("SPIRITUAL ONE DAY"))).toBe(true);

    const spiritualCardLink = exploreSection.locator('a[href*="spiritual"]');
    await expect(spiritualCardLink).toBeVisible();
  });

  test("7. Spiritual One Day Trips: Exists BOTH in Explore by Travel Style and as standalone section", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    // 1. In Explore by Travel Style
    const exploreSection = page.locator("section", { hasText: "Explore by Travel Style" });
    await expect(exploreSection.locator("h3", { hasText: "Spiritual One Day Trips" })).toBeVisible();

    // 2. Standalone Package Section with 3 packages
    const standaloneSection = page.locator("section#spiritual-one-day");
    await expect(standaloneSection).toBeVisible();
    await expect(standaloneSection.locator("h2")).toHaveText("Spiritual One Day Trips");

    const packageCards = standaloneSection.locator('[data-testid="spiritual-package-card"]');
    const count = await packageCards.count();
    expect(count).toBe(3);
  });
});
