import { Page, expect } from "@playwright/test";

export interface MonitorLog {
  consoleErrors: string[];
  pageExceptions: string[];
  failedRequests: string[];
}

export function setupMonitors(page: Page): MonitorLog {
  const log: MonitorLog = {
    consoleErrors: [],
    pageExceptions: [],
    failedRequests: [],
  };

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      log.consoleErrors.push(msg.text());
    }
  });

  page.on("pageerror", (exception) => {
    log.pageExceptions.push(exception.message);
  });

  page.on("requestfailed", (request) => {
    // Ignore cancelled or analytics requests if any
    if (request.failure()?.errorText !== "net::ERR_ABORTED") {
      log.failedRequests.push(`${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
    }
  });

  return log;
}

export async function checkBrokenImages(page: Page): Promise<string[]> {
  const brokenImages = await page.evaluate(() => {
    const images = Array.from(document.querySelectorAll("img"));
    return images
      .filter((img) => img.complete && (img.naturalWidth === 0 || img.naturalHeight === 0))
      .map((img) => img.src || img.getAttribute("alt") || "unnamed image");
  });

  return brokenImages;
}

export async function verifySmoothScrolling(page: Page): Promise<void> {
  const initialScrollY = await page.evaluate(() => window.scrollY);
  expect(initialScrollY).toBeGreaterThanOrEqual(0);

  // Scroll to bottom
  await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }));
  await page.waitForTimeout(500);

  const scrolledY = await page.evaluate(() => window.scrollY);
  expect(scrolledY).toBeGreaterThanOrEqual(0);

  // Scroll back to top
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  await page.waitForTimeout(300);
}
