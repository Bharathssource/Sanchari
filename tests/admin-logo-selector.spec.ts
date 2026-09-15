import { test, expect } from "@playwright/test";

test.describe("SANCHARI — Admin Production Logo Selector & Persistence", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
      window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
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

  test("1. Admin Settings page renders production logo selector with 3 options", async ({ page }) => {
    await page.goto("/admin/settings");
    await page.waitForLoadState("domcontentloaded");

    await expect(page.locator("h1")).toContainText(/Website & Contact Settings/i);
    await expect(page.getByText(/Select Production Logo/i)).toBeVisible();

    // Verify 3 logo buttons exist
    const logo1Btn = page.getByRole("button", { name: /Logo 1/i });
    const logo2Btn = page.getByRole("button", { name: /Logo 2/i });
    const logo3Btn = page.getByRole("button", { name: /Logo 3/i });

    await expect(logo1Btn).toBeVisible();
    await expect(logo2Btn).toBeVisible();
    await expect(logo3Btn).toBeVisible();
  });

  test("2. Admin can select Logo 3, save, and verify dynamic adoption across Navbar and Footer with 1.18 scale", async ({ page }) => {
    // Navigate to admin settings
    await page.goto("/admin/settings");
    await page.waitForLoadState("domcontentloaded");

    // Click Logo 3 option
    const logo3Btn = page.getByRole("button", { name: /Logo 3/i });
    await logo3Btn.click();

    // Submit form via Save Settings button
    const saveBtn = page.getByRole("button", { name: /Save All Settings/i });
    await saveBtn.click();

    // Verify toast success
    await expect(page.locator("text=Settings & Maintenance status updated successfully")).toBeVisible({ timeout: 10000 });

    // Verify public site settings API returns Logo 3
    const publicSettingsRes = await page.request.get("/api/v1/site-settings");
    expect(publicSettingsRes.status()).toBe(200);
    const publicSettings = await publicSettingsRes.json();
    expect(publicSettings.siteLogo).toContain("logo-option-3.png");

    // Visit public homepage - Navbar must use Logo 3 with 1.18 scale
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");

    const navLogo = page.locator('header img[alt*="Official Logo"]').first();
    await expect(navLogo).toBeVisible();
    const navSrc = await navLogo.getAttribute("src");
    expect(navSrc).toContain("logo-option-3.png");

    // Check that scale-[1.18] or inline transform scale is applied to Logo 3
    const classAttr = await navLogo.getAttribute("class");
    const styleAttr = await navLogo.getAttribute("style");
    const hasScale = (classAttr && classAttr.includes("scale-[1.18]")) || (styleAttr && styleAttr.includes("1.18"));
    expect(hasScale).toBe(true);

    // Verify footer also renders Logo 3
    const footerLogo = page.locator('footer img[alt*="Official Logo"]').first();
    await expect(footerLogo).toBeVisible();
    const footerSrc = await footerLogo.getAttribute("src");
    expect(footerSrc).toContain("logo-option-3.png");

    // Restore Logo 1 to maintain clean default state
    await page.goto("/admin/settings");
    await page.waitForLoadState("domcontentloaded");
    const logo1Btn = page.getByRole("button", { name: /Logo 1/i });
    await logo1Btn.click();
    await page.getByRole("button", { name: /Save All Settings/i }).click();
    await expect(page.locator("text=Settings & Maintenance status updated successfully")).toBeVisible({ timeout: 10000 });

    // Verify restored
    const resetRes = await page.request.get("/api/v1/site-settings");
    const resetSettings = await resetRes.json();
    expect(resetSettings.siteLogo).toContain("official-logo.png");
  });
});
