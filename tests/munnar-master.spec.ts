import { test, expect } from '@playwright/test';

test.describe('Munnar & Kolukkumalai Trek — Master God-Level Test Suite', () => {
  const tripUrl = '/two-day-trips/munnar-kolukkumalai-treak';

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem('sanchari_intro_played', 'true');
    });
  });

  test('Desktop Master: verifies complete information hierarchy, headings, pricing, tabs, accordion, pickups, and enquiry', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    // 1. Package Identity & Header Container
    const title = page.locator('h1');
    await expect(title).toContainText('Munnar & Kolukkumalai');
    await expect(page.locator('text=Munnar, Kerala').first()).toBeVisible();
    await expect(page.locator('text=2 Days / 1 Night').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Single Primary Image (no gallery, no second hero image)
    const featuredImages = page.locator('img[alt*="Munnar & Kolukkumalai"]');
    await expect(featuredImages).toHaveCount(1);

    // 3. Right-side Price Card & Authoritative Sanchari Pricing (₹4,999 / ₹5,499 / 9% OFF)
    const headerPricing = page.locator('div.mt-4');
    await expect(headerPricing).toContainText('₹4,999');
    await expect(headerPricing).toContainText('₹5,499');

    const bookingCard = page.locator('div.sticky');
    await expect(bookingCard).toBeVisible();
    await expect(bookingCard).toContainText('₹4,999');
    await expect(bookingCard).toContainText('₹5,499');
    await expect(bookingCard).toContainText('9% OFF');
    await expect(bookingCard).toContainText('Per Person');
    await expect(bookingCard).toContainText('(Inclusive of all taxes)');

    // 4. Feature Strip (8 items)
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    const expectedFeatures = [
      'Trekking',
      'Guide',
      'Transport',
      'Meal',
      'Tent Stay',
      'Campfire',
      'Sunrise',
      'Waterfalls',
    ];
    for (const feat of expectedFeatures) {
      await expect(featuresContainer.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 5. Highlights Section & Read More / Read Less Interaction
    await expect(page.getByRole('heading', { name: 'Munnar & Kolukkumalai Trek: Highlights' })).toBeVisible();
    const readMoreBtn = page.locator('button:has-text("Read More")');
    if (await readMoreBtn.isVisible()) {
      await readMoreBtn.click();
      await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
      await page.locator('button:has-text("Read Less")').click();
      await expect(readMoreBtn).toBeVisible();
    }

    // 6. Overview Section & Subheads (ZERO DIFFICULTY)
    await expect(page.getByRole('heading', { name: 'Munnar & Kolukkumalai Trek: Overview' })).toBeVisible();
    await expect(page.locator('text=434 km').first()).toBeVisible();
    await expect(page.locator('text=Sunday').first()).toBeVisible();
    await expect(page.locator('text=Friday').first()).toBeVisible();
    await expect(page.locator('text=Kolukkumalai Height').first()).toBeVisible();
    await expect(page.locator('text=7,735 ft.').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About Munnar & Kolukkumalai Trek:' })).toBeVisible();

    const bodyText = await page.textContent('body');
    // Verify key Munnar & Kolukkumalai concepts
    expect(bodyText).toContain('Kolukkumalai');
    expect(bodyText).toContain('Phantom Hills');
    expect(bodyText).toContain('Eravikulam National Park');
    expect(bodyText).toContain('Attukad');
    expect(bodyText).toContain('Lockhart');
    expect(bodyText).toContain('Periyakanal');

    // Internal Link to /two-day-trips
    const internalLink = page.locator('a[href="/two-day-trips"]:has-text("Two Day Trips From Bangalore")');
    await expect(internalLink).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    const incTabBtn = page.getByRole('button', { name: 'Inclusion' });
    const excTabBtn = page.getByRole('button', { name: 'Exclusion' });
    await expect(incTabBtn).toBeVisible();
    await expect(excTabBtn).toBeVisible();

    await incTabBtn.click();
    await expect(page.locator('text=Round-trip transportation from Bangalore (Non-AC)')).toBeVisible();
    await expect(page.locator('text=2 Breakfasts and 1 Dinner')).toBeVisible();
    await expect(page.locator('text=Guided Phantom Hills trek')).toBeVisible();

    await excTabBtn.click();
    await expect(page.locator('text=Kolukkumalai off-road 4x4 Jeep Safari ride')).toBeVisible();
    await expect(page.locator('text=Saturday and Sunday lunch')).toBeVisible();

    // 8. Tour Plan Accordion
    const tourPlanHeading = page.getByRole('heading', { name: 'Tour Plan' });
    await expect(tourPlanHeading).toBeVisible();

    await expect(page.locator('text=Day 0').first()).toBeVisible();
    await expect(page.locator('text=Departure From Bangalore').first()).toBeVisible();
    await expect(page.locator('text=Day 1').first()).toBeVisible();
    await expect(page.locator('text=Explore Munnar').first()).toBeVisible();
    await expect(page.locator('text=Day 2').first()).toBeVisible();
    await expect(page.locator('text=Kolukkumalai Trek & Departure').first()).toBeVisible();

    // 9. Pickup Points
    await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
    await expect(page.locator('text=Marathahalli — Near Kalamandir')).toBeVisible();
    await expect(page.locator('text=07:00 PM').first()).toBeVisible();
    await expect(page.locator('text=Silk Board — Near Signal')).toBeVisible();
    await expect(page.locator('text=07:20 PM')).toBeVisible();
    await expect(page.locator('text=Electronic City — Bus Stop')).toBeVisible();
    await expect(page.locator('text=07:45 PM')).toBeVisible();
    await expect(page.locator('text=Chandapura — Chandapura Bus Stop')).toBeVisible();
    await expect(page.locator('text=08:10 PM')).toBeVisible();

    // 10. Dropping Points
    await expect(page.getByRole('heading', { name: 'Dropping Points' })).toBeVisible();
    await expect(page.locator('text=Same as pick-up point (Bangalore)')).toBeVisible();

    // 11. Things to Carry
    await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
    await expect(page.locator('text=Personal medication (if any)').first()).toBeVisible();
    await expect(page.locator('text=Strong backpack (preferably waterproof)').first()).toBeVisible();
    await expect(page.locator('text=Fresh pair of clothes for two days').first()).toBeVisible();
    await expect(page.locator('text=Personal toiletries').first()).toBeVisible();
    await expect(page.locator('text=Mosquito repellent cream').first()).toBeVisible();
    await expect(page.locator('text=Water bottles (at least 2 liters of water)').first()).toBeVisible();
    await expect(page.locator('text=Torch / headlamp with fresh batteries (mandatory for emergencies)').first()).toBeVisible();
    await expect(page.locator('text=Energy snacks, dry fruits, or nutrition bars').first()).toBeVisible();
    await expect(page.locator('text=Sunglasses and sunscreen lotion').first()).toBeVisible();
    await expect(page.locator('text=Camera (optional)').first()).toBeVisible();
    await expect(page.locator('text=Sturdy trekking shoes with good grip').first()).toBeVisible();

    // 12. Sanchari Enquiry Form & Privacy Assurance
    const enquiryHeading = page.getByRole('heading', { name: 'Quick Trip Enquiry' });
    await expect(enquiryHeading).toBeVisible();
    await expect(page.locator('text=Your information is securely encrypted and never shared with third parties.')).toBeVisible();

    // 13. Book Now via WhatsApp
    const bookNowBtn = page.locator('button:has-text("Book Now via WhatsApp")').first();
    await expect(bookNowBtn).toBeVisible();

    // 14. ZERO-TOLERANCE PROHIBITIONS AUDIT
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
  });

  // Check Slug Aliases
  test('Slug Aliases: verifies alternate routes resolve cleanly to Munnar', async ({ page }) => {
    const alternateSlugs = [
      '/two-day-trips/munnar-kolukkumalai-treak',
      '/two-day-trips/munnar-kolukkumalai-trek',
      '/two-day-trips/munnar-kolukkumalai',
      '/two-day-trips/munnar-trek',
    ];

    for (const altUrl of alternateSlugs) {
      const response = await page.goto(altUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText('Munnar & Kolukkumalai');
      await expect(page.locator('text=₹4,999').first()).toBeVisible();
    }
  });

  // Responsive Viewports Verification across specified widths
  const viewports = [
    { width: 320, height: 640 },
    { width: 360, height: 740 },
    { width: 375, height: 812 },
    { width: 390, height: 844 },
    { width: 412, height: 915 },
    { width: 430, height: 932 },
    { width: 768, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
    { width: 1600, height: 1000 },
  ];

  for (const vp of viewports) {
    test(`Munnar @ ${vp.width}px: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹4,999').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
