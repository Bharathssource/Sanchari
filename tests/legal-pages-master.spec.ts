import { test, expect } from "@playwright/test";

test.describe("SANCHARI Legal & Informational Pages Master Suite", () => {
  const routes = [
    {
      path: "/terms-and-conditions",
      title: "Terms & Conditions | SANCHARI",
      heading: "Terms & Conditions",
      breadcrumbs: ["Home", "Terms & Conditions"],
    },
    {
      path: "/privacy-policy",
      title: "Privacy Policy | SANCHARI",
      heading: "Privacy Policy",
      breadcrumbs: ["Home", "Privacy Policy"],
    },
    {
      path: "/cancellation-refund",
      title: "Cancellation, Refund & Booking Policy | SANCHARI",
      heading: "Cancellation, Refund & Booking Policy",
      breadcrumbs: ["Home", "Cancellation & Refund Policy"],
    },
  ];

  test.describe("Core Page Loading & SEO Metadata", () => {
    for (const route of routes) {
      test(`loads ${route.path} with status 200 and correct metadata`, async ({ page }) => {
        const response = await page.goto(route.path);
        expect(response?.status()).toBe(200);

        // Verify SEO title
        await expect(page).toHaveTitle(route.title);

        // Verify H1 heading
        const h1 = page.locator("h1");
        await expect(h1).toBeVisible();
        await expect(h1).toContainText(route.heading.split(" ")[0]);

        // Verify Breadcrumbs
        const breadcrumb = page.locator("nav[aria-label='Breadcrumb']");
        await expect(breadcrumb).toBeVisible();
        await expect(breadcrumb.locator("a[href='/']")).toBeVisible();
      });
    }
  });

  test.describe("Legacy Route Redirection & Aliasing", () => {
    test("navigating to /terms resolves to Terms & Conditions", async ({ page }) => {
      await page.goto("/terms");
      await expect(page).toHaveTitle("Terms & Conditions | SANCHARI");
      await expect(page.locator("h1")).toContainText("Terms");
    });

    test("navigating to /privacy resolves to Privacy Policy", async ({ page }) => {
      await page.goto("/privacy");
      await expect(page).toHaveTitle("Privacy Policy | SANCHARI");
      await expect(page.locator("h1")).toContainText("Privacy");
    });

    test("navigating to /cancellation-policy resolves to Cancellation, Refund & Booking Policy", async ({ page }) => {
      await page.goto("/cancellation-policy");
      await expect(page).toHaveTitle("Cancellation, Refund & Booking Policy | SANCHARI");
      await expect(page.locator("h1")).toContainText("Cancellation");
    });
  });

  test.describe("Cancellation, Refund & Booking Policy Content Verification", () => {
    test("verifies all operational policy numbers, timelines, and clauses", async ({ page }) => {
      await page.goto("/cancellation-refund");

      const pageContent = await page.textContent("body");

      // Verify 10% cancellation charge
      expect(pageContent).toContain("10% cancellation charge");
      expect(pageContent).toContain("More than 48 Hours");

      // Verify within 48 hours non-refundable
      expect(pageContent).toContain("Within 48 Hours");
      expect(pageContent).toContain("non-refundable");

      // Verify departure day & arrival at property rule
      expect(pageContent).toContain("Departure Day");
      expect(pageContent).toContain("reached the pickup point");
      expect(pageContent).toContain("no cancellation, refund, or rescheduling");

      // Verify booking transfer rule (at least 48 hours before departure)
      expect(pageContent).toContain("48 hours before the scheduled departure time");

      // Verify refund processing within 7 working days
      expect(pageContent).toContain("7 working days");

      // Verify delayed/missing refund 3 steps
      expect(pageContent).toContain("Check Bank Statement");
      expect(pageContent).toContain("Contact Bank / Card Issuer");
      expect(pageContent).toContain("Contact SANCHARI");

      // Verify claims & complaints window (10 days)
      expect(pageContent).toContain("10 days from the completion of the relevant trip/service");

      // Verify force majeure and individual activity policy
      expect(pageContent).toContain("Refunds for Individual Activities");
    });
  });

  test.describe("Terms & Conditions Content Verification", () => {
    test("verifies core terms and booking principles", async ({ page }) => {
      await page.goto("/terms-and-conditions");

      const text = await page.textContent("body");

      // Verify booking confirmation voucher principle
      expect(text).toContain("issuance of an official booking confirmation voucher");
      expect(text).not.toContain("confirmed merely because a user clicked");

      // Verify pickups & punctuality
      expect(text).toContain("at least 15 minutes prior");
      expect(text).toContain("Missed Pickups");

      // Verify conduct & prohibited items
      expect(text).toContain("Zero Tolerance Policy");
      expect(text).toContain("Prohibited Substances");

      // Verify environmental responsibility
      expect(text).toContain("Leave No Trace");

      // Verify website content copyright
      expect(text).toContain("Website Content & Intellectual Property");

      // Verify updates to terms
      expect(text).toContain("Modifications to Terms");
    });
  });

  test.describe("Privacy Policy Content Verification", () => {
    test("verifies privacy commitments, data categories, and non-sale to third parties", async ({ page }) => {
      await page.goto("/privacy-policy");

      const text = await page.textContent("body");

      // Verify core commitment
      expect(text).toContain("Our Privacy Commitment");

      // Verify data types
      expect(text).toContain("Contact Information");
      expect(text).toContain("Trip & Enquiry Details");
      expect(text).toContain("Government Identification");
      expect(text).toContain("Payment Transaction Records");

      // Verify no sale to third parties
      expect(text).toContain("No Sale to Third Parties");
      expect(text).toContain("SANCHARI does not sell, rent, lease, or trade");

      // Verify SSL / security & retention
      expect(text).toContain("Data Security & Storage");
      expect(text).toContain("Data Retention");
    });
  });

  test.describe("Zero Third-Party Branding Audit", () => {
    for (const route of routes) {
      test(`ensures zero Escape2Explore branding on ${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        const html = await page.content();

        expect(html.toLowerCase()).not.toContain("escape2explore");
        expect(html.toLowerCase()).not.toContain("escape 2 explore");
      });
    }
  });

  test.describe("Centralized Contact Information Audit", () => {
    for (const route of routes) {
      test(`verifies centralized contact details on ${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        const body = await page.textContent("body");

        // WhatsApp number
        expect(body).toContain("9986425593");

        // Email address
        expect(body).toContain("sancharitrips2.0@gmail.com");

        // Physical office address must NOT be present
        expect(body).not.toContain("100 Feet Road");
        expect(body).not.toContain("560038");
      });
    }
  });

  test.describe("Footer Integration & Link Verification", () => {
    test("verifies footer links point to canonical legal routes", async ({ page }) => {
      await page.goto("/");

      const footer = page.locator("footer");
      await expect(footer).toBeVisible();

      // Check Terms & Conditions link
      const termsLink = footer.locator("a[href='/terms-and-conditions']");
      await expect(termsLink).toBeVisible();
      await expect(termsLink).toContainText("Terms & Conditions");

      // Check Privacy Policy link
      const privacyLink = footer.locator("a[href='/privacy-policy']");
      await expect(privacyLink).toBeVisible();
      await expect(privacyLink).toContainText("Privacy Policy");

      // Check Cancellation & Refund link
      const cancellationLink = footer.locator("a[href='/cancellation-refund']");
      await expect(cancellationLink).toBeVisible();
      await expect(cancellationLink).toContainText("Cancellation & Refund");
    });
  });

  test.describe("Responsive Viewports & Zero Horizontal Overflow Audit", () => {
    const viewports = [
      { width: 320, height: 568 },
      { width: 360, height: 640 },
      { width: 375, height: 667 },
      { width: 390, height: 844 },
      { width: 412, height: 915 },
      { width: 430, height: 932 },
      { width: 768, height: 1024 },
      { width: 1024, height: 768 },
      { width: 1280, height: 800 },
      { width: 1440, height: 900 },
      { width: 1600, height: 900 },
    ];

    for (const vp of viewports) {
      test(`no horizontal overflow on ${vp.width}px for /terms-and-conditions`, async ({ page, isMobile }) => {
        test.skip(Boolean(isMobile), "Skipping custom viewport resizing on mobile emulation device");
        await page.setViewportSize(vp);
        await page.goto("/terms-and-conditions");
        await page.waitForLoadState("domcontentloaded");

        const hasHorizontalScrollbar = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(hasHorizontalScrollbar).toBe(false);
      });

      test(`no horizontal overflow on ${vp.width}px for /privacy-policy`, async ({ page, isMobile }) => {
        test.skip(Boolean(isMobile), "Skipping custom viewport resizing on mobile emulation device");
        await page.setViewportSize(vp);
        await page.goto("/privacy-policy");
        await page.waitForLoadState("domcontentloaded");

        const hasHorizontalScrollbar = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(hasHorizontalScrollbar).toBe(false);
      });

      test(`no horizontal overflow on ${vp.width}px for /cancellation-refund`, async ({ page, isMobile }) => {
        test.skip(Boolean(isMobile), "Skipping custom viewport resizing on mobile emulation device");
        await page.setViewportSize(vp);
        await page.goto("/cancellation-refund");
        await page.waitForLoadState("domcontentloaded");

        const hasHorizontalScrollbar = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });
        expect(hasHorizontalScrollbar).toBe(false);
      });
    }
  });

  test.describe("Global Office Address Removal Audit", () => {
    test("verifies contact page has NO physical office address but preserves phone, email, and WhatsApp", async ({ page }) => {
      await page.goto("/contact");
      const body = await page.textContent("body");

      // Physical office address must NOT be present
      expect(body).not.toContain("100 Feet Road");
      expect(body).not.toContain("560038");
      expect(body).not.toContain("Headquarters Office");

      // Phone, email, WhatsApp must be present
      expect(body).toContain("+91 99864 25593");
      expect(body).toContain("sancharitrips2.0@gmail.com");
      expect(body).toContain("Chat on WhatsApp");
    });
  });
});
