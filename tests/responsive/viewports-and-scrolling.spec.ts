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
  test("Multi-Viewport Overflow and Clipping Audit", async ({ page }) => {
    const viewports = [
      { width: 320, height: 700 },
      { width: 375, height: 812 },
      { width: 390, height: 844 },
      { width: 414, height: 896 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1100, height: 800 },
      { width: 1200, height: 800 },
      { width: 1280, height: 800 },
      { width: 1366, height: 768 },
      { width: 1440, height: 900 }
    ];

    const paths = [
      "/",
      "/one-day-trips",
      "/two-day-trips",
      "/three-day-trips",
      "/sunrise-treks",
      "/upcoming",
      "/one-day-trips/kotilingeshwara-temple-one-day",
      "/two-day-trips/coorg",
      "/destinations/gokarna",
      "/search"
    ];

    for (const path of paths) {
      await page.goto(path);
      await page.waitForTimeout(200);

      for (const vp of viewports) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(100);

        const result = await page.evaluate((width) => {
          const docScroll = document.documentElement.scrollWidth;
          const bodyScroll = document.body.scrollWidth;
          const overflows: Array<{ tag: string; cls: string; right: number; width: number; txt: string }> = [];
          if (docScroll > width + 1 || bodyScroll > width + 1) {
            document.querySelectorAll("*").forEach((el) => {
              const r = el.getBoundingClientRect();
              if (r.right > width + 2) {
                overflows.push({
                  tag: el.tagName,
                  cls: (el.className || "").toString().slice(0, 60),
                  right: Math.round(r.right),
                  width: Math.round(r.width),
                  txt: (el.textContent || '').trim().slice(0, 30)
                });
              }
            });
          }
          return {
            docScroll,
            bodyScroll,
            overflows: overflows.slice(0, 5)
          };
        }, vp.width);

        if (result.docScroll > vp.width + 1 || result.bodyScroll > vp.width + 1) {
          console.log(`[AUDIT_OVERFLOW] at ${path} on ${vp.width}px: doc=${result.docScroll} body=${result.bodyScroll}`, result.overflows);
        }
        expect(result.docScroll, `Overflow on ${path} at ${vp.width}px`).toBeLessThanOrEqual(vp.width + 1);
      }
    }
  });
});
