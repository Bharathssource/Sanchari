import assert from "node:assert/strict";
import {
  isUuid,
  mapDbTripToCatalogueOption,
  MAX_DEPARTURE_SEATS,
  MAX_PRICE_OVERRIDE,
  validateCreateDeparturePayload,
  validateUpdateDeparturePayload,
} from "../lib/validations/departure";

const SAMPLE_UUID = "11111111-2222-4333-8444-555555555555";

function run() {
  // 1. UUID validation
  assert.equal(isUuid(SAMPLE_UUID), true, "Valid UUID must pass");
  assert.equal(
    isUuid("gokarna-beach-trek-camping"),
    false,
    "Static slug must NOT pass UUID check"
  );
  assert.equal(isUuid(""), false, "Empty string must fail UUID check");

  // 2. Catalogue option mapping
  const option = mapDbTripToCatalogueOption({
    id: SAMPLE_UUID,
    slug: "gokarna-beach-trek-camping",
    title: "Gokarna Beach Trek with Camping",
    duration: "2 Days / 1 Night",
    price: null,
    basePrice: 4199,
  });
  assert.equal(option.price, 4199);
  assert.equal(option.basePrice, 4199);

  // 3. Reject non-UUID tripId (static slug)
  const slugRes = validateCreateDeparturePayload({
    tripId: "adiyogi-nandhi-hills",
    startDate: "2026-12-25",
    endDate: "2026-12-26",
  });
  assert.equal(slugRes.ok, false, "Static trip ID must be rejected");

  // 4. Reject reversed dates
  const badDatesRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-26",
    endDate: "2026-12-25",
  });
  assert.equal(badDatesRes.ok, false, "End date before start date must fail");

  // 4b. Reject impossible calendar dates (e.g. Feb 31, Apr 31, non-leap Feb 29)
  for (const invalidDate of ["2026-02-31", "2026-04-31", "2026-02-29", "2026-02-31T10:00:00Z"]) {
    const res = validateCreateDeparturePayload({
      tripId: SAMPLE_UUID,
      startDate: invalidDate,
      endDate: "2026-05-01",
    });
    assert.equal(res.ok, false, `Impossible date ${invalidDate} must fail`);
  }
  const leapRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2024-02-29",
    endDate: "2024-03-01",
  });
  assert.equal(leapRes.ok, true, "Valid leap-year date 2024-02-29 must pass");

  // 5. Reject invalid seats & overflow seats
  const badSeatsRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    totalSeats: 10,
    availableSeats: 15,
  });
  assert.equal(badSeatsRes.ok, false, "availableSeats > totalSeats must fail");

  const zeroSeatsRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    totalSeats: 0,
  });
  assert.equal(zeroSeatsRes.ok, false, "totalSeats < 1 must fail");

  const overflowSeatsRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    totalSeats: MAX_DEPARTURE_SEATS + 1,
  });
  assert.equal(
    overflowSeatsRes.ok,
    false,
    `totalSeats > ${MAX_DEPARTURE_SEATS} must fail`
  );

  const int32OverflowRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    totalSeats: 2147483648,
  });
  assert.equal(int32OverflowRes.ok, false, "INT4 overflow seats must fail");

  // 6. Reject low or excessive priceOverride
  const lowPriceRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    priceOverride: 50,
  });
  assert.equal(lowPriceRes.ok, false, "priceOverride < 100 must fail");

  const highPriceRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-26",
    priceOverride: MAX_PRICE_OVERRIDE + 1,
  });
  assert.equal(
    highPriceRes.ok,
    false,
    `priceOverride > ${MAX_PRICE_OVERRIDE} must fail`
  );

  // 7. Accept valid create payload with custom priceOverride
  const validRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-27",
    totalSeats: 25,
    availableSeats: 20,
    priceOverride: 4499,
    status: "FILLING_FAST",
  });
  assert.equal(validRes.ok, true, "Valid payload must succeed");
  if (validRes.ok) {
    assert.equal(validRes.data.tripId, SAMPLE_UUID);
    assert.equal(validRes.data.totalSeats, 25);
    assert.equal(validRes.data.availableSeats, 20);
    assert.equal(validRes.data.priceOverride, 4499);
    assert.equal(validRes.data.status, "FILLING_FAST");
  }

  // 8. Accept null priceOverride (uses trip basePrice)
  const defaultPriceRes = validateCreateDeparturePayload({
    tripId: SAMPLE_UUID,
    startDate: "2026-12-25",
    endDate: "2026-12-25",
    priceOverride: null,
  });
  assert.equal(defaultPriceRes.ok, true, "Null priceOverride must succeed");
  if (defaultPriceRes.ok) {
    assert.equal(defaultPriceRes.data.priceOverride, null);
    assert.equal(defaultPriceRes.data.totalSeats, 20);
    assert.equal(defaultPriceRes.data.availableSeats, 20);
  }

  // 9. Update validation guards seats and dates against existing batch
  const existing = {
    startDate: new Date("2026-12-25"),
    endDate: new Date("2026-12-27"),
    totalSeats: 20,
    availableSeats: 15,
  };
  const badUpdateSeats = validateUpdateDeparturePayload(
    { availableSeats: 25 },
    existing
  );
  assert.equal(
    badUpdateSeats.ok,
    false,
    "Update exceeding existing totalSeats must fail"
  );

  const badUpdateTotal = validateUpdateDeparturePayload(
    { totalSeats: 10 },
    existing
  );
  assert.equal(
    badUpdateTotal.ok,
    false,
    "Reducing totalSeats below availableSeats must fail"
  );

  const validUpdate = validateUpdateDeparturePayload(
    { availableSeats: 5, status: "FILLING_FAST", priceOverride: 4599 },
    existing
  );
  assert.equal(validUpdate.ok, true, "Valid update must succeed");

  // 10. Status-only and seat-only updates remain possible on legacy records with reversed dates
  const legacyReversed = {
    startDate: new Date("2026-12-27"),
    endDate: new Date("2026-12-25"),
    totalSeats: 20,
    availableSeats: 12,
  };
  const legacyStatusUpdate = validateUpdateDeparturePayload(
    { status: "CANCELLED" },
    legacyReversed
  );
  assert.equal(
    legacyStatusUpdate.ok,
    true,
    "Status-only update on legacy reversed-date record must succeed"
  );
  const legacySeatUpdate = validateUpdateDeparturePayload(
    { availableSeats: 6 },
    legacyReversed
  );
  assert.equal(
    legacySeatUpdate.ok,
    true,
    "Seat-only update on legacy reversed-date record must succeed"
  );
  const legacyBadDateUpdate = validateUpdateDeparturePayload(
    { endDate: "2026-12-24" },
    legacyReversed
  );
  assert.equal(
    legacyBadDateUpdate.ok,
    false,
    "Explicit date update producing endDate < startDate must fail"
  );

  console.log("ALL DEPARTURE VALIDATION UNIT TESTS PASSED (10/10)");
}

run();
