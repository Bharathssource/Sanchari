import { test, expect } from "@playwright/test";
import { setupMonitors, checkBrokenImages } from "../helpers/qa-helpers";

const ALL_PAGES = [
  { name: "Homepage", path: "/" },
  { name: "Search", path: "/search" },
  { name: "Destinations", path: "/destinations" },
  { name: "Destination Slug", path: "/destinations/gokarna" },
  { name: "One Day Trips", path: "/one-day-trips" },
  { name: "One Day Trip Slug", path: "/one-day-trips/adiyogi-nandhi-hills-one-day-trip" },
  { name: "Two Day Trips", path: "/two-day-trips" },
  { name: "Two Day Trip Slug", path: "/two-day-trips/coorg" },
  { name: "Three Day Trips", path: "/three-day-trips" },
  { name: "Three Day Trip Slug", path: "/three-day-trips/gokarna-and-dandeli" },
  { name: "Sunrise Treks", path: "/sunrise-treks" },
  { name: "Sunrise Trek Slug", path: "/sunrise-treks/skandagiri-sunrise-trek" },
  { name: "Upcoming Departures", path: "/upcoming" },
  { name: "Cart", path: "/cart" },
  { name: "Wishlist", path: "/wishlist" },
  { name: "Bookings", path: "/bookings" },
  { name: "Login", path: "/login" },
  { name: "Signup", path: "/signup" },
  { name: "Forgot Password", path: "/forgot-password" },
  { name: "Contact", path: "/contact" },
  { name: "Reviews", path: "/reviews" },
  { name: "Cancellation & Refund", path: "/cancellation-refund" },
  { name: "Privacy Policy", path: "/privacy-policy" },
  { name: "Terms & Conditions", path: "/terms-and-conditions" },
];

test.describe("SANCHARI Major Pages & Navigation Audit", () => {
  test.beforeEach(async ({ page }) => {
    // Skip intro loading animation in tests
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  for (const pageInfo of ALL_PAGES) {
    test(`Page Loads Cleanly without Crashing: ${pageInfo.name} (${pageInfo.path})`, async ({ page }) => {
      const monitor = setupMonitors(page);

      const response = await page.goto(pageInfo.path, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);

      // Verify page title exists
      const title = await page.title();
      expect(title).toBeTruthy();

      // Check for broken images
      const brokenImages = await checkBrokenImages(page);
      expect(brokenImages).toEqual([]);

      // Verify zero unhandled exceptions
      expect(monitor.pageExceptions).toEqual([]);
    });
  }

  test("Navbar Links Functionality Check", async ({ page, isMobile }) => {
    await page.goto("/");

    if (isMobile) {
      const menuButton = page.locator('button[aria-label="Toggle Menu"]');
      await expect(menuButton).toBeVisible();
      await menuButton.click();

      const mobileOneDayLink = page.locator('nav, div').getByRole('link', { name: 'One Day Trips' }).first();
      await expect(mobileOneDayLink).toBeVisible();
      await mobileOneDayLink.click();
      await expect(page).toHaveURL(/.*one-day-trips/);
    } else {
      const oneDayLink = page.locator('header nav').getByRole('link', { name: 'One Day Trips' }).first();
      await expect(oneDayLink).toBeVisible();
      await oneDayLink.click();
      await page.waitForURL(/.*one-day-trips/);
      await expect(page).toHaveURL(/.*one-day-trips/);

      const twoDayLink = page.locator('header nav').getByRole('link', { name: 'Two Day Trips' }).first();
      await expect(twoDayLink).toBeVisible();
      await twoDayLink.click();
      await page.waitForURL(/.*two-day-trips/);
      await expect(page).toHaveURL(/.*two-day-trips/);
    }
  });

  test("Footer Links Navigation Check", async ({ page }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    await expect(footer).toBeVisible();

    const upcomingFooterLink = footer.getByRole("link", { name: "Upcoming Departures" }).first();
    await expect(upcomingFooterLink).toBeVisible();
    await upcomingFooterLink.click();
    await page.waitForURL("**/upcoming");
    expect(page.url()).toContain("/upcoming");
  });
});
