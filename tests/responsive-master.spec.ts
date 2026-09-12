import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  // MOBILE
  { name: "320x568 Ultra-Compact Phone", width: 320, height: 568 },
  { name: "360x800 Galaxy S-Series", width: 360, height: 800 },
  { name: "375x667 iPhone SE / Mini", width: 375, height: 667 },
  { name: "390x844 iPhone 12/13/14", width: 390, height: 844 },
  { name: "393x851 Google Pixel 5/7", width: 393, height: 851 },
  { name: "412x915 Pixel Pro / Galaxy+", width: 412, height: 915 },
  { name: "430x932 iPhone Pro Max", width: 430, height: 932 },
  // TABLET
  { name: "768x1024 iPad Mini Portrait", width: 768, height: 1024 },
  { name: "820x1180 iPad Air Portrait", width: 820, height: 1180 },
  { name: "834x1194 iPad Pro 11 Portrait", width: 834, height: 1194 },
  { name: "1024x1366 iPad Pro 12.9 Portrait", width: 1024, height: 1366 },
  // LAPTOP
  { name: "1280x720 Compact Laptop HD", width: 1280, height: 720 },
  { name: "1280x800 MacBook Air 13 / Laptop", width: 1280, height: 800 },
  { name: "1280x950 Touch Laptop", width: 1280, height: 950 },
  { name: "1366x768 Mainstream Laptop", width: 1366, height: 768 },
  // DESKTOP
  { name: "1440x900 High-Res Laptop / Desktop", width: 1440, height: 900 },
  { name: "1536x864 Full Scaling Desktop", width: 1536, height: 864 },
  { name: "1600x900 Widescreen Desktop", width: 1600, height: 900 },
  { name: "1920x1080 Full HD Desktop", width: 1920, height: 1080 },
];

const ROUTES = [
  "/",
  "/one-day-trips",
  "/two-day-trips",
  "/three-day-trips",
  "/sunrise-treks",
  "/upcoming",
  "/two-day-trips/munnar-kolukkumalai-trek",
  "/terms-and-conditions",
  "/cancellation-refund",
];

test.describe("Master Responsive Verification Across All Viewports & Pages", () => {
  for (const vp of VIEWPORTS) {
    test(`Verify zero horizontal overflow on ${vp.name} (${vp.width}x${vp.height}) across core routes`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of ROUTES) {
        await page.goto(`http://localhost:3000${route}`, { waitUntil: "domcontentloaded" });
        await page.waitForTimeout(400);

        const metrics = await page.evaluate(() => {
          const docWidth = document.documentElement.clientWidth;
          const scrollWidth = document.documentElement.scrollWidth;
          const bodyScrollWidth = document.body.scrollWidth;

          const overflowingElements: string[] = [];
          const allElements = document.querySelectorAll("header, nav, main, section, footer, div, a, button, input, h1, h2, h3, p");
          
          for (const el of allElements) {
            const style = window.getComputedStyle(el);
            if (style.display === "none" || style.visibility === "hidden") continue;

            const rect = el.getBoundingClientRect();
            if (rect.right > docWidth + 3) {
              let parent = el.parentElement;
              let isContained = false;
              while (parent && parent !== document.body && parent !== document.documentElement) {
                const pStyle = window.getComputedStyle(parent);
                if (pStyle.overflowX === "auto" || pStyle.overflowX === "scroll" || pStyle.overflowX === "hidden" || pStyle.overflow === "hidden") {
                  const pRect = parent.getBoundingClientRect();
                  if (pRect.right <= docWidth + 3) {
                    isContained = true;
                    break;
                  }
                }
                parent = parent.parentElement;
              }

              if (!isContained) {
                overflowingElements.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 50)} [right: ${Math.round(rect.right)}px > ${docWidth}px]`);
              }
            }
          }

          return {
            docWidth,
            scrollWidth,
            bodyScrollWidth,
            hasWindowOverflow: scrollWidth > docWidth,
            overflowingElements,
          };
        });

        expect(metrics.scrollWidth, `Route ${route} has window horizontal overflow on ${vp.name}`).toBeLessThanOrEqual(metrics.docWidth + 1);
        expect(metrics.bodyScrollWidth, `Route ${route} body has horizontal overflow on ${vp.name}`).toBeLessThanOrEqual(metrics.docWidth + 1);
        expect(metrics.overflowingElements, `Route ${route} has unconstrained overflowing elements on ${vp.name}: ${metrics.overflowingElements.join(", ")}`).toHaveLength(0);
      }
    });
  }
});
