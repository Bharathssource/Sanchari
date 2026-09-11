import { test, expect } from '@playwright/test';

test.describe('Gokarna Beach Trek with Camping — Master God-Level Test Suite', () => {
  const tripUrl = '/two-day-trips/gokarna-beach-trek-camping';

  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem('sanchari_intro_played', 'true');
    });
  });

  test('Desktop Master: verifies complete information hierarchy, headings, pricing, tabs, accordion, pickups and enquiry', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });
    expect(response?.status()).toBe(200);

    // 1. Package Identity & Header Container
    const title = page.locator('h1');
    await expect(title).toContainText('Gokarna Beach Trek with Camping');
    await expect(page.locator('text=Gokarna, Karnataka').first()).toBeVisible();
    await expect(page.locator('text=2 Days / 1 Night').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Single Primary Image (no gallery, no second hero image)
    const featuredImages = page.locator('img[alt="Gokarna Beach Trek with Camping"]');
    await expect(featuredImages).toHaveCount(1);

    // 3. Right-side Price Card & Authoritative Sanchari Pricing (₹4,199 / ₹4,699 / 11% OFF)
    const headerPricing = page.locator('div.mt-4');
    await expect(headerPricing).toContainText('₹4,199');
    await expect(headerPricing).toContainText('₹4,699');

    const bookingCard = page.locator('div.sticky');
    await expect(bookingCard).toBeVisible();
    await expect(bookingCard).toContainText('₹4,199');
    await expect(bookingCard).toContainText('₹4,699');
    await expect(bookingCard).toContainText('11% OFF');
    await expect(bookingCard).toContainText('Per Person');
    await expect(bookingCard).toContainText('(Inclusive of all taxes)');

    // Ensure external reference pricing is absent from package pricing areas
    await expect(headerPricing).not.toContainText('₹3,999');
    await expect(headerPricing).not.toContainText('₹5,499');
    await expect(bookingCard).not.toContainText('₹3,999');
    await expect(bookingCard).not.toContainText('₹5,499');
    const bodyText = await page.textContent('body');
    expect(bodyText).not.toContain('escape2explore');
    expect(bodyText).not.toContain('Escape2Explore');

    // 4. Feature Strip (8 items)
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    const expectedFeatures = [
      'Campfire',
      'Tent Stay',
      'Forest Permits',
      'Swimming',
      'Sunset',
      'Tea Snacks',
      'Meal',
      'Transportation',
    ];
    for (const feat of expectedFeatures) {
      await expect(featuresContainer.locator(`text=${feat}`).first()).toBeVisible();
    }

    // 5. Highlights Section & Read More / Read Less Interaction
    await expect(page.getByRole('heading', { name: 'Gokarna Beach Trek: Highlights' })).toBeVisible();
    const readMoreBtn = page.locator('button:has-text("Read More")');
    if (await readMoreBtn.isVisible()) {
      await readMoreBtn.click();
      await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
      await page.locator('button:has-text("Read Less")').click();
      await expect(readMoreBtn).toBeVisible();
    }

    // 6. Overview Section & Subheads (ZERO DIFFICULTY)
    await expect(page.getByRole('heading', { name: 'Gokarna Beach Trek: Overview' })).toBeVisible();
    await expect(page.locator('text=480 Km').first()).toBeVisible();
    await expect(page.locator('text=Gokarna Beach Trek Distance').first()).toBeVisible();
    await expect(page.locator('text=5 - 6 Km').first()).toBeVisible();
    await expect(page.locator('text=2 Days | 2 Nights').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About Gokarna Beach Trek:' })).toBeVisible();

    // Internal Link to /two-day-trips
    const internalLink = page.locator('a[href="/two-day-trips"]:has-text("Two Day Trips From Bangalore")');
    await expect(internalLink).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    const incTabBtn = page.getByRole('button', { name: 'Inclusion' });
    const excTabBtn = page.getByRole('button', { name: 'Exclusion' });
    await expect(incTabBtn).toBeVisible();
    await expect(excTabBtn).toBeVisible();

    // Click Inclusions Tab
    await incTabBtn.click();
    await expect(page.locator("text=What's Included")).toBeVisible();
    await expect(page.locator("text=What's Not Included")).toHaveCount(0);
    await expect(page.locator('text=Transportation (To and From Bangalore)').first()).toBeVisible();
    await expect(page.locator('text=2 Breakfast (Saturday And Sunday)').first()).toBeVisible();
    await expect(page.locator('text=1 Dinner (Saturday)').first()).toBeVisible();
    await expect(page.locator('text=Beach Trekking (Om Beach, Paradise Beach, Half Moon Beach, Kudle Beach)').first()).toBeVisible();
    await expect(page.locator('text=Beach Visit (Paradise Beach, Om Beach, Half Moon Beach, Dolphin Point)').first()).toBeVisible();
    await expect(page.locator('text=Trek Captain').first()).toBeVisible();
    await expect(page.locator('text=Visit to Honnarava Boating Point (Subject to availability)').first()).toBeVisible();
    await expect(page.locator('text=Murudeshwar Temple Visit').first()).toBeVisible();
    await expect(page.locator('text=Hanging Bridge (if time permits)').first()).toBeVisible();
    await expect(page.locator('text=Mirjan Fort Visit').first()).toBeVisible();
    await expect(page.locator('text=Forest Permits').first()).toBeVisible();
    await expect(page.locator('text=Entry Charges').first()).toBeVisible();
    await expect(page.locator('text=Campfire (depends on weather)').first()).toBeVisible();
    await expect(page.locator('text=Tent stay at the beach site').first()).toBeVisible();

    // Click Exclusions Tab
    await excTabBtn.click();
    await expect(page.locator("text=What's Not Included")).toBeVisible();
    await expect(page.locator("text=What's Included")).toHaveCount(0);
    await expect(page.locator('text=Lunch (Saturday and Sunday)').first()).toBeVisible();
    await expect(page.locator('text=Dinner (Sunday)').first()).toBeVisible();
    await expect(page.locator('text=Anything that is not mentioned in the inclusions').first()).toBeVisible();
    await expect(page.locator('text=Entry charges for any sightseeing area').first()).toBeVisible();

    // 8. Tour Plan Day-by-Day Accordions
    await expect(page.getByRole('heading', { name: 'Tour Plan' })).toBeVisible();
    await expect(page.locator('text=Day 0').first()).toBeVisible();
    await expect(page.locator('text=Day 1').first()).toBeVisible();
    await expect(page.locator('text=Day 2').first()).toBeVisible();

    // Verify key itinerary times and activities
    await expect(page.locator('text=Departure from Bangalore').first()).toBeVisible();
    await expect(page.locator('text=Explore Gokarna Beaches').first()).toBeVisible();
    await expect(page.locator('text=Honnavara Boating & Murdeshwara Temple Visit').first()).toBeVisible();

    // 9. Pickup and Dropping Points
    await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Dropping Points' })).toBeVisible();
    await expect(page.locator('text=Majestic').first()).toBeVisible();
    await expect(page.locator('text=Rajajinagara').first()).toBeVisible();
    await expect(page.locator('text=Yeshwanthpur').first()).toBeVisible();
    await expect(page.locator('text=Goraguntepalya').first()).toBeVisible();
    await expect(page.locator('text=Same as pick-up point (Bangalore)').first()).toBeVisible();

    // 10. Things to Carry (all 11)
    await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
    await expect(page.locator('text=Personal medication').first()).toBeVisible();
    await expect(page.locator('text=Strong backpack').first()).toBeVisible();
    await expect(page.locator('text=Fresh pair of clothes for two days').first()).toBeVisible();
    await expect(page.locator('text=Toiletries').first()).toBeVisible();
    await expect(page.locator('text=Mosquito Repellent Cream').first()).toBeVisible();
    await expect(page.locator('text=Water bottles (at least 2 liters of water)').first()).toBeVisible();
    await expect(page.locator('text=A torch with new batteries').first()).toBeVisible();
    await expect(page.locator('text=You can carry Energy Food').first()).toBeVisible();
    await expect(page.locator('text=Sunglasses, Sunscreen').first()).toBeVisible();
    await expect(page.locator('text=Camera (Optional)').first()).toBeVisible();
    await expect(page.locator('text=Shoes with good grip').first()).toBeVisible();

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
    expect(bodyText).not.toContain('Moderate');
    expect(bodyText).not.toContain('Difficulty:');

    // Ensure no ratings / reviews count
    const starMatches = bodyText?.match(/★|[0-9]\.[0-9]\s*\(/g) || [];
    expect(starMatches.length).toBe(0);

    // Save full desktop screenshot
    await page.screenshot({
      path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/gokarna_desktop_master.png',
      fullPage: true,
    });
  });

  // Check Slug Aliases
  test('Slug Aliases: verifies alternate routes resolve cleanly to Gokarna', async ({ page }) => {
    const alternateSlugs = [
      '/two-day-trips/gokarna-beach-trek',
      '/two-day-trips/gokarna-beach-trek-with-camping',
      '/two-day-trips/gokarna-murudeshwar-two-day-trip',
    ];

    for (const altUrl of alternateSlugs) {
      const response = await page.goto(altUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);
      await expect(page.locator('h1')).toContainText('Gokarna Beach Trek with Camping');
      await expect(page.locator('text=₹4,199').first()).toBeVisible();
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
    test(`Gokarna @ ${vp.width}px: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹4,199').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
