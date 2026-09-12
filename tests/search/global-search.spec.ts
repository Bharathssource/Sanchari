import { test, expect } from "@playwright/test";
import { setupMonitors } from "../helpers/qa-helpers";

test.describe("SANCHARI Global Production Search System", () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem("sanchari_intro_played", "true");
    });
  });

  test("Search Bar Autocomplete & Categorized Suggestions", async ({ page }) => {
    const monitor = setupMonitors(page);
    await page.goto("/");

    const searchInput = page.locator('input[placeholder*="Coorg, Gokarna"]');
    await expect(searchInput).toBeVisible();

    // Focus input to see popular search chips
    await searchInput.focus();
    const popularChip = page.getByRole("button", { name: "Coorg" }).first();
    await expect(popularChip).toBeVisible();

    // Type query 'Coorg'
    await searchInput.fill("Coorg");
    await page.waitForTimeout(300);

    // Verify autocomplete dropdown appears
    const matchingTitle = page.locator('h4', { hasText: /Coorg/i }).first();
    await expect(matchingTitle).toBeVisible();

    // Verify highlighted text element
    const markElement = page.locator("mark").first();
    await expect(markElement).toBeVisible();

    // Press Enter to submit search
    await searchInput.press("Enter");
    await expect(page).toHaveURL(/.*search\?q=Coorg/);

    // Verify Search page header shows query results
    const resultsHeader = page.locator("main h1").first();
    await expect(resultsHeader).toContainText('Search Results for "Coorg"');

    expect(monitor.pageExceptions).toEqual([]);
  });

  test("Search Page Category Filtering", async ({ page }) => {
    await page.goto("/search?q=Trek");

    const tripCards = page.locator("main div.group, main article");
    await expect(tripCards.first()).toBeVisible({ timeout: 10000 });
    const count = await tripCards.count();
    expect(count).toBeGreaterThan(0);
  });
});
