import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "320px Ultra-Compact Phone", width: 320, height: 568 },
  { name: "360px Galaxy S-Series", width: 360, height: 800 },
  { name: "375px iPhone SE / Mini", width: 375, height: 812 },
  { name: "390px iPhone 12/13/14", width: 390, height: 844 },
  { name: "393px Google Pixel 5", width: 393, height: 851 },
  { name: "412px Pixel Pro / Galaxy+", width: 412, height: 915 },
  { name: "430px iPhone Pro Max", width: 430, height: 932 },
  { name: "768px iPad Mini / Portrait", width: 768, height: 1024 },
  { name: "820px iPad Air Portrait", width: 820, height: 1180 },
  { name: "1024px Small Laptop / iPad Pro", width: 1024, height: 768 },
  { name: "1280px Touch Laptop (1280x950)", width: 1280, height: 950 },
  { name: "1366px Mainstream Laptop", width: 1366, height: 768 },
  { name: "1440px High-Res Laptop", width: 1440, height: 900 },
  { name: "1920px Full HD Desktop", width: 1920, height: 1080 },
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
