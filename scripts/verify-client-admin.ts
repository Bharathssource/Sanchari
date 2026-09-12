import { chromium } from "@playwright/test";
import path from "path";
import fs from "fs";

// Load .env and .env.local before execution
for (const envFile of [".env", ".env.local"]) {
  const envPath = path.resolve(process.cwd(), envFile);
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, "utf-8").split("\n");
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx !== -1) {
        const key = trimmed.substring(0, eqIdx).trim();
        let val = trimmed.substring(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

const ARTIFACTS_DIR = process.env.ARTIFACTS_DIR || "/home/bharathah/.gemini/antigravity-cli/brain/2feb2017-a346-43bd-9531-d88f3769861f";

const viewports = [
  { width: 320, height: 568, name: "320px_mobile" },
  { width: 354, height: 600, name: "354px_mobile" },
  { width: 393, height: 852, name: "393px_mobile" },
  { width: 768, height: 1024, name: "768px_tablet" },
  { width: 1440, height: 900, name: "1440px_desktop" },
];

async function main() {
  console.log("🚀 Starting Comprehensive Client Admin System E2E Validation...");
  const browser = await chromium.launch({ headless: true });

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  // 1. Log In via UI
  console.log("🔑 Logging in to Admin Portal via UI...");
  await page.goto("http://localhost:3000/admin/login", { waitUntil: "domcontentloaded" });
  await page.fill("#admin-email", process.env.ADMIN_DEV_EMAIL || "admin@example.com");
  await page.fill("#admin-password", process.env.ADMIN_DEV_PASSWORD || "");
  await page.click('button[type="submit"]');

  await page.waitForURL("**/admin", { timeout: 15000 });
  console.log("✅ Logged in successfully. Current URL:", page.url());

  // Helper function to check overflow and take screenshots
  async function checkPage(pageUrl: string, pageName: string) {
    console.log(`\n📄 Verifying Page: ${pageUrl} (${pageName})...`);
    await page.goto(pageUrl, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1000);

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.waitForTimeout(300);

      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });

      if (overflow) {
        throw new Error(`❌ Horizontal overflow on ${pageUrl} at ${vp.width}px`);
      }

      if (vp.width === 393 || vp.width === 1440) {
        const screenshotFile = path.join(ARTIFACTS_DIR, `client_admin_${pageName}_${vp.name}.png`);
        await page.screenshot({ path: screenshotFile, fullPage: true });
        console.log(`  📸 Saved: client_admin_${pageName}_${vp.name}.png (Width: ${vp.width}px, Overflow: NONE ✅)`);
      }
    }
  }

  // 2. Validate All Admin Modules
  await checkPage("http://localhost:3000/admin", "dashboard");
  await checkPage("http://localhost:3000/admin/trips", "trips");
  await checkPage("http://localhost:3000/admin/trips/new", "new_trip");
  await checkPage("http://localhost:3000/admin/departures", "departures");
  await checkPage("http://localhost:3000/admin/enquiries", "enquiries");
  await checkPage("http://localhost:3000/admin/customers", "customers");
  await checkPage("http://localhost:3000/admin/media", "media");
  await checkPage("http://localhost:3000/admin/homepage", "homepage");
  await checkPage("http://localhost:3000/admin/banners", "banners");
  await checkPage("http://localhost:3000/admin/settings", "settings");
  await checkPage("http://localhost:3000/admin/trash", "trash");
  await checkPage("http://localhost:3000/admin/activity", "activity");
  await checkPage("http://localhost:3000/admin/help", "help");

  // 3. Test Add New Modal Launcher
  console.log("\n🧪 Testing '+ Add New' launcher modal...");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("http://localhost:3000/admin", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(800);
  await page.click('button:has-text("Add New")');
  await page.waitForTimeout(500);

  const modalHeading = page.locator("text=What would you like to add?");
  await modalHeading.waitFor({ state: "visible", timeout: 5000 });
  console.log("✅ '+ Add New' Launcher modal opened and visible!");
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, "client_admin_add_modal.png") });

  await browser.close();
  console.log("\n🎉 ALL 13 ADMIN SYSTEM PAGES & FEATURES VALIDATED WITH ZERO OVERFLOW ACROSS ALL 5 VIEWPORTS!\n");
}

main().catch((err) => {
  console.error("Test failure:", err);
  process.exit(1);
});
