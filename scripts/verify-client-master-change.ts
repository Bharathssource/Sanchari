import { chromium } from "@playwright/test";
import { allTrips, spiritualTrips, sunriseTrips } from "../data/trips";
import { DEFAULT_HOMEPAGE_SECTIONS, DEFAULT_HERO_SLIDES } from "../lib/admin-cms";

const BASE_URL = "http://localhost:3000";

const VIEWPORTS = [
  { width: 320, height: 568, name: "320x568" },
  { width: 360, height: 800, name: "360x800" },
  { width: 375, height: 667, name: "375x667" },
  { width: 390, height: 844, name: "390x844" },
  { width: 393, height: 851, name: "393x851" },
  { width: 412, height: 915, name: "412x915" },
  { width: 430, height: 932, name: "430x932" },
  { width: 768, height: 1024, name: "768x1024" },
  { width: 820, height: 1180, name: "820x1180" },
  { width: 834, height: 1194, name: "834x1194" },
  { width: 1024, height: 1366, name: "1024x1366" },
  { width: 1280, height: 720, name: "1280x720" },
  { width: 1280, height: 800, name: "1280x800" },
  { width: 1366, height: 768, name: "1366x768" },
  { width: 1440, height: 900, name: "1440x900" },
  { width: 1536, height: 864, name: "1536x864" },
  { width: 1600, height: 900, name: "1600x900" },
  { width: 1920, height: 1080, name: "1920x1080" },
];

async function main() {
  console.log("===============================================================");
  console.log("🌿 SANCHARI — MASTER CLIENT CHANGE VERIFICATION SUITE");
  console.log("===============================================================\n");

  const results: { name: string; status: "PASS" | "FAIL"; details: string }[] = [];

  function record(name: string, status: "PASS" | "FAIL", details: string) {
    results.push({ name, status, details });
    console.log(`[${status}] ${name} - ${details}`);
  }

  // 1. CATALOGUE VERIFICATION
  if (allTrips.length === 23) {
    record("Catalogue Count", "PASS", "Total packages is exactly 23");
  } else {
    record("Catalogue Count", "FAIL", `Expected 23 packages, found ${allTrips.length}`);
  }

  // 2. SPIRITUAL PACKAGES
  const spiritualTitles = spiritualTrips.map((t) => t.title);
  const expectedSpiritual = [
    "Kotilingeshwara Temple One Day Trip",
    "Adiyogi and Lepakshi Temple One Day",
    "Melukote and Mysore One Day",
  ];
  const spiritualMatch =
    spiritualTrips.length === 3 &&
    expectedSpiritual.every((t) => spiritualTitles.includes(t));

  if (spiritualMatch) {
    record("Spiritual Packages 3/3", "PASS", `Exactly 3 packages: ${spiritualTitles.join(", ")}`);
  } else {
    record("Spiritual Packages 3/3", "FAIL", `Mismatch in spiritual packages: ${spiritualTitles.join(", ")}`);
  }

  // Check prices of spiritual packages
  const kotilingeshwara = spiritualTrips.find((t) => t.title.includes("Kotilingeshwara"));
  const adiyogiLepakshi = spiritualTrips.find((t) => t.title.includes("Adiyogi and Lepakshi"));
  const melukoteMysore = spiritualTrips.find((t) => t.title.includes("Melukote"));

  const pricesCorrect =
    kotilingeshwara?.price === 1199 &&
    adiyogiLepakshi?.price === 1399 &&
    melukoteMysore?.price === 1299;

  if (pricesCorrect) {
    record("Spiritual Package Prices", "PASS", "Kotilingeshwara ₹1199, Adiyogi ₹1399, Melukote ₹1299");
  } else {
    record("Spiritual Package Prices", "FAIL", "One or more spiritual package prices do not match approved pricing");
  }

  // 3. HOGENAKKAL SPECIAL RULE
  const hogenakkal = allTrips.find((t) => t.slug === "hogenakkal-falls-coracle-ride" || t.title.includes("Hogenakkal"));
  if (hogenakkal && hogenakkal.price === 1199 && hogenakkal.originalPrice === 1699) {
    record("Hogenakkal Special Price Rule", "PASS", "Base selling price ₹1199, struck price ₹1699, ₹500 coracle separate");
  } else {
    record("Hogenakkal Special Price Rule", "FAIL", `Hogenakkal pricing mismatch: ${JSON.stringify(hogenakkal)}`);
  }

  // 4. SUNRISE MINIMUM 10 PEOPLE RULE
  const sunriseNoteCheck = sunriseTrips.every((t) =>
    t.notes?.some((n) => n.includes("minimum group of 10 people"))
  );
  if (sunriseNoteCheck) {
    record("Sunrise Weekday Note Rule", "PASS", "Minimum group of 10 people for weekday departures preserved");
  } else {
    record("Sunrise Weekday Note Rule", "FAIL", "Sunrise weekday note missing or altered");
  }

  // 5. BANNER ASSETS CHECK
  const banner1Src = "/images/banners/banner1.jpeg";
  const banner3Src = "/images/banners/banner3.png";
  const banner2Src = "/images/banners/banner2.jpeg";

  const banner1Active = DEFAULT_HERO_SLIDES.some((s) => s.src === banner1Src && s.isActive === true);
  const banner3Active = DEFAULT_HERO_SLIDES.some((s) => s.src === banner3Src && s.isActive === true);
  const banner2Inactive = DEFAULT_HERO_SLIDES.some((s) => s.src === banner2Src && s.isActive === false);

  if (banner1Active && banner3Active && banner2Inactive) {
    record("Banner Active/Inactive States", "PASS", "Banner 1 active, Banner 3 active, Banner 2 inactive");
  } else {
    record("Banner Active/Inactive States", "FAIL", `Banner states: B1=${banner1Active}, B3=${banner3Active}, B2_inactive=${banner2Inactive}`);
  }

  // 6. HOMEPAGE PACKAGE SECTIONS ORDER IN CMS
  const pkgSectionIds = DEFAULT_HOMEPAGE_SECTIONS
    .filter((s) => ["upcoming", "spiritual_one_day", "one_day", "two_day", "three_day"].includes(s.id))
    .sort((a, b) => a.order - b.order)
    .map((s) => s.id);

  const expectedPkgOrder = ["upcoming", "spiritual_one_day", "one_day", "two_day", "three_day"];
  const pkgOrderMatch = JSON.stringify(pkgSectionIds) === JSON.stringify(expectedPkgOrder);

  if (pkgOrderMatch) {
    record("CMS Default Package Sections Order", "PASS", "1. Upcoming -> 2. Spiritual -> 3. One Day -> 4. Two Day -> 5. Three Day");
  } else {
    record("CMS Default Package Sections Order", "FAIL", `Found order: ${pkgSectionIds.join(", ")}`);
  }

  // 7. BROWSER TESTS (PLAYWRIGHT)
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  try {
    console.log("\n--- Testing Live Homepage in Headless Browser ---");
    await page.goto(BASE_URL, { waitUntil: "networkidle" });

    // Check Banner Slider
    const bannerCarousel = await page.$('[aria-roledescription="carousel"]');
    if (bannerCarousel) {
      record("Banner Carousel Element", "PASS", "Found carousel with proper ARIA attributes");
    } else {
      record("Banner Carousel Element", "FAIL", "Carousel container not found");
    }

    // Check Banner images in DOM
    const banner1Img = await page.$(`img[src*="banner1"]`);
    const banner3Img = await page.$(`img[src*="banner3"]`);
    const banner2InHero = await page.$(`[aria-roledescription="carousel"] img[src*="banner2"]`);

    if (banner1Img && banner3Img && !banner2InHero) {
      record("DOM Banner Images", "PASS", "Banner 1 and Banner 3 in DOM, Banner 2 NOT in hero slider");
    } else {
      record("DOM Banner Images", "FAIL", `B1=${Boolean(banner1Img)}, B3=${Boolean(banner3Img)}, B2_in_hero=${Boolean(banner2InHero)}`);
    }

    // Check Package Sections in Homepage DOM in exact visual order
    const sectionHeadings = await page.$$eval("section h2", (elements) =>
      elements.map((el) => el.textContent?.trim() || "")
    );

    console.log("Found homepage section headings:", sectionHeadings);

    const upcomingIdx = sectionHeadings.findIndex((h) => h.includes("Upcoming Departures") || h.includes("Departures"));
    const spiritualIdx = sectionHeadings.findIndex((h) => h === "Spiritual One Day Trips");
    const oneDayIdx = sectionHeadings.findIndex((h) => h === "One Day Trips");
    const twoDayIdx = sectionHeadings.findIndex((h) => h === "Two Day Trips");
    const threeDayIdx = sectionHeadings.findIndex((h) => h === "Three Day Trips");

    const orderValid =
      upcomingIdx !== -1 &&
      spiritualIdx !== -1 &&
      oneDayIdx !== -1 &&
      twoDayIdx !== -1 &&
      threeDayIdx !== -1 &&
      upcomingIdx < spiritualIdx &&
      spiritualIdx < oneDayIdx &&
      oneDayIdx < twoDayIdx &&
      twoDayIdx < threeDayIdx;

    if (orderValid) {
      record(
        "DOM Package Section Order",
        "PASS",
        `Order verified: Upcoming (#${upcomingIdx}) < Spiritual (#${spiritualIdx}) < OneDay (#${oneDayIdx}) < TwoDay (#${twoDayIdx}) < ThreeDay (#${threeDayIdx})`
      );
    } else {
      record(
        "DOM Package Section Order",
        "FAIL",
        `Order failed: upcoming=${upcomingIdx}, spiritual=${spiritualIdx}, oneDay=${oneDayIdx}, twoDay=${twoDayIdx}, threeDay=${threeDayIdx}`
      );
    }

    const spiritualImmediatelyFollowsUpcoming = spiritualIdx === upcomingIdx + 1;
    if (spiritualImmediatelyFollowsUpcoming) {
      record("Spiritual Immediately Follows Upcoming", "PASS", `Spiritual is directly after Upcoming (#${upcomingIdx} -> #${spiritualIdx})`);
    } else {
      record("Spiritual Immediately Follows Upcoming", "FAIL", `Gap between Upcoming and Spiritual: ${upcomingIdx} to ${spiritualIdx}`);
    }

    const spiritualSeparateFromOneDay = spiritualIdx !== oneDayIdx && Math.abs(oneDayIdx - spiritualIdx) === 1;
    if (spiritualSeparateFromOneDay) {
      record("Spiritual Separate From One Day", "PASS", `Spiritual (#${spiritualIdx}) is distinct and directly precedes One Day (#${oneDayIdx})`);
    } else {
      record("Spiritual Separate From One Day", "FAIL", `Spiritual and One Day order relationship: spiritual=${spiritualIdx}, oneDay=${oneDayIdx}`);
    }

    // Verify 3 packages in Spiritual section
    const spiritualSection = page.locator("section", { hasText: "Spiritual One Day Trips" });
    const spiritualTitlesInDom = await spiritualSection.locator("h3").allTextContents();
    console.log("Spiritual trips found in DOM:", spiritualTitlesInDom);

    const hasAll3SpiritualTitles = expectedSpiritual.every((title) =>
      spiritualTitlesInDom.some((domTitle) => domTitle.toLowerCase().includes(title.toLowerCase().slice(0, 15)))
    );

    if (hasAll3SpiritualTitles && spiritualTitlesInDom.length >= 3) {
      record("DOM Spiritual Section Package Cards", "PASS", `Found all 3 spiritual trips: ${spiritualTitlesInDom.join(", ")}`);
    } else {
      record("DOM Spiritual Section Package Cards", "FAIL", `Found titles: ${spiritualTitlesInDom.join(", ")}`);
    }

    // Verify Forbidden Content is absent
    const forbiddenPatterns = [
      "Popular Destinations",
      "Sanchari Gallery",
      "Adventure Statistics",
      "Why Sanchari",
      "Why Choose Us",
      "Frequently Asked Questions",
      "Travel Blog",
      "Customer Reviews",
      "Testimonials",
    ];

    let forbiddenFound = false;
    for (const pattern of forbiddenPatterns) {
      const match = await page.locator(`text="${pattern}"`).count();
      if (match > 0) {
        forbiddenFound = true;
        record(`Forbidden Content: ${pattern}`, "FAIL", `Found on homepage`);
      }
    }
    if (!forbiddenFound) {
      record("Forbidden Content Check", "PASS", "All forbidden content completely absent from homepage");
    }

    // 8. RESPONSIVE HORIZONTAL OVERFLOW CHECK ACROSS 18 VIEWPORTS
    console.log("\n--- Testing Responsive Viewports & Horizontal Overflow ---");
    let allViewportsPassed = true;
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(100);

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      if (hasOverflow) {
        allViewportsPassed = false;
        record(`Responsive ${vp.name}`, "FAIL", `Horizontal overflow detected! scrollWidth > innerWidth`);
      }
    }

    if (allViewportsPassed) {
      record("Responsive QA Across All 18 Viewports", "PASS", "Zero horizontal overflow from 320px to 1920px");
    }

    // 9. ADMIN PANEL VERIFICATION
    console.log("\n--- Testing Admin Panel CMS APIs & Pages ---");

    // Check Admin Banners API
    const bannersRes = await page.request.get(`${BASE_URL}/api/v1/admin/banners`);
    if (bannersRes.status() === 401) {
      record("Admin Banners API Auth Protected", "PASS", "Returns HTTP 401 when unauthenticated");
    } else {
      record("Admin Banners API Auth Protected", "FAIL", `Expected 401, got ${bannersRes.status()}`);
    }

    // Log in as Admin to test CMS routes
    const loginRes = await page.request.post(`${BASE_URL}/api/v1/admin/login`, {
      data: {
        email: "admin@sanchari.in",
        password: "AdminSecretPass2026!",
      },
    });

    if (loginRes.status() === 200) {
      record("Admin Login Authentication", "PASS", "Authenticated successfully as Lead Administrator");

      const authHeaders = {
        Cookie: loginRes.headers()["set-cookie"] || "",
      };

      // Test Admin Banners API with Auth
      const authedBannersRes = await page.request.get(`${BASE_URL}/api/v1/admin/banners`, {
        headers: authHeaders,
      });
      const bannersData = await authedBannersRes.json();
      if (bannersData.heroBanners && bannersData.heroBanners.length >= 2) {
        record("Admin Banners CMS API", "PASS", `Returned ${bannersData.heroBanners.length} hero banner slides`);
      } else {
        record("Admin Banners CMS API", "FAIL", `heroBanners missing or empty: ${JSON.stringify(bannersData)}`);
      }

      // Test Admin Homepage API with Auth
      const authedHomepageRes = await page.request.get(`${BASE_URL}/api/v1/admin/homepage`, {
        headers: authHeaders,
      });
      const homepageData = await authedHomepageRes.json();
      if (homepageData.sections && homepageData.sections.length >= 5) {
        record("Admin Homepage Sections CMS API", "PASS", `Returned ${homepageData.sections.length} sections for ordering`);
      } else {
        record("Admin Homepage Sections CMS API", "FAIL", `sections missing or empty: ${JSON.stringify(homepageData)}`);
      }

      // Test Admin Settings API with Auth
      const authedSettingsRes = await page.request.get(`${BASE_URL}/api/v1/admin/settings`, {
        headers: authHeaders,
      });
      const settingsData = await authedSettingsRes.json();
      if (settingsData.settings && settingsData.settings.siteLogo) {
        record("Admin Settings Branding CMS API", "PASS", `siteLogo: ${settingsData.settings.siteLogo}`);
      } else {
        record("Admin Settings Branding CMS API", "FAIL", `siteLogo missing in settings: ${JSON.stringify(settingsData)}`);
      }

      // Test Admin Trips API with Auth
      const authedTripsRes = await page.request.get(`${BASE_URL}/api/v1/admin/trips`, {
        headers: authHeaders,
      });
      const tripsData = await authedTripsRes.json();
      const spiritualInTrips = tripsData.trips?.filter((t: { categoryId?: string; category?: { title?: string } }) =>
        t.categoryId === "spiritual-one-day" || t.category?.title === "Spiritual One Day Trips"
      );
      if (spiritualInTrips && spiritualInTrips.length === 3) {
        record("Admin Trips Spiritual Classification", "PASS", `All 3 spiritual trips classified under spiritual-one-day category`);
      } else {
        record("Admin Trips Spiritual Classification", "FAIL", `Expected 3 spiritual trips in CMS, found ${spiritualInTrips?.length}`);
      }
    } else {
      record("Admin Login Authentication", "FAIL", `Login failed with status ${loginRes.status()}`);
    }

  } catch (err) {
    console.error("Test execution error:", err);
    record("Test Suite Execution", "FAIL", String(err));
  } finally {
    await browser.close();
  }

  console.log("\n===============================================================");
  console.log("🌿 SANCHARI — TEST SUMMARY");
  console.log("===============================================================");
  const total = results.length;
  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;
  console.log(`TOTAL TESTS: ${total} | PASSED: ${passed} | FAILED: ${failed}`);

  if (failed > 0) {
    console.log("\nFAILED TESTS:");
    results.filter((r) => r.status === "FAIL").forEach((r) => console.log(`- ${r.name}: ${r.details}`));
    process.exit(1);
  } else {
    console.log("\n🎉 ALL TESTS PASSED SUCCESSFULLY!");
    process.exit(0);
  }
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
