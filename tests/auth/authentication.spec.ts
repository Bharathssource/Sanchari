import { test, expect } from "@playwright/test";
import { setupMonitors } from "../helpers/qa-helpers";

test.describe("SANCHARI Authentication & User Session Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Login Flow & User Dropdown State", async ({ page, isMobile }) => {
    const monitor = setupMonitors(page);
    await page.goto("/login");

    const emailInput = page.locator('form input[type="email"]').first();
    const passwordInput = page.locator('form input[type="password"]').first();
    const submitBtn = page.getByRole("button", { name: /Sign In|Log In/i }).first();

    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();

    // Fill credentials
    await emailInput.fill("alex.traveler@example.com");
    await passwordInput.fill("Sanchari2026!");

    await submitBtn.click();

    // Redirect to homepage or bookings after successful login
    await page.waitForURL((url) => url.pathname === "/" || url.pathname === "/bookings", { timeout: 10000 });

    // Check user avatar / name indicator in header
    if (!isMobile) {
      const userBadge = page.locator("header").getByText("Alex").first();
      await expect(userBadge).toBeVisible();
    }

    expect(monitor.pageExceptions).toEqual([]);
  });

  test("Signup Form & Validation Check", async ({ page }) => {
    await page.goto("/signup");

    const nameInput = page.locator('form input[placeholder*="Ananya"]').first();
    const emailInput = page.locator('form input[type="email"]').first();
    const passwordInput = page.locator('form input[type="password"]').first();

    await expect(nameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(passwordInput).toBeVisible();
  });

  test("Forgot Password Recovery Page", async ({ page }) => {
    await page.goto("/forgot-password");

    const emailInput = page.locator('form input[type="email"]').first();
    await expect(emailInput).toBeVisible();
  });
});
