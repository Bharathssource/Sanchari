import { test, expect } from "@playwright/test";

test.describe("SANCHARI — No-Code Management System & Admin Acceptance Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });

    // Authenticate via admin login API to get genuine signed cookie
    const loginRes = await page.request.post("/api/v1/admin/login", {
      data: {
        email: "admin@sanchari.in",
        password: "AdminSecretPass2026!",
      },
    });
    expect(loginRes.status()).toBe(200);
  });

  test("1. Admin Header & Navigation includes all No-Code CMS hubs", async ({ page, isMobile }) => {
    await page.goto("/admin");

    if (isMobile) {
      // Open mobile drawer
      const hamburger = page.locator('button[aria-label="Toggle Navigation Menu"]').first();
      await hamburger.click();
      const mobileDrawer = page.locator("div.lg\\:hidden");
      await expect(mobileDrawer.locator('a[href="/admin/builder"]')).toBeVisible();
      await expect(mobileDrawer.locator('a[href="/admin/navigation"]')).toBeVisible();
      await expect(mobileDrawer.locator('a[href="/admin/bookings"]')).toBeVisible();
    } else {
      const builderLink = page.locator('a[href="/admin/builder"]');
      const navLink = page.locator('a[href="/admin/navigation"]');
      const bookingsLink = page.locator('a[href="/admin/bookings"]');
      const pagesLink = page.locator('a[href="/admin/pages"]');
      const usersLink = page.locator('a[href="/admin/users"]');

      await expect(builderLink.first()).toBeVisible();
      await expect(navLink.first()).toBeVisible();
      await expect(bookingsLink.first()).toBeVisible();
      await expect(pagesLink.first()).toBeVisible();
      await expect(usersLink.first()).toBeVisible();
    }
  });

  test("2. Website Builder page loads and renders Section Builder", async ({ page }) => {
    await page.goto("/admin/builder");
    await expect(page.locator("h1")).toContainText(/Website Builder|Home/i);
    await expect(page.getByText(/Add Section/i).first()).toBeVisible();
    await expect(page.getByText(/Publish Changes/i).first()).toBeVisible();
  });

  test("3. Navigation Manager page allows adding and ordering header links", async ({ page }) => {
    await page.goto("/admin/navigation");
    await expect(page.locator("h1")).toContainText(/Navigation/i);
    await expect(page.getByText(/Add Menu Item/i).first()).toBeVisible();

    // Verify GET /api/v1/admin/navigation
    const navRes = await page.request.get("/api/v1/admin/navigation");
    expect(navRes.status()).toBe(200);
    const navData = await navRes.json();
    expect(Array.isArray(navData.items)).toBe(true);
  });

  test("4. Bookings Portal page loads KPIs and customer bookings", async ({ page }) => {
    await page.goto("/admin/bookings");
    await expect(page.locator("h1")).toContainText(/Bookings/i);
    await expect(page.getByPlaceholder(/Search by customer name/i)).toBeVisible();

    // Verify GET /api/v1/admin/bookings
    const res = await page.request.get("/api/v1/admin/bookings");
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.bookings)).toBe(true);
  });

  test("5. Admin Users management page loads authorized staff list", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page.locator("h1")).toContainText(/Administrator Team/i);
    await expect(page.getByRole("button", { name: /Add Admin/i }).first()).toBeVisible();

    // Verify GET /api/v1/admin/users
    const res = await page.request.get("/api/v1/admin/users");
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(Array.isArray(data.admins)).toBe(true);
    expect(data.admins.length).toBeGreaterThanOrEqual(1);
  });

  test("6. Settings page includes Website Maintenance Mode controls", async ({ page }) => {
    await page.goto("/admin/settings");
    await expect(page.locator("h1")).toContainText(/Website & Contact Settings/i);
    await expect(page.getByText(/Website Availability & Maintenance Mode/i)).toBeVisible();

    // Verify GET /api/v1/admin/settings returns maintenance
    const res = await page.request.get("/api/v1/admin/settings");
    expect(res.status()).toBe(200);
    const data = await res.json();
    expect(data.maintenance).toBeDefined();
    expect(typeof data.maintenance.enabled).toBe("boolean");
  });

  test("7. Trip Creation Form has URL Slug with auto-generation and dropping points", async ({ page }) => {
    await page.goto("/admin/trips/new");
    await expect(page.locator("h1")).toContainText(/Add a New Trip/i);

    const slugInput = page.getByPlaceholder(/munnar-weekend-trek/i);
    await expect(slugInput).toBeVisible();

    const autoGenBtn = page.getByRole("button", { name: /Auto-generate from Title/i });
    await expect(autoGenBtn).toBeVisible();

    await expect(page.getByText(/Featured on Homepage/i)).toBeVisible();
    await expect(page.getByText(/Display Sort Priority/i)).toBeVisible();
  });

  test("8. Dynamic CMS page route reserved slugs collision safety", async ({ page }) => {
    // Attempting to access reserved slug as CMS page redirects or renders canonical page
    const response = await page.goto("/admin");
    expect(response?.status()).toBeLessThan(400);
  });

  test("9. Categories API & Manager: Create and retrieve Four Day Trips category", async ({ page, isMobile }) => {
    const slugSuffix = isMobile ? "-mobile" : "";
    const title = `Four Day Trips${isMobile ? " Mobile" : ""}`;
    const slug = `four-day-trips${slugSuffix}`;

    const createRes = await page.request.post("/api/v1/admin/categories", {
      data: {
        title,
        slug,
        description: "Extended 4-day weekend escapes across South India",
      },
    });
    expect([200, 201]).toContain(createRes.status());
    const createData = await createRes.json();
    expect(createData.category.title).toBe(title);
    expect(createData.category.slug).toBe(slug);

    // Verify GET /api/v1/admin/categories includes the new category
    const listRes = await page.request.get("/api/v1/admin/categories");
    expect(listRes.status()).toBe(200);
    const listData = await listRes.json();
    const found = listData.categories.find((c: { slug: string }) => c.slug === slug);
    expect(found).toBeDefined();
    expect(found.title).toBe(title);
  });

  test("10. Dynamic CMS Pages: Create Four Day Trips page with manual Package Collection and view publicly", async ({ page, isMobile }) => {
    const slug = isMobile ? "four-day-trips-mob" : "four-day-trips";
    const title = isMobile ? "Four Day Trips Mobile" : "Four Day Trips";
    const seoTitle = `${title} | Sanchari Curated Escapes`;

    const createPageRes = await page.request.post("/api/v1/admin/pages", {
      data: {
        title,
        slug,
        seoTitle,
        metaDescription: "Handcrafted 4-day tours and expeditions departing from Bangalore.",
      },
    });
    expect([200, 201]).toContain(createPageRes.status());
    const pageData = await createPageRes.json();
    expect(pageData.page.slug).toBe(slug);

    // Add a Package Collection section with manual package selection to the page
    const updatePageRes = await page.request.put("/api/v1/admin/pages", {
      data: {
        page: {
          ...pageData.page,
          sections: [
            {
              id: `sec_4day_pkgs_${slug}`,
              type: "package_collection",
              title: "Signature Four Day Escapes",
              description: "Our top-rated multi-day journeys designed for deep discovery.",
              badge: "Exclusive",
              selectionMode: "manual",
              packageIds: ["mysore-one-day-trip", "melukote-mysore-one-day"],
              layout: "grid",
              isVisible: true,
              order: 1,
            },
          ],
        },
      },
    });
    expect(updatePageRes.status()).toBe(200);

    // Visit public dynamic CMS page
    await page.goto(`/${slug}`);
    await expect(page.locator("h2")).toContainText(/Signature Four Day Escapes/i);
    await expect(page.getByText(/Exclusive/i).first()).toBeVisible();

    // Verify dynamic SEO title was applied
    const pageTitle = await page.title();
    expect(pageTitle).toContain(seoTitle);
  });

  test("11. Navigation Manager: Add Four Day Trips to Navigation and verify public Navbar", async ({ page, isMobile }) => {
    const navRes = await page.request.get("/api/v1/admin/navigation");
    expect(navRes.status()).toBe(200);
    const navData = await navRes.json();

    const targetHref = isMobile ? "/four-day-trips-mob" : "/four-day-trips";
    const targetName = isMobile ? "Four Day Trips Mobile" : "Four Day Trips";

    const updatedItems = [
      ...navData.items.filter((i: { href: string }) => i.href !== targetHref),
      {
        id: `nav-test-4day-${isMobile ? "mob" : "desk"}`,
        name: targetName,
        href: targetHref,
        isVisible: true,
        order: navData.items.length + 1,
      },
    ];

    const putRes = await page.request.put("/api/v1/admin/navigation", {
      data: { items: updatedItems },
    });
    expect(putRes.status()).toBe(200);

    // Visit homepage and verify Navbar includes Four Day Trips
    await page.goto("/");
    if (isMobile) {
      const toggle = page.locator('button[aria-label="Toggle Menu"]').first();
      await toggle.click();
      const navItem = page.locator(`a[href="${targetHref}"]`).last();
      await expect(navItem).toBeVisible();
    } else {
      const navItem = page.locator(`a[href="${targetHref}"]`).first();
      await expect(navItem).toBeVisible();
    }
  });

  test("12. Customer Direct Contact: WhatsApp, Phone dialer, and Email links are correctly formed", async ({ page }) => {
    await page.goto("/admin/customers");
    await expect(page.locator("h1")).toContainText(/Customers & Leads/i);

    // Wait for customer cards to load
    await expect(page.locator('a[href*="wa.me"]').first()).toBeVisible();

    // Verify WhatsApp direct links use wa.me or API with valid phone
    const waLinks = page.locator('a[href*="wa.me"], a[href*="whatsapp"]');
    const waCount = await waLinks.count();
    expect(waCount).toBeGreaterThanOrEqual(1);

    // Verify direct phone dialer links use tel:
    const telLinks = page.locator('a[href^="tel:"]');
    const telCount = await telLinks.count();
    expect(telCount).toBeGreaterThanOrEqual(1);

    // Verify email links use mailto:
    const mailtoLinks = page.locator('a[href^="mailto:"]');
    const mailCount = await mailtoLinks.count();
    expect(mailCount).toBeGreaterThanOrEqual(1);
  });

  test("13. Customer Internal CRM Notes: Add and retrieve administrative notes", async ({ page }) => {
    const noteContent = `Client preference note logged at ${Date.now()}`;
    const postRes = await page.request.post("/api/v1/admin/customers/cust_test_note/notes", {
      data: { note: noteContent },
    });
    expect([200, 201]).toContain(postRes.status());
    const postData = await postRes.json();
    expect(postData.note.note).toBe(noteContent);
    expect(postData.note.adminName).toBeDefined();

    // Verify GET returns the note
    const getRes = await page.request.get("/api/v1/admin/customers/cust_test_note/notes");
    expect(getRes.status()).toBe(200);
    const getData = await getRes.json();
    expect(Array.isArray(getData.notes)).toBe(true);
    expect(getData.notes.some((n: { note: string }) => n.note === noteContent)).toBe(true);
  });

  test("14. Security & Route Protection: Unauthenticated requests to admin endpoints are blocked", async ({ browser }) => {
    // Isolated clean context without admin session cookie
    const cleanContext = await browser.newContext();
    const cleanPage = await cleanContext.newPage();

    // Attempt to access admin API endpoints
    const customersApiRes = await cleanPage.request.get("/api/v1/admin/customers");
    expect(customersApiRes.status()).toBe(401);

    const pagesApiRes = await cleanPage.request.get("/api/v1/admin/pages");
    expect(pagesApiRes.status()).toBe(401);

    const postCategoryRes = await cleanPage.request.post("/api/v1/admin/categories", {
      data: { title: "Hacked Category" },
    });
    expect(postCategoryRes.status()).toBe(401);

    // Attempt to access admin page route
    await cleanPage.goto("/admin/bookings");
    await cleanPage.waitForURL((url) => url.pathname.includes("/admin/login"), { timeout: 10000 });
    expect(cleanPage.url()).toContain("/admin/login");

    await cleanContext.close();
  });

  test("15. Responsive Viewport Safety: Dynamic CMS page has no horizontal overflow on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/four-day-trips");

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);
  });
});
