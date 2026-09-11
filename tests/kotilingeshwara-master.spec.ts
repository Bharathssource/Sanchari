import { test, expect } from '@playwright/test';

test.describe('Kotilingeshwara Temple One Day Trip — Master God-Level Test Suite', () => {
  const tripUrl = '/one-day-trips/kotilingeshwara-temple-one-day';

  test('Desktop Master: verifies complete information hierarchy, headings, pricing, tabs, accordion, pickups and enquiry', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    const response = await page.goto(tripUrl);
    expect(response?.status()).toBe(200);

    // 1. Package Identity & Header Container
    await expect(page.locator('h1')).toContainText('Kotilingeshwara Temple One Day Trip');
    await expect(page.locator('text=Kolar, Bangalore').first()).toBeVisible();
    await expect(page.locator('text=1 Day').first()).toBeVisible();
    await expect(page.locator('text=Age: 5+')).toBeVisible();
    await expect(page.locator('text=Tax: No Hidden Charges')).toBeVisible();

    // 2. Single Primary Image
    const featuredImages = page.locator('img[alt="Kotilingeshwara Temple One Day Trip"]');
    await expect(featuredImages).toHaveCount(1);

    // 3. Right-side Price Card & Authoritative Pricing
    const priceCard = page.locator('text=Starting from').first().locator('..');
    await expect(priceCard).toBeVisible();
    await expect(page.locator('text=₹1,199').first()).toBeVisible();
    await expect(page.locator('text=₹1,699').first()).toBeVisible();
    await expect(page.locator('text=29% OFF').first()).toBeVisible();
    await expect(page.locator('text=Per Person').first()).toBeVisible();
    await expect(page.locator('text=(Inclusive of all taxes)').first()).toBeVisible();

    // Ensure external reference pricing is NEVER present
    const bodyText = await page.textContent('body');
    expect(bodyText).not.toContain('1499');
    expect(bodyText).not.toContain('2114');
    expect(bodyText).not.toContain('INR 1499');
    expect(bodyText).not.toContain('INR 2114');

    // 4. Feature Strip (6 items)
    const featuresContainer = page.locator('text=Package Features').locator('..');
    await expect(featuresContainer).toBeVisible();
    await expect(featuresContainer.locator('text=Transportation')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Breakfast (Veg)')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Permission Charges')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Someshwara Temple Visit')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Kotilingeshwara Temple Visit')).toHaveCount(1);
    await expect(featuresContainer.locator('text=Professional Guide')).toHaveCount(1);

    // 5. Highlights Section & Read More / Read Less Interaction
    await expect(page.getByRole('heading', { name: 'Kotilingeshwara Trip: Highlights' })).toBeVisible();
    const readMoreBtn = page.locator('button:has-text("Read More")');
    if (await readMoreBtn.isVisible()) {
      await readMoreBtn.click();
      await expect(page.locator('button:has-text("Read Less")')).toBeVisible();
      await page.locator('button:has-text("Read Less")').click();
      await expect(readMoreBtn).toBeVisible();
    }

    // 6. Overview Section & Subheads
    await expect(page.getByRole('heading', { name: 'Kotilingeshwara Trip: Overview' })).toBeVisible();
    await expect(page.locator('text=110 Km')).toBeVisible();
    await expect(page.locator('text=06:00 AM').first()).toBeVisible();
    await expect(page.locator('text=07:00 PM').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'About Kotilingeshwara Temple Trip:' })).toBeVisible();
    await expect(page.locator('text=On weekdays, a minimum of 6 people is required.').first()).toBeVisible();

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
    await expect(page.locator('text=Kotilingeshwara Temple Trip').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pick-up starts from Bangalore' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Reach back to Bangalore' })).toBeVisible();

    // 9. Pickup Points with Maps links
    await expect(page.getByRole('heading', { name: 'Pickup Points' })).toBeVisible();
    await expect(page.locator('text=Banashankari (Bus Stop)')).toBeVisible();
    await expect(page.locator('a[href="https://maps.app.goo.gl/hAFU7ZknVtP8mUhk7"]').first()).toBeVisible();

    // 10. Dropping Points
    await expect(page.locator('text=Same as pick-up point (Bangalore)')).toBeVisible();

    // 11. Things to Carry
    await expect(page.getByRole('heading', { name: 'Things to Carry' })).toBeVisible();
    await expect(page.locator('text=Backpack')).toBeVisible();
    await expect(page.locator('text=Camera (optional)')).toBeVisible();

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
      path: '/home/bharathah/.gemini/antigravity-cli/brain/de5dbd9e-ccce-45b6-a4bd-36c0fe4e0d55/kotilingeshwara_desktop_master.png',
      fullPage: true,
    });
  });

  // Responsive Viewports Verification across all 16 specified widths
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
    { width: 767, height: 1024 },
    { width: 1024, height: 768 },
    { width: 1280, height: 800 },
    { width: 1440, height: 900 },
    { width: 1600, height: 1000 },
  ];

  for (const vp of viewports) {
    test(`Viewport ${vp.width}px: verifies fluid responsiveness, zero overflow, and integrity`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(tripUrl);

      // Verify title is visible
      await expect(page.locator('h1')).toBeVisible();

      // Verify price is visible
      await expect(page.locator('text=₹1,199').first()).toBeVisible();

      // Check horizontal overflow
      const overflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(overflow).toBe(false);
    });
  }
});
