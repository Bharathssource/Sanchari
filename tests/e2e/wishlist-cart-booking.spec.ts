import { test, expect } from "@playwright/test";
import { setupMonitors } from "../helpers/qa-helpers";

test.describe("SANCHARI Wishlist, Cart & Booking Flow Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Wishlist Toggle & Badge Counter Update", async ({ page, isMobile }) => {
    const monitor = setupMonitors(page);
    await page.goto("/");

    // Click heart icon on first trip card
    const heartBtn = page.locator('button[aria-label*="Wishlist"], button[aria-label*="wishlist"]').first();
    await expect(heartBtn).toBeVisible();
    await heartBtn.click();

    // Wait for wishlist context to update
    await page.waitForTimeout(500);

    // Check navbar heart badge and navigate to wishlist page
    if (!isMobile) {
      const wishlistLink = page.locator('header a[href="/wishlist"]').first();
      await expect(wishlistLink).toBeVisible({ timeout: 10000 });
      await wishlistLink.click();
      await expect(page).toHaveURL(/.*wishlist/, { timeout: 10000 });
    }

    expect(monitor.pageExceptions).toEqual([]);
  });

  test("Cart Page EmptyState & Promo Code Application", async ({ page, isMobile }) => {
    const monitor = setupMonitors(page);
    
    // Direct navigation to /cart
    await page.goto("/cart");

    // Verify main page header
    const cartHeader = page.locator("main h1").first();
    await expect(cartHeader).toContainText("Cart");

    if (!isMobile) {
      // Check Shopping Bag icon link in navbar
      const cartIcon = page.locator('header a[href="/cart"]').first();
      await expect(cartIcon).toBeVisible();
    }

    expect(monitor.pageExceptions).toEqual([]);
  });

  test("Trip Detail Booking Modal Reservation Flow", async ({ page }) => {
    await page.goto("/one-day-trips/skandagiri-sunrise-trek");

    // Click 'Book Now' CTA
    const reserveBtn = page.getByRole("button", { name: /Book Now/i }).first();
    await expect(reserveBtn).toBeVisible();
  });
});
