import { test, expect } from "@playwright/test";
import { allTrips } from "../data/trips";
import { siteConfig, getPackageWhatsAppUrl, getGeneralWhatsAppUrl } from "../data/site-config";

test.describe("SANCHARI — Client Zero-Technical-Understanding Admin/CMS Acceptance Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("1. Route Protection: Unauthorized access to /admin redirects to /admin/login", async ({ page }) => {
    await page.goto("/admin");
    await page.waitForURL((url) => url.pathname === "/admin/login", { timeout: 10000 });
    expect(page.url()).toContain("/admin/login");

    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    const loginButton = page.getByRole("button", { name: /Log In|Sign In/i }).first();

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
    await expect(loginButton).toBeVisible();
  });

  test("2. Admin Login Interface: Brand, clear labels, zero technical jargon", async ({ page }) => {
    await page.goto("/admin/login");
    const heading = page.locator("h1");
    await expect(heading).toBeVisible();
    await expect(heading).toHaveText(/Admin Portal/i);

    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passwordInput = page.locator('input[type="password"], input[name="password"]').first();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
  });

  test("3. Package Catalogue Integrity: Exactly 23 approved packages in strict order", async () => {
    expect(allTrips.length).toBe(23);

    // Verify critical package 4 and package 8 names
    expect(allTrips[3].title).toBe("Mysore One Day Trip");
    expect(allTrips[3].slug).toBe("mysore-one-day-trip");
    expect(allTrips[3].price).toBe(1299);
    expect(allTrips[3].originalPrice).toBe(1799);

    expect(allTrips[7].title).toBe("Melukote and Mysore One Day");
    expect(allTrips[7].slug).toBe("melukote-mysore-one-day");
    expect(allTrips[7].price).toBe(1299);
    expect(allTrips[7].originalPrice).toBe(1799);

    // Verify struck price rule: originalPrice === price + 500 for all packages
    for (const trip of allTrips) {
      expect(trip.originalPrice).toBe(trip.price + 500);
    }
  });

  test("4. Hogenakkal Special Pricing & Coracle Notice Rule", async ({ page }) => {
    const hogenakkal = allTrips.find((t) => t.id === "hogenakkal-falls-coracle-ride");
    expect(hogenakkal).toBeDefined();
    expect(hogenakkal?.price).toBe(1199);
    expect(hogenakkal?.originalPrice).toBe(1699);
    expect(hogenakkal?.additionalChargeNotice).toContain("₹500 additional charge applies for the coracle ride.");

    // Check detail page
    await page.goto("/one-day-trips/hogenakkal-falls-coracle-ride");
    const content = await page.evaluate(() => document.body.innerText);
    expect(content).toContain("₹1,199");
    expect(content).toContain("₹1,699");
    expect(content).toContain("₹500 additional charge applies for the coracle ride");

    // Verify WhatsApp URL generation contains coracle notice
    const whatsappUrl = getPackageWhatsAppUrl("Hogenakkal Falls Trip With Coracle Ride", "booking");
    expect(whatsappUrl).toContain(encodeURIComponent("₹500 additional charge applies for the coracle ride"));
  });

  test("5. Sunrise Treks Weekday Note on ONLY the 5 approved sunrise treks", async ({ page }) => {
    const SUNRISE_IDS = [
      "nandi-hills-trek",
      "skandagiri-sunrise-trek",
      "savandurga-sunrise-trek",
      "makalidurga-sunrise-trek",
      "kunti-betta",
    ];

    for (const trip of allTrips) {
      const isSunrise = SUNRISE_IDS.includes(trip.id);
      const hasNote = Boolean(trip.notes?.some((n) => n.includes("minimum group of 10 people is required for weekday departures")));

      if (isSunrise) {
        expect(hasNote, `Sunrise trip ${trip.title} MUST have weekday 10 people note`).toBe(true);
      } else {
        expect(hasNote, `Non-sunrise trip ${trip.title} must NOT have weekday 10 people note`).toBe(false);
      }
    }

    // Verify Kunti Betta on the website
    await page.goto("/sunrise-treks/kunti-betta");
    const pageText = await page.evaluate(() => document.body.innerText);
    expect(pageText).toContain("NOTE: A minimum group of 10 people is required for weekday departures.");
  });

  test("6. Absolute Prohibition: ZERO Difficulty badges/filters/metadata in UI", async ({ page }) => {
    const routes = ["/", "/one-day-trips", "/two-day-trips", "/three-day-trips", "/sunrise-treks", "/explore"];
    for (const r of routes) {
      await page.goto(r);
      const bodyText = await page.evaluate(() => document.body.innerText);

      expect(bodyText).not.toContain("Difficulty: Moderate");
      expect(bodyText).not.toContain("Difficulty: Easy");
      expect(bodyText).not.toContain("Difficulty: Challenging");
      expect(bodyText).not.toContain("Why Sanchari");
      expect(bodyText).not.toContain("Popular Destinations");
      expect(bodyText).not.toContain("Adventure Statistics");
      expect(bodyText).not.toContain("500+ Happy Travelers");
    }
  });

  test("7. Absolute Prohibition: ZERO fake office address on public pages", async ({ page }) => {
    const testPaths = ["/", "/contact", "/about", "/explore"];
    for (const path of testPaths) {
      await page.goto(path);
      const text = await page.evaluate(() => document.body.innerText);
      expect(text).not.toContain("Indiranagar, Bangalore");
      expect(text).not.toContain("560038");
      expect(text).not.toMatch(/123 Travel Street|Suite 400|HSR Layout/i);
    }
  });

  test("8. Central Contact Channels: Phone, WhatsApp, and Email consistency", async ({ page }) => {
    await page.goto("/contact");
    const bodyText = await page.evaluate(() => document.body.innerText);

    // Official Phone & WhatsApp: +91 99864 25593
    expect(bodyText).toContain("99864 25593");

    // Official Email: sancharitrips2.0@gmail.com
    expect(bodyText).toContain("sancharitrips2.0@gmail.com");

    // Official Instagram handle
    const instaLink = page.locator('a[href*="instagram.com/sancharix.in"]').first();
    await expect(instaLink).toBeVisible();
  });

  test("9. Admin Authentication Security: Invalid credentials rejected with 401", async ({ request }) => {
    const res = await request.post("/api/v1/admin/login", {
      data: {
        email: "admin@example.com",
        password: "IncorrectPassword999!",
      },
    });
    expect(res.status()).toBe(401);
    const body = await res.json();
    expect(body.error).toMatch(/Invalid email or password/i);
  });

  test("10. Admin Authentication Security: Valid login with env credentials issues HMAC session", async ({ request }) => {
    const adminEmail = process.env.ADMIN_DEV_EMAIL || "admin@sanchari.in";
    const adminPassword = process.env.ADMIN_DEV_PASSWORD;
    if (!adminPassword) {
      test.skip();
      return;
    }

    const res = await request.post("/api/v1/admin/login", {
      data: {
        email: adminEmail,
        password: adminPassword,
      },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.admin.role).toBe("ADMIN");
    expect(body.token).toBeDefined();

    const cookieHeader = res.headers()["set-cookie"] || "";
    expect(cookieHeader).toContain("sanchari_admin_session=");

    // Verify session enables protected route access
    const protectedRes = await request.get("/api/v1/admin/stats", {
      headers: {
        Cookie: cookieHeader.split(";")[0],
      },
    });
    expect(protectedRes.status()).toBe(200);
    const stats = await protectedRes.json();
    expect(stats.activeTrips).toBe(23);
  });
});
