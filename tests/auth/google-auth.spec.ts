import { test, expect } from "@playwright/test";

test.describe("SANCHARI Google OAuth Authentication Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Login Page renders 'Continue with Google' button with Google icon and divider", async ({ page }) => {
    await page.goto("/login");

    // Google Sign-in button
    const googleBtn = page.getByRole("button", { name: "Continue with Google" });
    await expect(googleBtn).toBeVisible();

    // Divider
    await expect(page.getByText(/or sign in with email/i)).toBeVisible();

    // Traditional email/password inputs remain present inside form
    const form = page.locator("form");
    await expect(form.locator('input[type="email"]')).toBeVisible();
    await expect(form.locator('input[type="password"]')).toBeVisible();
  });

  test("Signup Page renders 'Continue with Google' button with divider", async ({ page }) => {
    await page.goto("/signup");

    // Google Sign-in button
    const googleBtn = page.getByRole("button", { name: "Continue with Google" });
    await expect(googleBtn).toBeVisible();

    // Divider
    await expect(page.getByText(/or register with email/i)).toBeVisible();

    // Traditional registration inputs remain present inside form
    const form = page.locator("form");
    await expect(form.locator('input[placeholder*="Ananya"]')).toBeVisible();
    await expect(form.locator('input[type="email"]')).toBeVisible();
    await expect(form.locator('input[type="password"]').first()).toBeVisible();
  });

  test("Login page displays error banner when error param is present in URL", async ({ page }) => {
    await page.goto("/login?error=Authentication%20failed.%20Please%20try%20again.");

    const errorAlert = page.locator(".text-rose-700");
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText("Authentication failed. Please try again.");
  });

  test("OAuth callback route redirects access_denied error to /login with message", async ({ page }) => {
    await page.goto(
      "/auth/callback?error=access_denied&error_description=User%20cancelled%20Google%20sign%20in"
    );

    // Should redirect to /login
    await expect(page).toHaveURL(/.*\/login\?error=.*/);
    const errorAlert = page.locator(".text-rose-700");
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText("User cancelled Google sign in");
  });

  test("Zero physical office address leakage across legal & contact pages", async ({ page }) => {
    const pagesToCheck = [
      "/contact",
      "/terms-and-conditions",
      "/privacy-policy",
      "/cancellation-refund",
    ];

    for (const p of pagesToCheck) {
      await page.goto(p);
      const body = await page.textContent("body");

      // No physical office address
      expect(body).not.toContain("100 Feet Road");
      expect(body).not.toContain("560038");
      expect(body).not.toContain("Headquarters Office");

      // Phone, email, WhatsApp preserved
      expect(body).toContain("+91 99864 25593");
      expect(body).toContain("sancharitrips2.0@gmail.com");
    }
  });
});
