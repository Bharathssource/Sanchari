import { test, expect } from "@playwright/test";
import path from "path";

const VIEWPORTS = [
  { width: 393, height: 851, name: "393x851_mobile" },
  { width: 390, height: 844, name: "390x844_mobile" },
  { width: 430, height: 932, name: "430x932_mobile" },
  { width: 768, height: 1024, name: "768x1024_tablet" },
  { width: 1024, height: 1366, name: "1024x1366_ipad_pro" },
  { width: 1280, height: 800, name: "1280x800_desktop" },
  { width: 1366, height: 768, name: "1366x768_desktop" },
  { width: 1440, height: 900, name: "1440x900_desktop" },
  { width: 1920, height: 1080, name: "1920x1080_desktop" },
];

test.describe("Visual Correction & Responsive QA Verification", () => {
  for (const vp of VIEWPORTS) {
    test(`Visual QA at ${vp.name}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.addInitScript(() => {
        window.sessionStorage.setItem("sanchari_intro_played", "true");
        window.sessionStorage.setItem("sanchari_hero_intro_seen", "true");
      });

      await page.goto("/");
      await page.waitForLoadState("domcontentloaded");

      // 1. Check Zero Horizontal Overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow).toBe(false);

      // 2. Banner Box Width
      const heroCarousel = page.locator('[aria-roledescription="carousel"]');
      await expect(heroCarousel).toBeVisible();
      const box = await heroCarousel.boundingBox();
      expect(box).not.toBeNull();
      if (box) {
        // Must occupy at least 85% of viewport width on mobile (sensible page padding, not narrow thumbnail)
        expect(box.width).toBeGreaterThanOrEqual(vp.width * 0.85);
      }

      // 3. Explore by Travel Style: Exactly 5 cards
      const exploreSection = page.locator("section", { hasText: "Explore by Travel Style" });
      await expect(exploreSection).toBeVisible();
      const cardTitles = await exploreSection.locator("h3").allTextContents();
      expect(cardTitles).toHaveLength(5);
      expect(cardTitles[0]).toBe("One Day Trips");
      expect(cardTitles[1]).toBe("Spiritual One Day Trips");
      expect(cardTitles[2]).toBe("Two Day Trips");
      expect(cardTitles[3]).toBe("Three Day Trips");
      expect(cardTitles[4]).toBe("Sunrise Treks");

      // 4. Standalone Spiritual Section with 3 packages
      const spiritualSection = page.locator("section#spiritual-one-day");
      await expect(spiritualSection).toBeVisible();
      const packages = spiritualSection.locator('[data-testid="spiritual-package-card"]');
      expect(await packages.count()).toBe(3);

      // Capture visual artifacts
      if (vp.width === 393 || vp.width === 1440) {
        const artifactDir = "/home/bharathah/.gemini/antigravity-cli/brain/2feb2017-a346-43bd-9531-d88f3769861f";
        const screenshotPath = path.join(artifactDir, `corrected_homepage_${vp.width}px.png`);
        // Scroll to hero banner and explore cards area
        await heroCarousel.scrollIntoViewIfNeeded();
        await page.screenshot({ path: screenshotPath });
      }
    });
  }
});
