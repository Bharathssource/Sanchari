import { chromium } from "@playwright/test";
import path from "path";

const ARTIFACTS_DIR = "/home/bharathah/.gemini/antigravity-cli/brain/da1b1419-9862-4f70-a3ce-2b27df1a5318";

const viewports = [
  { width: 320, height: 568, name: "320px_mobile" },
  { width: 354, height: 600, name: "354px_mobile" },
  { width: 393, height: 852, name: "393px_mobile" },
  { width: 768, height: 1024, name: "768px_tablet" },
  { width: 1440, height: 900, name: "1440px_desktop" },
];

async function main() {
  console.log("🚀 Starting Playwright Admin UI & Responsiveness Validation...");
  const browser = await chromium.launch({ headless: true });

  // 1. Test Admin Login Page
  for (const vp of viewports) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    await page.goto("http://localhost:3000/admin/login", { waitUntil: "networkidle" });

    // Check horizontal overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    console.log(`[Login ${vp.name}] Width: ${vp.width}px - Overflow: ${overflow ? "❌ YES" : "✅ NONE"}`);
    if (overflow) {
      throw new Error(`Horizontal overflow detected on /admin/login at ${vp.width}px`);
    }

    if (vp.width === 393 || vp.width === 1440) {
      const screenshotPath = path.join(ARTIFACTS_DIR, `admin_login_${vp.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`  📸 Saved screenshot: ${screenshotPath}`);
    }

    await page.close();
  }

  // 2. Test Admin Login Form Interaction & Dashboard Navigation
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  await page.goto("http://localhost:3000/admin/login", { waitUntil: "networkidle" });

  console.log("\n🔑 Testing Admin Login Submission via UI...");
  await page.fill("#admin-email", process.env.ADMIN_DEV_EMAIL || "admin@example.com");
  await page.fill("#admin-password", process.env.ADMIN_DEV_PASSWORD || "");
  await page.click('button[type="submit"]');

  // Wait for navigation to /admin
  await page.waitForURL("**/admin", { timeout: 10000 });
  console.log("✅ Successfully logged in and navigated to /admin");

  // Verify elements on /admin
  const welcomeHeading = page.locator("main h1");
  await welcomeHeading.waitFor({ state: "visible", timeout: 10000 });
  const welcomeText = await welcomeHeading.textContent();
  console.log(`  Dashboard main header: "${welcomeText}"`);
  if (!welcomeText?.includes("Welcome")) {
    throw new Error("Welcome header not found on /admin");
  }

  // 3. Test Protected Admin Shell across viewports
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.waitForTimeout(300);

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });

    console.log(`[Dashboard ${vp.name}] Width: ${vp.width}px - Overflow: ${overflow ? "❌ YES" : "✅ NONE"}`);
    if (overflow) {
      throw new Error(`Horizontal overflow detected on /admin at ${vp.width}px`);
    }

    if (vp.width === 393 || vp.width === 1440) {
      const screenshotPath = path.join(ARTIFACTS_DIR, `admin_dashboard_${vp.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: true });
      console.log(`  📸 Saved screenshot: ${screenshotPath}`);
    }
  }

  // 4. Test Logout via UI
  console.log("\n🚪 Testing Admin Logout Button via UI...");
  await page.click('button:has-text("Sign Out")');
  await page.waitForURL("**/admin/login", { timeout: 10000 });
  console.log("✅ Logged out and redirected to /admin/login");

  // Verify that navigating back to /admin redirects to /admin/login
  await page.goto("http://localhost:3000/admin");
  await page.waitForURL("**/admin/login", { timeout: 10000 });
  console.log("✅ Verified: Unauthenticated access to /admin redirects to /admin/login");

  await browser.close();
  console.log("\n🎉 ALL UI & RESPONSIVENESS CHECKS PASSED PERFECTLY!\n");
}

main().catch((err) => {
  console.error("UI Test Error:", err);
  process.exit(1);
});
