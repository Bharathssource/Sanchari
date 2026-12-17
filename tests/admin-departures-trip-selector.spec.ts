import { test, expect } from "@playwright/test";

const TRIP_1_UUID = "11111111-1111-4111-8111-111111111111";
const TRIP_2_UUID = "22222222-2222-4222-8222-222222222222";

const MOCK_DB_TRIPS = [
  {
    id: TRIP_1_UUID,
    slug: "adiyogi-nandhi-hills-one-day-trip",
    title: "Adiyogi & Nandhi hills One Day Trip",
    duration: "1 Day",
    price: 1199,
    basePrice: 1199,
    isActive: true,
    isPublished: true,
  },
  {
    id: TRIP_2_UUID,
    slug: "gokarna-beach-trek-camping",
    title: "Gokarna Beach Trek with Camping",
    duration: "2 Days / 1 Night",
    price: 4199,
    basePrice: 4199,
    isActive: true,
    isPublished: true,
  },
];

test.describe("Admin Upcoming Departures — Add Departure Batch Trip Selector", () => {
  let adminCookies: Array<{
    name: string;
    value: string;
    domain: string;
    path: string;
    httpOnly?: boolean;
    secure?: boolean;
    sameSite?: "Strict" | "Lax" | "None";
  }> = [];

  test.beforeAll(async ({ browser }) => {
    const adminEmail =
      process.env.ADMIN_DEV_EMAIL || "admin@sanchari.in";
    const adminPassword =
      process.env.ADMIN_DEV_PASSWORD || "AdminSecretPass2026!";

    const ctx = await browser.newContext();
    const loginRes = await ctx.request.post("/api/v1/admin/login", {
      data: {
        email: adminEmail,
        password: adminPassword,
      },
    });
    expect(loginRes.status()).toBe(200);
    const state = await ctx.storageState();
    adminCookies = state.cookies;
    await ctx.close();
  });

  test.beforeEach(async ({ context }) => {
    await context.addCookies(adminCookies);
  });

  test("populates selector with DB UUID trips, updates price, and posts UUID + priceOverride", async ({
    page,
  }) => {
    let capturedPayload: Record<string, unknown> | null = null;

    await page.route("**/api/v1/admin/departures", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ source: "database", departures: [] }),
        });
        return;
      }

      if (route.request().method() === "POST") {
        capturedPayload = route.request().postDataJSON() as Record<
          string,
          unknown
        >;
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            departure: {
              id: "33333333-3333-4333-8333-333333333333",
              tripId: capturedPayload.tripId,
              startDate: capturedPayload.startDate,
              endDate: capturedPayload.endDate,
              totalSeats: capturedPayload.totalSeats,
              availableSeats: capturedPayload.availableSeats,
              priceOverride: capturedPayload.priceOverride,
              status: capturedPayload.status,
              trip: {
                id: TRIP_2_UUID,
                title: "Gokarna Beach Trek with Camping",
                slug: "gokarna-beach-trek-camping",
                duration: "2 Days / 1 Night",
                basePrice: 4199,
              },
            },
          }),
        });
      }
    });

    await page.route("**/api/v1/admin/trips?status=published", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          source: "database",
          trips: MOCK_DB_TRIPS,
        }),
      });
    });

    await page.goto("/admin/departures");
    await page.getByRole("button", { name: "Add Departure Date" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    const tripSelect = dialog.locator("#departure-trip-select");
    await expect(tripSelect).toBeEnabled();

    const optionValues = await tripSelect
      .locator("option")
      .evaluateAll((opts) => opts.map((o) => (o as HTMLOptionElement).value));
    expect(optionValues).toContain(TRIP_1_UUID);
    expect(optionValues).toContain(TRIP_2_UUID);

    // Selecting Trip 2 updates the Price per Person input to 4199
    await tripSelect.selectOption(TRIP_2_UUID);
    const priceInput = dialog.locator("#departure-price-per-person");
    await expect(priceInput).toHaveValue("4199");

    // Customize batch price (e.g. 4499) and fill dates/seats
    await priceInput.fill("4499");
    await dialog.locator("#departure-start-date").fill("2026-12-25");
    await dialog.locator("#departure-end-date").fill("2026-12-27");
    await dialog.locator("#departure-total-seats").fill("25");
    await dialog.locator("#departure-initial-status").selectOption("FILLING_FAST");

    await dialog.getByRole("button", { name: "Add Departure Date" }).click();

    await expect(dialog).toBeHidden();
    expect(capturedPayload).toEqual({
      tripId: TRIP_2_UUID,
      startDate: "2026-12-25",
      endDate: "2026-12-27",
      totalSeats: 25,
      availableSeats: 25,
      priceOverride: 4499,
      status: "FILLING_FAST",
    });
  });

  test("shows actionable seeding message and disables submit when DB has no eligible trips", async ({
    page,
  }) => {
    await page.route("**/api/v1/admin/departures", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ source: "database", departures: [] }),
      });
    });

    await page.route("**/api/v1/admin/trips?status=published", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ source: "database", trips: [] }),
      });
    });

    await page.goto("/admin/departures");
    await expect(
      page.getByText("Database trip catalogue needs seeding")
    ).toBeVisible();

    await page.getByRole("button", { name: "Add Departure Date" }).click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.getByText("Database catalogue needs seeding")
    ).toBeVisible();
    await expect(dialog.locator("#departure-trip-select")).toBeDisabled();
    await expect(
      dialog.getByRole("button", { name: "Add Departure Date" })
    ).toBeDisabled();
  });

  test("rejects static fallback trip IDs and surfaces error or preserves valid SSR trips", async ({
    page,
  }) => {
    await page.route("**/api/v1/admin/departures", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ source: "fallback", departures: [] }),
      });
    });

    await page.route("**/api/v1/admin/trips?status=published", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          source: "static_fallback",
          trips: [
            {
              id: "adiyogi-nandhi-hills",
              slug: "adiyogi-nandhi-hills-one-day-trip",
              title: "Adiyogi & Nandhi hills One Day Trip",
              price: 1199,
            },
          ],
        }),
      });
    });

    await page.goto("/admin/departures");

    const errorBanner = page.getByText("Could not load trip catalogue from database");
    const preservedToast = page.getByText("Database refresh unavailable; showing loaded trips.");
    await expect(errorBanner.or(preservedToast)).toBeVisible();

    await page.getByRole("button", { name: "Add Departure Date" }).click();
    const dialog = page.getByRole("dialog");
    await expect(
      dialog.locator('#departure-trip-select option[value="adiyogi-nandhi-hills"]')
    ).toHaveCount(0);

    if (await errorBanner.isVisible()) {
      await expect(dialog.locator("#departure-trip-select")).toBeDisabled();
      await expect(
        dialog.getByRole("button", { name: "Add Departure Date" })
      ).toBeDisabled();
    } else {
      await expect(dialog.locator("#departure-trip-select")).toBeEnabled();
    }
  });

  test("preserves zero input, shows field-level errors, handles Escape safely, and shows login link on 401", async ({
    page,
  }) => {
    await page.route("**/api/v1/admin/departures", async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ source: "database", departures: [] }),
        });
        return;
      }
      await new Promise((r) => setTimeout(r, 350));
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({
          error: "Authentication required. Please log in as an administrator.",
        }),
      });
    });

    await page.route("**/api/v1/admin/trips?status=published", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ source: "database", trips: MOCK_DB_TRIPS }),
      });
    });

    await page.goto("/admin/departures");
    await page.getByRole("button", { name: "Add Departure Date" }).click();

    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    // Escape closes modal when not submitting
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();

    // Reopen and verify zero input preservation + field-level validation feedback
    await page.getByRole("button", { name: "Add Departure Date" }).click();
    await expect(dialog).toBeVisible();

    const seatsInput = dialog.locator("#departure-total-seats");
    const priceInput = dialog.locator("#departure-price-per-person");
    await seatsInput.fill("0");
    await expect(seatsInput).toHaveValue("0");
    await priceInput.fill("0");
    await expect(priceInput).toHaveValue("0");

    await dialog.locator("#departure-start-date").fill("2026-12-25");
    await dialog.locator("#departure-end-date").fill("2026-12-24");

    await dialog.getByRole("button", { name: "Add Departure Date" }).click();

    await expect(
      dialog.getByText("End date cannot be earlier than start date.")
    ).toBeVisible();
    await expect(
      dialog.getByText(/Total seats must be a whole number between 1/i)
    ).toBeVisible();
    await expect(
      dialog.getByText(/Price per person must be a whole number between ₹100/i)
    ).toBeVisible();

    // Fix inputs and submit; verify Escape does not close while saving, and 401 renders login link
    await dialog.locator("#departure-end-date").fill("2026-12-26");
    await seatsInput.fill("20");
    await priceInput.fill("1199");
    await dialog.getByRole("button", { name: "Add Departure Date" }).click();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeVisible();

    const signInLink = dialog.locator(
      'a[href="/admin/login?redirect=/admin/departures"]'
    );
    await expect(signInLink).toBeVisible();
  });
});
