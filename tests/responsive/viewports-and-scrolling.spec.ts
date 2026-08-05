import { test, expect } from "@playwright/test";
import { setupMonitors, verifySmoothScrolling } from "../helpers/qa-helpers";

test.describe("SANCHARI Multi-Viewport Responsive & Scrolling Suite", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Smooth Scroll Execution on Homepage", async ({ page }) => {
    const monitor = setupMonitors(page);
    await page.goto("/");

    await verifySmoothScrolling(page);

    // Verify root document has zero horizontal scrollbar overflow
    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    expect(hasHorizontalOverflow).toBe(false);
    expect(monitor.pageExceptions).toEqual([]);
  });

  test("Smooth Scroll Execution on Search Results Page", async ({ page }) => {
    await page.goto("/search");
    await verifySmoothScrolling(page);
  });

  test("Responsive Layout Audit on Category & Destination Pages", async ({ page }) => {
    await page.goto("/one-day-trips");
    const container = page.locator("main");
    await expect(container).toBeVisible();

    await page.goto("/destinations");
    const destContainer = page.locator("main");
    await expect(destContainer).toBeVisible();
  });
});
