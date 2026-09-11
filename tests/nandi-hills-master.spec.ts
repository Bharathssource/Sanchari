import { test, expect } from '@playwright/test';

test.describe('Nandi Hills Trek — Master God-Level Test Suite', () => {
  const tripUrl = '/sunrise-treks/nandi-hills-trek';

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem('sanchari_intro_played', 'true');
    });
  });

  test('Desktop Master: verifies complete information hierarchy, headings, pricing, tabs, accordion, pickups, notes and enquiry', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    // 1. Package Identity & Header Container
    const title = page.locator('h1');
    await expect(title).toContainText('Nandi Hills Trek');
    await expect(page.locator('text=Nandi Hills, Bangalore').first()).toBeVisible();
    await expect(page.locator('text=1 Day / 1 Night').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Single Primary Image (no gallery, no second hero image)
    const featuredImages = page.locator('img[alt="Nandi Hills Trek"]');
    await expect(featuredImages).toHaveCount(1);

    // 3. Right-side Price Card & Authoritative Sanchari Pricing (₹1,299 / ₹1,799 / 28% OFF)
    const headerPricing = page.locator('div.mt-4').first();
    await expect(headerPricing).toContainText('₹1,299');
    await expect(headerPricing).toContainText('₹1,799');

    const bookingCard = page.locator('div.sticky');
    await expect(bookingCard).toBeVisible();
    await expect(bookingCard).toContainText('₹1,299');
    await expect(bookingCard).toContainText('₹1,799');
    await expect(bookingCard).toContainText('28% OFF');
    await expect(bookingCard).toContainText('Per Person');
    await expect(bookingCard).toContainText('(Inclusive of all taxes)');

    // 4. Feature Strip (6 items: Permit, Trekking, Guide, Sunrise, Meal, Transport)
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    const expectedFeatures = [
      'Permit',
      'Trekking',
      'Guide',
      'Sunrise',
      'Meal',
      'Transport',
    ];
    for (const feat of expectedFeatures) {
      await expect(featuresContainer.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 5. Highlights Section & Read More / Read Less Interaction
    await expect(page.getByRole('heading', { name: 'Nandi Hills Trek: Highlights' })).toBeVisible();
    const readMoreBtn = page.locator('button:has-text("Read More")');
    if (await readMoreBtn.isVisible()) {
      await readMoreBtn.click();
      await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
      await page.locator('button:has-text("Read Less")').click();
      await expect(readMoreBtn).toBeVisible();
    }

    // 6. Overview Section & Activity Grid (ZERO DIFFICULTY)
    await expect(page.getByRole('heading', { name: 'Nandi Hills Trek: Overview' })).toBeVisible();
    await expect(page.locator('text=Nandi Hills, Bangalore').first()).toBeVisible();
    await expect(page.locator('text=11:00 PM').first()).toBeVisible();
    await expect(page.locator('text=01:00 PM').first()).toBeVisible();
    await expect(page.locator('text=60 Km').first()).toBeVisible();
    await expect(page.locator('text=Nandi Hills Height').first()).toBeVisible();
    await expect(page.locator('text=4,849 ft.').first()).toBeVisible();
    await expect(page.locator('text=Nandi Hills Trek Distance').first()).toBeVisible();
    await expect(page.locator('text=5 km').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About Nandi Hills Sunrise Trek:' })).toBeVisible();

    // Verify key historical, nature and trail concepts
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('Tipu Sultan');
    expect(bodyText).toContain('Chikkaballapur');
    expect(bodyText).toContain('September to February');
    expect(bodyText).toContain('Tipu\'s Drop');

    // Overview Notes
    expect(bodyText).toContain("Select Friday date for Saturday's Trek | Select Saturday date for Sunday's Trek");
    expect(bodyText).toContain("A minimum group of 10 people is required for weekday departures.");

    // Internal Link to /sunrise-treks
    const internalLink = page.locator('a.underline[href="/sunrise-treks"]');
    await expect(internalLink).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    const incTabBtn = page.getByRole('button', { name: 'Inclusion (5)' });
    const excTabBtn = page.getByRole('button', { name: 'Exclusion (3)' });
    await expect(incTabBtn).toBeVisible();
    await expect(excTabBtn).toBeVisible();

    // Click Inclusions Tab
    await incTabBtn.click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toHaveCount(0);
    await expect(page.locator('text=Transportation (Non-AC)').first()).toBeVisible();
    await expect(page.locator('text=Breakfast').first()).toBeVisible();
    await expect(page.locator('text=Permission Charges').first()).toBeVisible();
    await expect(page.locator('text=Professional Guide').first()).toBeVisible();
    await expect(page.locator('text=Trekking').first()).toBeVisible();

    // Click Exclusions Tab
    await excTabBtn.click();
    await expect(page.locator("text=What's Not Included")).toBeVisible();
    await expect(page.locator("text=What's Included")).toHaveCount(0);
    await expect(page.locator('text=Personal expenses (snacks, water, etc.)').first()).toBeVisible();
    await expect(page.locator('text=Insurance').first()).toBeVisible();
    await expect(page.locator('text=Anything not mentioned in the inclusions').first()).toBeVisible();

    // 8. Tour Plan Day-by-Day Accordions (Day 0 and Day 1)
    await expect(page.getByRole('heading', { name: 'Tour Plan' })).toBeVisible();
    await expect(page.locator('text=Day 0').first()).toBeVisible();
    await expect(page.locator('text=Day 1').first()).toBeVisible();
    await expect(page.locator('text=Departure From Bangalore').first()).toBeVisible();
    await expect(page.locator('text=Trek to Nandi Hills Peak').first()).toBeVisible();

    // Verify day steps
    await expect(page.locator('text=Reach Base & Begin Ascent').first()).toBeVisible();
    await expect(page.locator('text=Around 05:30 AM').first()).toBeVisible();
    await expect(page.locator('text=Descent & Foothill Walk').first()).toBeVisible();
    await expect(page.locator('text=Arrive Bangalore').first()).toBeVisible();

    // 9. Pickup and Dropping Points
    await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dropping Points' })).toBeVisible();

    // 8 Pickup points
    await expect(page.locator('text=RR Nagar — Gopalan Arcade, Mysore Road').first()).toBeVisible();
    await expect(page.locator('text=Banashankari — Bus Stop').first()).toBeVisible();
    await expect(page.locator('text=BTM — Udupi Garden Bus Stop, near A2B').first()).toBeVisible();
    await expect(page.locator('text=Silk Board — Prashant Hotel, towards Marathahalli Road').first()).toBeVisible();
    await expect(page.locator('text=Bellandur').first()).toBeVisible();
    await expect(page.locator('text=Marathahalli — Opposite Kalamandir').first()).toBeVisible();
    await expect(page.locator('text=Tin Factory — Tin Factory Metro Station').first()).toBeVisible();
    await expect(page.locator('text=Hebbal — Opposite Esteem Mall').first()).toBeVisible();

    // Dropping points
    await expect(page.locator('text=Same as pick-up point (Bangalore)').first()).toBeVisible();

    // 10. Things to Carry (10 items)
    await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
    await expect(page.locator('text=Torch per person').first()).toBeVisible();
    await expect(page.locator('text=2L water bottle').first()).toBeVisible();
    await expect(page.locator('text=Dry fruits, energy bars, chocolates, etc.').first()).toBeVisible();
    await expect(page.locator('text=Personal medication').first()).toBeVisible();
    await expect(page.locator('text=Warm jacket for the night').first()).toBeVisible();
    await expect(page.locator('text=Extra clothes for water activities').first()).toBeVisible();
    await expect(page.locator('text=Shoes with good grip').first()).toBeVisible();
    await expect(page.locator('text=Sunscreen/cap').first()).toBeVisible();
    await expect(page.locator('text=Backpack').first()).toBeVisible();
    await expect(page.locator('text=Camera (optional)').first()).toBeVisible();

    // 11. Sanchari Enquiry Form & Privacy Assurance
    const enquiryHeading = page.getByRole('heading', { name: 'Quick Trip Enquiry' });
    await expect(enquiryHeading).toBeVisible();
    await expect(page.locator('text=Your information is securely encrypted and never shared with third parties.')).toBeVisible();

    // 12. Book Now via WhatsApp
    const bookNowBtn = page.locator('button:has-text("Book Now via WhatsApp")').first();
    await expect(bookNowBtn).toBeVisible();

    // 13. ZERO-TOLERANCE PROHIBITIONS AUDIT
    expect(bodyText).not.toContain('Why Sanchari');
    expect(bodyText).not.toContain('Why Choose Us');
    expect(bodyText).not.toContain('Why Choose Sanchari');
    expect(bodyText).not.toContain('Sanchari Advantage');
    expect(bodyText).not.toContain('Traveler Reviews');
    expect(bodyText).not.toContain('Customer Reviews');
    expect(bodyText).not.toContain('Difficulty:');
    expect(bodyText).not.toContain('Tour Difficulty');
    expect(bodyText).not.toContain('Trek Difficulty');

    // Ensure no ratings / reviews count
    const starMatches = bodyText?.match(/★|[0-9]\.[0-9]\s*\(/g) || [];
    expect(starMatches.length).toBe(0);

    // Save full desktop screenshot
    await page.screenshot({
      path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/nandi_hills_desktop_master.png',
      fullPage: true,
    });
  });

  // Check Slug Aliases
  test('Slug Aliases: verifies alternate routes resolve cleanly to Nandi Hills Trek', async ({ page }) => {
    const alternateSlugs = [
      '/sunrise-treks/nandi-hills',
      '/sunrise-treks/nandi-hills-trek',
      '/sunrise-treks/nandi-hills-sunrise-trek',
    ];

    for (const altUrl of alternateSlugs) {
      const response = await page.goto(altUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText('Nandi Hills Trek');
      await expect(page.locator('text=₹1,299').first()).toBeVisible();
    }
  });

  // Responsive Viewports Verification across all 21 specified widths
  const viewports = [
    { width: 320, height: 640 },
    { width: 360, height: 740 },
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 393, height: 852 },
    { width: 412, height: 915 },
    { width: 414, height: 896 },
    { width: 430, height: 932 },
    { width: 480, height: 854 },
    { width: 540, height: 960 },
    { width: 600, height: 960 },
    { width: 768, height: 1024 },
    { width: 820, height: 1180 },
    { width: 912, height: 1368 },
    { width: 1024, height: 768 },
    { width: 1280, height: 800 },
    { width: 1366, height: 768 },
    { width: 1440, height: 900 },
    { width: 1536, height: 864 },
    { width: 1600, height: 1000 },
    { width: 1920, height: 1080 },
  ];

  for (const vp of viewports) {
    test(`Nandi Hills @ ${vp.width}px: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹1,299').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
