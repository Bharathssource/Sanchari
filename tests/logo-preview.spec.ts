import { test, expect } from "@playwright/test";
import path from "path";

const VIEWPORTS = [
  { width: 393, height: 851, name: "393x851_mobile" },
  { width: 430, height: 932, name: "430x932_mobile" },
  { width: 768, height: 1024, name: "768x1024_tablet" },
  { width: 1024, height: 1366, name: "1024x1366_ipad_pro" },
  { width: 1280, height: 800, name: "1280x800_desktop" },
  { width: 1440, height: 900, name: "1440x900_desktop" },
  { width: 1920, height: 1080, name: "1920x1080_desktop" },
];

test.describe("SANCHARI — Logo Preview & Comparison Suite", () => {
  for (const vp of VIEWPORTS) {
    test(`Logo Preview at ${vp.name}: renders without overflow and checks integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/logo-preview");
      await page.waitForLoadState("domcontentloaded");

      // 1. Zero Horizontal Overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow, `Overflow detected on ${vp.name}`).toBe(false);

      // 2. Heading and Brand Identifier
      await expect(page.locator("h1")).toHaveText("Logo Comparison & Decision Suite");

      // 3. Option Cards Present
      const optionCards = page.locator("button:has-text('Logo Option')");
      expect(await optionCards.count()).toBeGreaterThanOrEqual(3);

      // 4. Logo Option 1 Active Status
      const option1Badge = page.locator("span:has-text('Current Active'), span:has-text('Active Live')").first();
      await expect(option1Badge).toBeVisible();

      // 5. Test Tab Switching to Context
      const contextTabBtn = page.getByRole("button", { name: /Live Website Context/i });
      await expect(contextTabBtn).toBeVisible();
      await contextTabBtn.click();

      // Verify Context Simulation rendered
      await expect(page.locator("text=Live Desktop Navbar Integration")).toBeVisible();
      await expect(page.locator("text=Mobile Device Header Simulation")).toBeVisible();

      // Capture screenshots for mobile and desktop artifacts
      if (vp.width === 393 || vp.width === 1440) {
        const artifactDir = "/home/bharathah/.gemini/antigravity-cli/brain/2feb2017-a346-43bd-9531-d88f3769861f";
        const screenshotPath = path.join(artifactDir, `logo_preview_${vp.width}px.png`);
        await page.screenshot({ path: screenshotPath, fullPage: false });
      }
    });
  }

  test("Homepage Preview query param: ?preview_logo=1 loads correctly without altering default branding", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
      window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
    });

    // Normal visit to homepage
    await page.goto("/");
    const navLogoImg = page.locator('header img[alt*="Official Logo"]').first();
    await expect(navLogoImg).toBeVisible();
    const defaultSrc = await navLogoImg.getAttribute("src");
    expect(defaultSrc).toContain("logo-option-3.png");

    // Verify footer uses enlarged Logo 3
    const footerLogoImg = page.locator('footer img[alt*="Official Logo"]').first();
    await expect(footerLogoImg).toBeVisible();
    const footerSrc = await footerLogoImg.getAttribute("src");
    expect(footerSrc).toContain("logo-option-3.png");

    // Visit with preview query param 1
    await page.goto("/?preview_logo=1");
    const previewNavLogo = page.locator('header img[alt*="Official Logo"]').first();
    await expect(previewNavLogo).toBeVisible();
    const previewSrc = await previewNavLogo.getAttribute("src");
    expect(previewSrc).toContain("logo-option-1.png");
  });

  test("Homepage Preview query param: ?preview_logo=2 loads Logo Option 2 correctly", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
      window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
    });

    await page.goto("/?preview_logo=2");
    const previewNavLogo = page.locator('header img[alt*="Official Logo"]').first();
    await expect(previewNavLogo).toBeVisible();
    const previewSrc = await previewNavLogo.getAttribute("src");
    expect(previewSrc).toContain("logo-option-2.png");
  });

  test("Homepage Preview query param: ?preview_logo=3 loads Logo Option 3 correctly", async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
      window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
    });

    await page.goto("/?preview_logo=3");
    const previewNavLogo = page.locator('header img[alt*="Official Logo"]').first();
    await expect(previewNavLogo).toBeVisible();
    const previewSrc = await previewNavLogo.getAttribute("src");
    expect(previewSrc).toContain("logo-option-3.png");
  });
});
