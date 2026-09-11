import { test, expect } from '@playwright/test';

test.describe('Kotilingeshwara Temple One Day Trip Package Detail Page', () => {
  const tripUrl = '/one-day-trips/kotilingeshwara-temple-one-day';

  test('verifies all Kotilingeshwara package details match client specifications', async ({ page }) => {
    const response = await page.goto(tripUrl);
    expect(response?.status()).toBe(200);

    // 1. Package Identity
    await expect(page.locator('h1')).toContainText('Kotilingeshwara Temple One Day Trip');
    await expect(page.locator('text=Kolar').first()).toBeVisible();
    await expect(page.locator('text=1 Day').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Price verification
    // Struck original price ₹1,699, Selling price ₹1,199, 29% OFF
    await expect(page.locator('text=₹1,699').first()).toBeVisible();
    await expect(page.locator('text=₹1,199').first()).toBeVisible();
    await expect(page.locator('text=29% OFF').first()).toBeVisible();

    // 3. Reviews: No rating or review count should be invented or rendered
    const reviewHeader = page.locator('text=Traveler Reviews');
    await expect(reviewHeader).toHaveCount(0);
    const starReviewInHeader = page.locator('text=out of 5.0');
    await expect(starReviewInHeader).toHaveCount(0);

    // 4. Features: Single feature list, exactly 6 items, no duplication
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    await expect(featuresContainer.locator('text=Transportation')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Breakfast (Veg)')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Permission Charges')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Someshwara Temple Visit')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Kotilingeshwara Temple Visit')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Professional Guide')).toHaveCount(1);

    // 5. Overview / Activity Details
    await expect(page.locator('text=Kolar, Bangalore').first()).toBeVisible();
    await expect(page.locator('text=110 Km')).toBeVisible();
    await expect(page.locator('text=06:00 AM').first()).toBeVisible();
    await expect(page.locator('text=07:00 PM').first()).toBeVisible();

    // 6. Weekday Group Requirement
    await expect(page.locator('text=On weekdays, a minimum of 6 people is required.').first()).toBeVisible();

    // 7. Highlights: Exactly 6 client highlights
    await expect(page.locator('text=Someshwara temples attributed to the Chalukya period in Karnataka')).toBeVisible();
    await expect(page.locator('text=Kotilingeshwara Temple One Day Trip serves as a perfect weekend getaway')).toBeVisible();
    await expect(page.locator('text=ancient Tamil inscriptions and records associated with communities')).toBeVisible();
    await expect(page.locator('text=monumental central Shiva Linga, with Nandi positioned reverently opposite it')).toBeVisible();
    await expect(page.locator('text=renowned across the subcontinent for its exceptionally large Shiva Linga')).toBeVisible();
    await expect(page.locator('text=world\'s tallest Shiva Lingas standing approximately 33 metres high').first()).toBeVisible();

    // 8. Description & Historical Inscriptions
    await expect(page.locator('text=33 metres high and celebrated among the tallest in the world')).toBeVisible();
    await expect(page.locator('text=Karimnagar and Srisailam')).toBeVisible();
    await expect(page.locator('text=1712 A.D.')).toBeVisible();
    await expect(page.locator('text=1247 A.D.')).toBeVisible();

    // 9. Tour Plan / Itinerary: 8 events
    await expect(page.getByRole('heading', { name: 'Pick-up starts from Bangalore' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Breakfast en Route' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Reach Shri Someshwara Temple' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Kotilingeshwara Temple', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Lunch Break' })).toBeVisible();
    await expect(page.locator('text=Have lunch at the nearest restaurant (Self-sponsored).')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Shiva Temple at Anthargange' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Check-out & Return' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Reach back to Bangalore' })).toBeVisible();

    // 10. Inclusions: 6 items
    await expect(page.locator('text=Transportation').first()).toBeVisible();
    await expect(page.locator('text=Breakfast (Veg)').first()).toBeVisible();
    await expect(page.locator('text=Permission Charges').first()).toBeVisible();
    await expect(page.locator('text=Someshwara Temple Visit').first()).toBeVisible();
    await expect(page.locator('text=Kotilingeshwara Temple Visit').first()).toBeVisible();
    await expect(page.locator('text=Professional Guide').first()).toBeVisible();

    // 11. Exclusions: 3 items
    await expect(page.locator('text=Personal expenses (snacks, water, etc.)')).toBeVisible();
    await expect(page.locator('text=Insurance')).toBeVisible();
    await expect(page.locator('text=Anything not mentioned in the inclusions is not covered.')).toBeVisible();

    // 12. Pickup Points: 5 items with map links
    await expect(page.locator('text=Banashankari (Bus Stop)')).toBeVisible();
    await expect(page.locator('text=06:00 AM')).toHaveCount(2);
    await expect(page.locator('a[href="https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7"]').first()).toBeVisible();

    await expect(page.locator('text=BTM (Udupi Garden Bus Stop, Near A2B)')).toBeVisible();
    await expect(page.locator('text=06:30 AM')).toHaveCount(2);
    await expect(page.locator('a[href="https://maps.app.goo.gl/pJZzinYWDXBH5ckg8"]')).toBeVisible();

    await expect(page.locator('text=Silk Board (Near Krishna Bhavan Restaurant)')).toBeVisible();
    await expect(page.locator('text=07:00 AM')).toBeVisible();
    await expect(page.locator('a[href="https://maps.app.goo.gl/4Ye8EwSunvHh97M36"]')).toBeVisible();

    await expect(page.locator('text=Marathahalli (Opposite to Kalamandir)')).toBeVisible();
    await expect(page.locator('text=07:15 AM')).toBeVisible();
    await expect(page.locator('a[href="https://maps.app.goo.gl/cCHaahomGhQq9M2z7"]')).toBeVisible();

    await expect(page.locator('text=Tin Factory (Bus Stop)')).toBeVisible();
    await expect(page.locator('text=07:45 AM')).toBeVisible();
    await expect(page.locator('a[href="https://maps.app.goo.gl/bw98FEPewrdtWfkb6"]')).toBeVisible();

    // 13. Dropping Points: Same as pick-up point (Bangalore) with map link
    await expect(page.locator('text=Same as pick-up point (Bangalore)')).toBeVisible();
    await expect(page.locator('a[href="https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7"]')).toHaveCount(2);

    // 14. Things to Carry: exactly 8 items
    await expect(page.locator('text=Backpack')).toBeVisible();
    await expect(page.locator('text=Raincoat/Poncho')).toBeVisible();
    await expect(page.locator('text=Water bottles')).toBeVisible();
    await expect(page.locator('text=Energy food')).toBeVisible();
    await expect(page.locator('text=Personal medication')).toBeVisible();
    await expect(page.locator('text=Sports shoes or trekking shoes in good condition')).toBeVisible();
    await expect(page.locator('text=Track pants and a cotton T-shirt')).toBeVisible();
    await expect(page.locator('text=Camera (optional)')).toBeVisible();

    // 15. Ensure Escape2Explore is NOT on the page
    const pageText = await page.content();
    expect(pageText).not.toContain('escape2explore');
    expect(pageText).not.toContain('Escape2Explore');

    // Take full page desktop screenshot
    await page.setViewportSize({ width: 1440, height: 2800 });
    await page.screenshot({ path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/kotilingeshwara_desktop_full.png', fullPage: true });
  });

  test('verifies mobile view renders cleanly', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const response = await page.goto(tripUrl);
    expect(response?.status()).toBe(200);

    await expect(page.locator('h1')).toContainText('Kotilingeshwara Temple One Day Trip');
    await expect(page.locator('text=₹1,199').first()).toBeVisible();

    await page.screenshot({ path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/kotilingeshwara_mobile_full.png', fullPage: true });
  });
});
