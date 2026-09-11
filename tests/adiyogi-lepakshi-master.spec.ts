import { test, expect } from '@playwright/test';

test.describe('Adiyogi and Lepakshi Temple One Day — Master God-Level Test Suite', () => {
  const tripUrl = '/one-day-trips/adiyogi-lepakshi-temple-one-day';

  test('Desktop Master: verifies complete information hierarchy, headings, pricing, tabs, accordion, pickups and enquiry', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(tripUrl);
    expect(response?.status()).toBe(200);

    // 1. Package Identity & Header Container
    await expect(page.locator('h1')).toContainText('Adiyogi and Lepakshi Temple One Day');
    await expect(page.locator('text=Anantapur, Chikkaballapura').first()).toBeVisible();
    await expect(page.locator('text=1 Day').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Single Primary Image
    const featuredImages = page.locator('img[alt="Adiyogi and Lepakshi Temple One Day"]');
    await expect(featuredImages).toHaveCount(1);

    // 3. Right-side Price Card & Authoritative Pricing
    const priceCard = page.locator('text=Starting from').first().locator('..');
    await expect(priceCard).toBeVisible();
    await expect(page.locator('text=₹1,399').first()).toBeVisible();
    await expect(page.locator('text=₹1,899').first()).toBeVisible();
    await expect(page.locator('text=26% OFF').first()).toBeVisible();
    await expect(page.locator('text=Per Person').first()).toBeVisible();
    await expect(page.locator('text=(Inclusive of all taxes)').first()).toBeVisible();

    // Ensure external reference pricing is NEVER present
    const bodyText = await page.textContent('body');
    expect(bodyText).not.toContain('1799');
    expect(bodyText).not.toContain('2284');
    expect(bodyText).not.toContain('2427');
    expect(bodyText).not.toContain('INR 1799');
    expect(bodyText).not.toContain('INR 2284');

    // 4. Feature Strip (6 legitimate items)
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    await expect(featuresContainer.locator('text=Transportation')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Breakfast')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Lepakshi Temple Visit')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Jatayu Theme Park')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Adiyogi Light Show')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Professional Guide')).toHaveCount(1);

    // 5. Highlights Section & Read More / Read Less Interaction
    await expect(page.getByRole('heading', { name: 'Adiyogi and Lepakshi Temple Trip: Highlights' })).toBeVisible();
    const readMoreBtn = page.locator('button:has-text("Read More")');
    if (await readMoreBtn.isVisible()) {
      await readMoreBtn.click();
      await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
      await page.locator('button:has-text("Read Less")').click();
      await expect(readMoreBtn).toBeVisible();
    }

    // 6. Overview Section & Subheads
    await expect(page.getByRole('heading', { name: 'Adiyogi Trip: Overview' })).toBeVisible();
    await expect(page.locator('text=130 Km')).toBeVisible();
    await expect(page.locator('text=06:00 AM').first()).toBeVisible();
    await expect(page.locator('text=09:00 PM').first()).toBeVisible();
    await expect(page.locator('text=15 hours (approx.)')).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About Adiyogi & Lepakshi Temple Trip:' })).toBeVisible();
    await expect(page.locator('text=On weekdays, a minimum of 6 people are required.').first()).toBeVisible();

    // Internal Link to /one-day-trips
    const internalLink = page.locator('a[href="/one-day-trips"]:has-text("One Day Trips From Bangalore")');
    await expect(internalLink).toBeVisible();

    // 7. Inclusions & Exclusions Tabs
    const incTabBtn = page.getByRole('button', { name: /Inclusions/i });
    const excTabBtn = page.getByRole('button', { name: /Exclusions/i });
    const bothTabBtn = page.getByRole('button', { name: /View Both/i });

    await expect(incTabBtn).toBeVisible();
    await expect(excTabBtn).toBeVisible();

    // Click Inclusions Tab
    await incTabBtn.click();
    await expect(page.locator('text=What\'s Included')).toBeVisible();
    await expect(page.locator('text=What\'s Not Included')).toHaveCount(0);

    // Click Exclusions Tab
    await excTabBtn.click();
    await expect(page.locator('text=What\'s Not Included')).toBeVisible();
    await expect(page.locator('text=What\'s Included')).toHaveCount(0);

    // Click View Both
    await bothTabBtn.click();
    await expect(page.locator('text=What\'s Included')).toBeVisible();
    await expect(page.locator('text=What\'s Not Included')).toBeVisible();

    // 8. Tour Plan Accordion
    await expect(page.getByRole('heading', { name: 'Tour Plan' })).toBeVisible();
    await expect(page.locator('text=Adiyogi and Lepakshi Temple Trip').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pick-up starts from Bangalore' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Arrival back in Bangalore' })).toBeVisible();

    // 9. Pickup Points with Maps links
    await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
    await expect(page.locator('text=RR Nagar — Near Gopalan Arcade')).toBeVisible();
    await expect(page.locator('text=Banashankari — BMTC Bus Stop')).toBeVisible();
    await expect(page.locator('text=BTM — Udupi Garden Bus Stop, near HP petrol pump')).toBeVisible();
    await expect(page.locator('text=Silk Board — Near signal')).toBeVisible();
    await expect(page.locator('text=Marathahalli — Opposite side of Kalamandir')).toBeVisible();
    await expect(page.locator('text=Tin Factory — Near HP Petrol Pump')).toBeVisible();
    await expect(page.locator('text=Hebbal — Opposite Side Of Esteem Mall')).toBeVisible();

    // 10. Dropping Points
    await expect(page.locator('text=Same as pick-up point (Bangalore)')).toBeVisible();

    // 11. Things to Carry
    await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
    await expect(page.locator('text=Water Bottle')).toBeVisible();
    await expect(page.locator('text=Backpack with waterproof lining')).toBeVisible();
    await expect(page.locator('text=Hiking shoes')).toBeVisible();
    await expect(page.locator('text=Personal medical kit')).toBeVisible();
    await expect(page.locator('text=Caps')).toBeVisible();
    await expect(page.locator('text=Energy bars or snacks, chocolates, etc.')).toBeVisible();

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
    expect(bodyText).not.toContain('Sanchari Advantage');
    expect(bodyText).not.toContain('Escape2Explore');
    expect(bodyText).not.toContain('escape2explore');
    expect(bodyText).not.toContain('Moderate');
    expect(bodyText).not.toContain('Difficulty');

    // Ensure no ratings / reviews count
    const starMatches = bodyText?.match(/★|[0-9]\.[0-9]\s*\(/g) || [];
    expect(starMatches.length).toBe(0);

    // Save full desktop screenshot
    await page.screenshot({
      path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/adiyogi_lepakshi_desktop_master.png',
      fullPage: true,
    });
  });

  // Responsive Viewports Verification across all specified widths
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
    test(`Viewport ${vp.width}px: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(tripUrl, { waitUntil: 'domcontentloaded' });

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹1,399').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
