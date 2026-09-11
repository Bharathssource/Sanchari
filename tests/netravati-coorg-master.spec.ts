import { test, expect } from '@playwright/test';

test.describe('Netravati Trek & Coorg — Master Two-Day Trips Test Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.sessionStorage.setItem('sanchari_intro_played', 'true');
    });
  });

  /* =========================================================================
     NETRAVATI TREK TESTS
     ========================================================================= */
  test.describe('Netravati Trek (/two-day-trips/netravati-trek)', () => {
    const netravatiUrl = '/two-day-trips/netravati-trek';

    test('Desktop Master: complete information hierarchy, pricing, tabs, accordions, and audit', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(netravatiUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);

      // 1. Identity & Badges
      await expect(page.locator('h1')).toContainText('Netravati Trek');
      await expect(page.locator('text=Chikkamagaluru, Karnataka').first()).toBeVisible();
      await expect(page.locator('text=2 Days / 1 Night').first()).toBeVisible();
      await expect(page.locator('text=Age: 10+').first()).toBeVisible();
      await expect(page.locator('text=Tax: No Hidden Charges').first()).toBeVisible();

      // 2. Single primary image (no gallery, no second hero)
      const primaryImages = page.locator('img[alt="Netravati Trek"]');
      await expect(primaryImages).toHaveCount(1);

      // 3. Right-side Price Card & Authoritative Sanchari Pricing
      const headerPricing = page.locator('div.mt-4');
      await expect(headerPricing).toContainText('₹3,999');
      await expect(headerPricing).toContainText('₹4,499');

      const bookingCard = page.locator('div.sticky');
      await expect(bookingCard).toBeVisible();
      await expect(bookingCard).toContainText('₹3,999');
      await expect(bookingCard).toContainText('₹4,499');
      await expect(bookingCard).toContainText('11% OFF');
      await expect(bookingCard).toContainText('Per Person');
      await expect(bookingCard).toContainText('(Inclusive of all taxes)');

      // Ensure forbidden reference pricing is absent from package pricing areas
      await expect(headerPricing).not.toContainText('₹4,199');
      await expect(headerPricing).not.toContainText('₹5,599');
      await expect(bookingCard).not.toContainText('₹4,199');
      await expect(bookingCard).not.toContainText('₹5,599');
      await expect(bookingCard).not.toContainText('25% OFF');
      const bodyText = await page.textContent('body');
      expect(bodyText).not.toContain('escape2explore');
      expect(bodyText).not.toContain('Escape2Explore');

      // 4. Feature Strip (8 items)
      const featuresContainer = page.locator('text=Package Features').locator('..');
      await expect(featuresContainer).toBeVisible();
      const expectedFeatures = [
        'Dormitory / Homestay Stay',
        'Transportation',
        'Trekking',
        'Trip Captain / Guide',
        'Temple Visit',
        'Tea & Snacks',
        'Wholesome Meals',
        'Campfire',
      ];
      for (const feat of expectedFeatures) {
        await expect(featuresContainer.locator(`text=${feat}`).first()).toBeVisible();
      }

      // 5. Highlights Section & Read More / Read Less Interaction
      await expect(page.getByRole('heading', { name: 'Netravati Trek: Highlights' })).toBeVisible();
      const readMoreBtn = page.locator('button:has-text("Read More")');
      if (await readMoreBtn.isVisible()) {
        await readMoreBtn.click();
        await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
        await page.locator('button:has-text("Read Less")').click();
        await expect(readMoreBtn).toBeVisible();
      }

      // 6. Overview Section & Activity Grid (ZERO DIFFICULTY)
      await expect(page.getByRole('heading', { name: 'Netravati Trek: Overview' })).toBeVisible();
      await expect(page.locator('text=320 Km').first()).toBeVisible();
      await expect(page.locator('text=4,986 ft').first()).toBeVisible();
      await expect(page.locator('text=14 km approx.').first()).toBeVisible();
      await expect(page.getByRole('heading', { name: 'About Netravati Trek, Chikmagalur:' })).toBeVisible();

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
      await expect(page.locator('text=Forest Department Permission Charges').first()).toBeVisible();
      await expect(page.locator('text=Experienced Trek Captain / Guide').first()).toBeVisible();

      // Click Exclusions Tab
      await excTabBtn.click();
      await expect(page.locator("text=What's Not Included")).toBeVisible();
      await expect(page.locator("text=What's Included")).toHaveCount(0);
      await expect(page.locator('text=Anything not included in the inclusion list').first()).toBeVisible();

      // 8. Tour Plan Day-by-Day Accordions
      await expect(page.getByRole('heading', { name: 'Tour Plan' })).toBeVisible();
      await expect(page.locator('text=Day 0').first()).toBeVisible();
      await expect(page.locator('text=Day 1').first()).toBeVisible();
      await expect(page.locator('text=Day 2').first()).toBeVisible();

      // 9. Pickup & Drop Points
      await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Dropping Points' })).toBeVisible();
      await expect(page.locator('text=Majestic').first()).toBeVisible();
      await expect(page.locator('text=Rajajinagar').first()).toBeVisible();
      await expect(page.locator('text=Yeshwanthpur').first()).toBeVisible();
      await expect(page.locator('text=Gorguntepalya').first()).toBeVisible();
      await expect(page.locator('text=Same as pick-up (Bangalore)').first()).toBeVisible();

      // 10. Things to Carry
      await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
      await expect(page.locator('text=Personal medication').first()).toBeVisible();
      await expect(page.locator('text=Strong backpack').first()).toBeVisible();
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
      expect(bodyText).not.toContain('Sanchari Advantage');
      expect(bodyText).not.toContain('Traveler Reviews');
      expect(bodyText).not.toContain('Customer Reviews');
      expect(bodyText).not.toContain('Moderate');
      expect(bodyText).not.toContain('Difficulty');

      // Ensure no ratings / reviews count
      const starMatches = bodyText?.match(/★|[0-9]\.[0-9]\s*\(/g) || [];
      expect(starMatches.length).toBe(0);

      // Save full desktop screenshot
      await page.screenshot({
        path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/netravati_desktop_master.png',
        fullPage: true,
      });
    });
  });

  /* =========================================================================
     COORG TESTS
     ========================================================================= */
  test.describe('Coorg (/two-day-trips/coorg)', () => {
    const coorgUrl = '/two-day-trips/coorg';

    test('Desktop Master: complete information hierarchy, pricing, tabs, accordions, and audit', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      const response = await page.goto(coorgUrl, { waitUntil: 'domcontentloaded' });
      expect(response?.status()).toBe(200);

      // 1. Identity & Badges
      await expect(page.locator('h1')).toContainText('Coorg');
      await expect(page.locator('main').getByText('Coorg, Karnataka').first()).toBeVisible();
      await expect(page.locator('text=2 Days / 1 Night').first()).toBeVisible();
      await expect(page.locator('text=Age: 5+').first()).toBeVisible();
      await expect(page.locator('text=Tax: No Hidden Charges').first()).toBeVisible();

      // 2. Single primary image (no gallery, no second hero)
      const primaryImages = page.locator('img[alt="Coorg"]');
      await expect(primaryImages).toHaveCount(1);

      // 3. Right-side Price Card & Authoritative Sanchari Pricing
      const headerPricing = page.locator('div.mt-4');
      await expect(headerPricing).toContainText('₹3,999');
      await expect(headerPricing).toContainText('₹4,499');

      const bookingCard = page.locator('div.sticky');
      await expect(bookingCard).toBeVisible();
      await expect(bookingCard).toContainText('₹3,999');
      await expect(bookingCard).toContainText('₹4,499');
      await expect(bookingCard).toContainText('11% OFF');
      await expect(bookingCard).toContainText('Per Person');
      await expect(bookingCard).toContainText('(Inclusive of all taxes)');

      // Ensure forbidden reference pricing is absent
      const bodyText = await page.textContent('body');
      expect(bodyText).not.toContain('₹3,799');
      expect(bodyText).not.toContain('₹5,427');
      expect(bodyText).not.toContain('5427');
      expect(bodyText).not.toContain('30% OFF');
      expect(bodyText).not.toContain('escape2explore');
      expect(bodyText).not.toContain('Escape2Explore');

      // 4. Feature Strip (7 items)
      const featuresContainer = page.locator('text=Package Features').locator('..');
      await expect(featuresContainer).toBeVisible();
      const expectedFeatures = [
        'Dormitory / Homestay Stay',
        'Temple Visit',
        'Wholesome Meals',
        'Transportation',
        'Trip Captain / Guide',
        'Campfire',
        'All Permits',
      ];
      for (const feat of expectedFeatures) {
        await expect(featuresContainer.locator(`text=${feat}`).first()).toBeVisible();
      }

      // 5. Highlights Section & Read More / Read Less Interaction
      await expect(page.getByRole('heading', { name: 'Coorg Tour Package: Highlights' })).toBeVisible();
      const readMoreBtn = page.locator('button:has-text("Read More")');
      if (await readMoreBtn.isVisible()) {
        await readMoreBtn.click();
        await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
        await page.locator('button:has-text("Read Less")').click();
        await expect(readMoreBtn).toBeVisible();
      }

      // 6. Overview Section & Activity Grid (ZERO DIFFICULTY)
      await expect(page.getByRole('heading', { name: 'Coorg Tour Package: Overview' })).toBeVisible();
      await expect(page.locator('text=250 Km').first()).toBeVisible();
      await expect(page.getByRole('heading', { name: 'About Coorg Tour Package:' })).toBeVisible();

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
      await expect(page.locator('text=Golden Temple').first()).toBeVisible();
      await expect(page.locator('text=Abbey Falls Visit').first()).toBeVisible();

      // Click Exclusions Tab
      await excTabBtn.click();
      await expect(page.locator("text=What's Not Included")).toBeVisible();
      await expect(page.locator("text=What's Included")).toHaveCount(0);
      await expect(page.locator('text=Mandalpatti Jeep ride').first()).toBeVisible();

      // 8. Tour Plan Day-by-Day Accordions
      await expect(page.getByRole('heading', { name: 'Tour Plan' })).toBeVisible();
      await expect(page.locator('text=Day 0').first()).toBeVisible();
      await expect(page.locator('text=Day 1').first()).toBeVisible();
      await expect(page.locator('text=Day 2').first()).toBeVisible();

      // 9. Pickup & Drop Points
      await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'Dropping Points' })).toBeVisible();
      await expect(page.locator('text=Banashankari').first()).toBeVisible();
      await expect(page.locator('text=BTM').first()).toBeVisible();
      await expect(page.locator('text=Silk Board').first()).toBeVisible();
      await expect(page.locator('text=Marathahalli').first()).toBeVisible();
      await expect(page.locator('text=RR Nagar').first()).toBeVisible();
      await expect(page.locator('text=Same as pick-up point (Bangalore)').first()).toBeVisible();

      // 10. Things to Carry
      await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
      await expect(page.locator('text=Water Bottle').first()).toBeVisible();
      await expect(page.locator('text=Backpack with waterproof linings').first()).toBeVisible();
      await expect(page.locator('text=Hiking shoes').first()).toBeVisible();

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
      expect(bodyText).not.toContain('Sanchari Advantage');
      expect(bodyText).not.toContain('Traveler Reviews');
      expect(bodyText).not.toContain('Customer Reviews');
      expect(bodyText).not.toContain('Moderate');
      expect(bodyText).not.toContain('Difficulty');

      // Ensure no ratings / reviews count
      const starMatches = bodyText?.match(/★|[0-9]\.[0-9]\s*\(/g) || [];
      expect(starMatches.length).toBe(0);

      // Save full desktop screenshot
      await page.screenshot({
        path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/coorg_desktop_master.png',
        fullPage: true,
      });
    });
  });

  // Responsive Viewports Verification across all 21 specified widths for both packages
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
    test(`Netravati Trek @ ${vp.width}px: fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/two-day-trips/netravati-trek', { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹3,999').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });

    test(`Coorg @ ${vp.width}px: fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/two-day-trips/coorg', { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹3,999').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
