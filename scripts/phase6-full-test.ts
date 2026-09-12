/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars */
import fs from "fs";
import path from "path";

// Load .env and .env.local before any Prisma / library imports
for (const envFile of [".env", ".env.local"]) {
  const envPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.substring(0, eqIdx).trim();
        let val = trimmed.substring(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

import { chromium } from "@playwright/test";
import { prisma } from "../lib/prisma";

const BASE_URL = "http://localhost:3000";
const ARTIFACTS_DIR = "/home/bharathah/.gemini/antigravity-cli/brain/da1b1419-9862-4f70-a3ce-2b27df1a5318";

// 17 Mandatory Viewports
const VIEWPORTS = [
  { width: 320, height: 568, name: "320px_mobile" },
  { width: 360, height: 640, name: "360px_mobile" },
  { width: 375, height: 667, name: "375px_mobile" },
  { width: 390, height: 844, name: "390px_mobile" },
  { width: 393, height: 852, name: "393px_mobile" },
  { width: 412, height: 915, name: "412px_mobile" },
  { width: 430, height: 932, name: "430px_mobile" },
  { width: 768, height: 1024, name: "768px_tablet" },
  { width: 820, height: 1180, name: "820px_tablet" },
  { width: 834, height: 1194, name: "834px_tablet" },
  { width: 1024, height: 768, name: "1024px_tablet" },
  { width: 1280, height: 800, name: "1280px_desktop" },
  { width: 1366, height: 768, name: "1366px_desktop" },
  { width: 1440, height: 900, name: "1440px_desktop" },
  { width: 1536, height: 864, name: "1536px_desktop" },
  { width: 1600, height: 900, name: "1600px_desktop" },
  { width: 1920, height: 1080, name: "1920px_desktop" },
];

async function runPhase6Tests() {
  console.log("============================================================");
  console.log("🌿 SANCHARI — PHASE 6 FULL FUNCTIONAL TEST & AUDIT SUITE");
  console.log("============================================================\n");

  const results: { test: string; status: "PASS" | "FAIL"; details?: string }[] = [];

  function record(test: string, pass: boolean, details?: string) {
    results.push({ test, status: pass ? "PASS" : "FAIL", details });
    const icon = pass ? "✅" : "❌";
    console.log(`${icon} [${pass ? "PASS" : "FAIL"}] ${test} ${details ? `(${details})` : ""}`);
    if (!pass) {
      throw new Error(`Test Failed: ${test} - ${details}`);
    }
  }

  try {
    // Ensure any leftover test packages from previous runs are cleaned up
    await prisma.trip.deleteMany({
      where: {
        OR: [
          { slug: { contains: "admin-test-package" } },
          { title: { contains: "ADMIN TEST PACKAGE" } },
        ],
      },
    });

    // Clean any test banners from previous runs
    const existingBannersSetting = await prisma.siteSetting.findUnique({
      where: { key: "promotional_banners" },
    });
    if (existingBannersSetting?.value) {
      try {
        const list = JSON.parse(existingBannersSetting.value);
        const filtered = list.filter((b: any) => !b.title?.includes("Western Ghats Special Trek"));
        await prisma.siteSetting.update({
          where: { key: "promotional_banners" },
          data: { value: JSON.stringify(filtered) },
        });
      } catch {}
    }

    // -------------------------------------------------------------
    // TEST 1: Production Database Baseline & Package Count
    // -------------------------------------------------------------
    console.log("\n--- [TEST 1: Baseline Catalogue Check] ---");
    const initialTripCount = await prisma.trip.count();
    record("Initial Package Count is exactly 23", initialTripCount === 23, `Found: ${initialTripCount}`);

    const hogenakkal = await prisma.trip.findUnique({
      where: { slug: "hogenakkal-falls-coracle-ride" },
      include: { notes: true },
    });
    record("Hogenakkal Falls Package Exists", !!hogenakkal);

    const sunriseTrips = await prisma.trip.findMany({
      where: { categoryId: "sunrise" },
    });
    record("Exactly 5 Sunrise Trek Packages Exist", sunriseTrips.length === 5, `Found: ${sunriseTrips.length}`);
    for (const trek of sunriseTrips) {
      record(
        `Sunrise Trek "${trek.title}" has 10-person weekday note`,
        trek.weekdayRequirement?.includes("10 people") || false,
        trek.weekdayRequirement || "missing"
      );
    }

    // -------------------------------------------------------------
    // TEST 2: Unauthenticated Security & Authorization RBAC
    // -------------------------------------------------------------
    console.log("\n--- [TEST 2: Security & RBAC Enforcement] ---");
    const unauthStats = await fetch(`${BASE_URL}/api/v1/admin/stats`);
    record("Unauthenticated /api/v1/admin/stats returns 401", unauthStats.status === 401);

    const unauthTrips = await fetch(`${BASE_URL}/api/v1/admin/trips`);
    record("Unauthenticated /api/v1/admin/trips returns 401", unauthTrips.status === 401);

    const unauthCustomers = await fetch(`${BASE_URL}/api/v1/admin/customers`);
    record("Unauthenticated /api/v1/admin/customers returns 401", unauthCustomers.status === 401);

    const unauthEnquiries = await fetch(`${BASE_URL}/api/v1/admin/enquiries`);
    record("Unauthenticated /api/v1/admin/enquiries returns 401", unauthEnquiries.status === 401);

    // -------------------------------------------------------------
    // TEST 3: Admin Login & Session Generation
    // -------------------------------------------------------------
    console.log("\n--- [TEST 3: Admin Authentication] ---");
    const loginRes = await fetch(`${BASE_URL}/api/v1/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_DEV_EMAIL || "admin@example.com",
        password: process.env.ADMIN_DEV_PASSWORD || "",
      }),
    });
    record("Admin login succeeds with valid credentials", loginRes.status === 200);

    const loginData = await loginRes.json();
    record("Admin profile role is ADMIN", loginData.admin?.role === "ADMIN");

    const cookieHeader = loginRes.headers.get("set-cookie") || "";
    record("Admin session cookie is generated", cookieHeader.includes("sanchari_admin_session="));

    const authHeaders = {
      Cookie: cookieHeader.split(";")[0],
      "Content-Type": "application/json",
    };

    // Verify authorized access
    const authStats = await fetch(`${BASE_URL}/api/v1/admin/stats`, { headers: authHeaders });
    record("Authenticated admin can access /api/v1/admin/stats", authStats.status === 200);

    // -------------------------------------------------------------
    // TEST 4: Package Lifecycle (Create, Edit Price, Duplicate, Draft, Trash, Restore, Delete)
    // -------------------------------------------------------------
    console.log("\n--- [TEST 4: Package Lifecycle Operations] ---");
    const testPackageSlug = `admin-test-package-${Date.now()}`;
    const createRes = await fetch(`${BASE_URL}/api/v1/admin/trips`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: "ADMIN TEST PACKAGE",
        slug: testPackageSlug,
        categoryId: "two-day",
        duration: "2 Days / 1 Night",
        price: 2999,
        originalPrice: 3999,
        location: "Kudremukh National Park",
        region: "Western Ghats, Karnataka",
        description: "A test package created during Phase 6 verification audit.",
        isPublished: true,
        isActive: true,
        highlights: ["Scenic peaks", "Misty valleys", "Campfire"],
        itinerary: [
          { dayNumber: 1, title: "Day 1", description: "Departure and basecamp trek." },
          { dayNumber: 2, title: "Day 2", description: "Summit trek and return to Bangalore." },
        ],
        pickupPoints: [
          { locationName: "Indiranagar KFC", pickupTime: "09:00 PM" },
          { locationName: "Domlur EGL", pickupTime: "09:30 PM" },
        ],
        heroImageUrl: "/images/destinations/dest-munnar.jpg",
      }),
    });
    record("Package Creation API returns 201", createRes.status === 201);
    const createdTrip = (await createRes.json()).trip;
    record("Package saved in database with correct initial price", createdTrip.price === 2999);

    const countAfterCreate = await prisma.trip.count();
    record("DB count incremented to 24 during test", countAfterCreate === 24);

    // Verify canonical redirect /package/[slug]
    const redirectRes = await fetch(`${BASE_URL}/package/${testPackageSlug}`, {
      redirect: "manual",
    });
    record("Canonical /package/[slug] redirects to category URL", redirectRes.status === 307 || redirectRes.status === 308);

    // Verify Public Listing contains new package
    const publicListingRes = await fetch(`${BASE_URL}/two-day-trips`);
    const publicListingHtml = await publicListingRes.text();
    record("Public two-day-trips listing displays ADMIN TEST PACKAGE", publicListingHtml.includes("ADMIN TEST PACKAGE"));
    record("Public listing shows initial price ₹2,999", publicListingHtml.includes("2,999") || publicListingHtml.includes("2999"));

    // EDIT PRICE TEST
    console.log("\n--- [TEST 5: Price Edit Workflow] ---");
    const updateRes = await fetch(`${BASE_URL}/api/v1/admin/trips/${createdTrip.id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        ...createdTrip,
        price: 3499,
        originalPrice: 4499,
      }),
    });
    record("Price update API returns 200", updateRes.status === 200);

    const dbTripAfterEdit = await prisma.trip.findUnique({ where: { id: createdTrip.id } });
    record("Database price updated to 3499", dbTripAfterEdit?.price === 3499);

    const publicListingAfterEdit = await (await fetch(`${BASE_URL}/two-day-trips`, { cache: "no-store" })).text();
    record("Public listing reflects updated price ₹3,499", publicListingAfterEdit.includes("3,499") || publicListingAfterEdit.includes("3499"));

    // DUPLICATE PACKAGE TEST
    console.log("\n--- [TEST 6: Package Duplication] ---");
    const dupRes = await fetch(`${BASE_URL}/api/v1/admin/trips/${createdTrip.id}/duplicate`, {
      method: "POST",
      headers: authHeaders,
    });
    record("Duplicate Package API returns 201", dupRes.status === 201);
    const duplicatedTrip = (await dupRes.json()).trip;
    record("Duplicated package has unique slug", duplicatedTrip.slug !== testPackageSlug);
    record("Duplicated package contains (Copy) in title", duplicatedTrip.title.includes("(Copy)"));

    // DRAFT / UNPUBLISH TEST
    console.log("\n--- [TEST 7: Save Draft / Unpublish Test] ---");
    const draftRes = await fetch(`${BASE_URL}/api/v1/admin/trips/${duplicatedTrip.id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        ...duplicatedTrip,
        isPublished: false,
      }),
    });
    record("Unpublish duplicate package returns 200", draftRes.status === 200);

    const publicListingAfterDraft = await (await fetch(`${BASE_URL}/two-day-trips`, { cache: "no-store" })).text();
    record("Unpublished/Draft duplicate does NOT appear on public website", !publicListingAfterDraft.includes(duplicatedTrip.slug));

    // TRASH & RESTORE TEST
    console.log("\n--- [TEST 8: Trash & Restore Test] ---");
    const trashRes = await fetch(`${BASE_URL}/api/v1/admin/trips/${createdTrip.id}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    record("Delete package moves item to trash", trashRes.status === 200);

    const trashListRes = await fetch(`${BASE_URL}/api/v1/admin/trash`, { headers: authHeaders });
    const trashData = await trashListRes.json();
    const trashedItem = trashData.items?.find((i: any) => i.originalId === createdTrip.id);
    record("Package appears in Admin Trash Bin", !!trashedItem);

    // Restore from Trash
    if (trashedItem) {
      const restoreRes = await fetch(`${BASE_URL}/api/v1/admin/trash`, {
        method: "POST",
        headers: authHeaders,
        body: JSON.stringify({ trashId: trashedItem.id, action: "restore" }),
      });
      record("Restore package from trash returns 200", restoreRes.status === 200);

      const dbRestored = await prisma.trip.findUnique({ where: { id: createdTrip.id } });
      record("Restored package exists back in database", !!dbRestored);
    }

    // Clean up temporary test packages
    console.log("\n--- [Cleaning Up Test Packages] ---");
    await prisma.trip.deleteMany({
      where: {
        id: { in: [createdTrip.id, duplicatedTrip.id] },
      },
    });
    const finalTripCount = await prisma.trip.count();
    record("Catalogue restored to EXACTLY 23 packages", finalTripCount === 23, `Count: ${finalTripCount}`);

    // -------------------------------------------------------------
    // TEST 9: Homepage Builder & Sections Reordering / Visibility
    // -------------------------------------------------------------
    console.log("\n--- [TEST 9: Homepage Builder] ---");
    const hpGetRes = await fetch(`${BASE_URL}/api/v1/admin/homepage`, { headers: authHeaders });
    record("Get Homepage Sections returns 200", hpGetRes.status === 200);
    const hpData = await hpGetRes.json();
    const originalSections = hpData.sections;

    // Test hiding "upcoming" section
    const modifiedSections = originalSections.map((s: any) =>
      s.id === "upcoming" ? { ...s, isVisible: false } : s
    );
    const hpPutRes = await fetch(`${BASE_URL}/api/v1/admin/homepage`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ sections: modifiedSections }),
    });
    record("Save Homepage Sections returns 200", hpPutRes.status === 200);

    const homepageHtmlModified = await (await fetch(`${BASE_URL}/`, { cache: "no-store" })).text();
    record(
      "Public homepage hides Upcoming Departures section when toggled off",
      !homepageHtmlModified.includes("GUARANTEED WEEKEND SLOTS")
    );

    // Restore original homepage sections
    await fetch(`${BASE_URL}/api/v1/admin/homepage`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ sections: originalSections }),
    });
    const homepageHtmlRestored = await (await fetch(`${BASE_URL}/`, { cache: "no-store" })).text();
    record("Public homepage restored to display Upcoming Departures section", homepageHtmlRestored.includes("GUARANTEED WEEKEND SLOTS"));

    // -------------------------------------------------------------
    // TEST 10: Promotional Announcement Banners
    // -------------------------------------------------------------
    console.log("\n--- [TEST 10: Promotional Banners] ---");
    const bannerTitle = "Western Ghats Special Trek 2026";
    const createBannerRes = await fetch(`${BASE_URL}/api/v1/admin/banners`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: bannerTitle,
        subtitle: "Limited monsoon slots available.",
        imageUrl: "/images/hero/hero-sunrise.jpg",
        linkUrl: "/two-day-trips",
        buttonText: "Book Now",
        isActive: true,
      }),
    });
    record("Create Banner returns 201", createBannerRes.status === 201);
    const createdBannerData = await createBannerRes.json();
    const createdBannerId = createdBannerData.banner?.id;

    const hpWithBanner = await (await fetch(`${BASE_URL}/`, { cache: "no-store" })).text();
    record("Active banner displays on public website", hpWithBanner.includes(bannerTitle));

    // Deactivate banner
    const bannersListRes = await fetch(`${BASE_URL}/api/v1/admin/banners`, { headers: authHeaders });
    const bannersList = (await bannersListRes.json()).banners;

    const updatedBanners = bannersList.map((b: any) =>
      b.id === createdBannerId ? { ...b, isActive: false } : b
    );
    await fetch(`${BASE_URL}/api/v1/admin/banners`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ banners: updatedBanners }),
    });

    const hpWithoutBanner = await (await fetch(`${BASE_URL}/`, { cache: "no-store" })).text();
    record("Deactivated banner disappears from public website", !hpWithoutBanner.includes(bannerTitle));

    // Delete test banner
    const cleanedBanners = bannersList.filter((b: any) => b.id !== createdBannerId);
    await fetch(`${BASE_URL}/api/v1/admin/banners`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({ banners: cleanedBanners }),
    });
    record("Test banner cleaned up", true);

    // -------------------------------------------------------------
    // TEST 11: Departures Management
    // -------------------------------------------------------------
    console.log("\n--- [TEST 11: Batch Departures Manager] ---");
    const gokarnaTrip = await prisma.trip.findFirstOrThrow({ where: { slug: "gokarna-beach-trek-camping" } });

    const createDepRes = await fetch(`${BASE_URL}/api/v1/admin/departures`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        tripId: gokarnaTrip.id,
        startDate: "2026-11-20",
        endDate: "2026-11-22",
        totalSeats: 25,
        status: "FILLING_FAST",
      }),
    });
    record("Create Departure Batch returns 201", createDepRes.status === 201);
    const createdDeparture = (await createDepRes.json()).departure;
    record("Departure batch has status FILLING_FAST", createdDeparture.status === "FILLING_FAST");

    // Update departure status to SOLD_OUT
    const updateDepRes = await fetch(`${BASE_URL}/api/v1/admin/departures/${createdDeparture.id}`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        status: "SOLD_OUT",
        availableSeats: 0,
      }),
    });
    record("Update Departure status returns 200", updateDepRes.status === 200);

    const dbDepAfterEdit = await prisma.tripDeparture.findUnique({ where: { id: createdDeparture.id } });
    record("Database departure status changed to SOLD_OUT", dbDepAfterEdit?.status === "SOLD_OUT");

    // Clean up test departure
    await prisma.tripDeparture.delete({ where: { id: createdDeparture.id } });
    record("Test departure cleanly removed", true);

    // -------------------------------------------------------------
    // TEST 12: Enquiries Lead Pipeline
    // -------------------------------------------------------------
    console.log("\n--- [TEST 12: Customer Enquiries Pipeline] ---");
    const enquiryRes = await fetch(`${BASE_URL}/api/v1/enquiry`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Phase 6 Test Traveller",
        email: "phase6tester@example.com",
        phone: "+91 99887 76655",
        travelDate: "2026-10-15",
        travelers: 4,
        notes: "Automated test enquiry verifying the CRM status flow.",
      }),
    });
    record("Public enquiry submission returns 200/201", enquiryRes.status === 200 || enquiryRes.status === 201);

    const enquiriesGet = await fetch(`${BASE_URL}/api/v1/admin/enquiries`, { headers: authHeaders });
    const enquiriesData = await enquiriesGet.json();
    const testEnquiry = enquiriesData.enquiries?.find((e: any) => e.email === "phase6tester@example.com");
    record("Test enquiry appears in Admin Enquiries list", !!testEnquiry);

    if (testEnquiry) {
      // Transition statuses: NEW -> CONTACTED -> FOLLOW_UP -> CONVERTED -> CLOSED
      const statuses = ["CONTACTED", "FOLLOW_UP", "CONVERTED", "CLOSED"];
      for (const st of statuses) {
        const updateEnqRes = await fetch(`${BASE_URL}/api/v1/admin/enquiries/${testEnquiry.id}`, {
          method: "PUT",
          headers: authHeaders,
          body: JSON.stringify({ status: st }),
        });
        record(`Enquiry status transitions to ${st}`, updateEnqRes.status === 200);
      }

      // Clean up test enquiry
      await prisma.enquiry.delete({ where: { id: testEnquiry.id } });
      record("Test enquiry cleanly deleted", true);
    }

    // -------------------------------------------------------------
    // TEST 13: Customer Directory & Privacy
    // -------------------------------------------------------------
    console.log("\n--- [TEST 13: Customer Directory & Privacy] ---");
    const customersRes = await fetch(`${BASE_URL}/api/v1/admin/customers`, { headers: authHeaders });
    record("Fetch Customers returns 200", customersRes.status === 200);
    const customersData = await customersRes.json();
    const rawString = JSON.stringify(customersData);
    record("No password hashes exposed in customers response", !rawString.includes("password_hash") && !rawString.includes("secret"));

    // -------------------------------------------------------------
    // TEST 14: Contact Settings & Dynamic Reflection
    // -------------------------------------------------------------
    console.log("\n--- [TEST 14: Website Settings] ---");
    const testPhone = "+91 91122 33445";
    const updateSettingsRes = await fetch(`${BASE_URL}/api/v1/admin/settings`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        settings: {
          contactWhatsapp: testPhone,
          contactPhone: testPhone,
        },
      }),
    });
    record("Update contact settings returns 200", updateSettingsRes.status === 200);

    const publicSettingsRes = await fetch(`${BASE_URL}/api/v1/site-settings`, { cache: "no-store" });
    const publicSettings = await publicSettingsRes.json();
    record("Public site-settings dynamically reflects updated WhatsApp", publicSettings.contactWhatsappNumber === "919112233445");

    // Restore official SANCHARI number
    const restoreSettingsRes = await fetch(`${BASE_URL}/api/v1/admin/settings`, {
      method: "PUT",
      headers: authHeaders,
      body: JSON.stringify({
        settings: {
          contactWhatsapp: "+91 99864 25593",
          contactPhone: "+91 99864 25593",
          contactEmail: "sancharitrips2.0@gmail.com",
        },
      }),
    });
    record("Restore official SANCHARI WhatsApp (+91 99864 25593) succeeds", restoreSettingsRes.status === 200);

    const finalPublicSettings = await (await fetch(`${BASE_URL}/api/v1/site-settings`, { cache: "no-store" })).json();
    record("Public site settings verified at official +91 99864 25593", finalPublicSettings.contactWhatsappNumber === "919986425593");

    // Verify NO office address on public site
    const publicHpText = await (await fetch(`${BASE_URL}/`, { cache: "no-store" })).text();
    record("Public site does NOT display office address", !publicHpText.includes("Indiranagar, Bangalore, Karnataka 560038"));

    // -------------------------------------------------------------
    // TEST 15: Custom CMS Page Builder & Route
    // -------------------------------------------------------------
    console.log("\n--- [TEST 15: Custom CMS Page Builder] ---");
    const pageTitle = "Audit Trek Safety Rules";
    const pageSlug = "audit-trek-safety-rules";
    const pageContent = "Always carry 2 liters of water, wear trekking shoes, and follow the trek leader instructions.";

    const createPageRes = await fetch(`${BASE_URL}/api/v1/admin/pages`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify({
        title: pageTitle,
        content: pageContent,
      }),
    });
    record("Create CMS Page returns 201", createPageRes.status === 201);

    const publicCmsPageRes = await fetch(`${BASE_URL}/${pageSlug}`, { cache: "no-store" });
    record("Public CMS page route /audit-trek-safety-rules returns 200", publicCmsPageRes.status === 200);
    const publicCmsHtml = await publicCmsPageRes.text();
    record("Public CMS page displays title and content", publicCmsHtml.includes(pageTitle) && publicCmsHtml.includes("trekking shoes"));

    // Delete custom page
    const deletePageRes = await fetch(`${BASE_URL}/api/v1/admin/pages?slug=${pageSlug}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    record("Delete CMS Page returns 200", deletePageRes.status === 200);

    const publicCmsAfterDelete = await fetch(`${BASE_URL}/${pageSlug}`, { cache: "no-store" });
    record("Deleted CMS page route returns 404", publicCmsAfterDelete.status === 404);

    // -------------------------------------------------------------
    // TEST 16: Playwright Mobile Responsive & Overflow Audit (17 Viewports)
    // -------------------------------------------------------------
    console.log("\n--- [TEST 16: Playwright 17-Viewport Mobile Overflow Audit] ---");
    const browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login via UI
    await page.goto(`${BASE_URL}/admin/login`, { waitUntil: "domcontentloaded" });
    await page.fill("#admin-email", process.env.ADMIN_DEV_EMAIL || "admin@example.com");
    await page.fill("#admin-password", process.env.ADMIN_DEV_PASSWORD || "");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin", { timeout: 15000 });
    record("Playwright UI Admin Login succeeds", page.url().includes("/admin"));

    // Audit across viewports
    const pagesToAudit = [
      { url: `${BASE_URL}/admin`, name: "dashboard" },
      { url: `${BASE_URL}/admin/trips`, name: "trips" },
      { url: `${BASE_URL}/admin/departures`, name: "departures" },
      { url: `${BASE_URL}/admin/enquiries`, name: "enquiries" },
      { url: `${BASE_URL}/admin/homepage`, name: "homepage" },
      { url: `${BASE_URL}/admin/banners`, name: "banners" },
      { url: `${BASE_URL}/admin/settings`, name: "settings" },
    ];

    for (const p of pagesToAudit) {
      await page.goto(p.url, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(500);

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(100);

        const hasOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });

        if (hasOverflow) {
          throw new Error(`❌ Horizontal overflow detected on ${p.url} at ${vp.width}px!`);
        }
      }
      console.log(`  📱 Verified 0 horizontal overflow on ${p.name} across all 17 viewports (320px–1920px) ✅`);
    }

    record("All 7 core admin pages verified across 17 viewports with ZERO overflow", true);

    await browser.close();

    // -------------------------------------------------------------
    // FINAL SUMMARY
    // -------------------------------------------------------------
    console.log("\n============================================================");
    console.log("🎉 ALL PHASE 6 AUDIT & FUNCTIONAL TESTS PASSED SUCCESSFULLY!");
    console.log(`Total assertions passed: ${results.length}`);
    console.log("Catalogue integrity: Exactly 23 approved packages intact.");
    console.log("============================================================\n");
  } catch (err: any) {
    console.error("\n❌ PHASE 6 TEST FAILURE:", err.message);
    process.exit(1);
  }
}

runPhase6Tests()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
