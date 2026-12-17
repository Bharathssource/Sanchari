import { DepartureStatus } from "@prisma/client";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAX_DEPARTURE_SEATS = 1000;
export const MAX_PRICE_OVERRIDE = 10_000_000;

export const VALID_DEPARTURE_STATUSES: readonly DepartureStatus[] = [
  "SCHEDULED",
  "FILLING_FAST",
  "SOLD_OUT",
  "COMPLETED",
  "CANCELLED",
];

export interface TripCatalogueOption {
  id: string;
  slug: string;
  title: string;
  duration?: string;
  price: number;
  basePrice: number;
}

export interface ValidatedCreateDeparture {
  tripId: string;
  startDate: Date;
  endDate: Date;
  totalSeats: number;
  availableSeats: number;
  priceOverride: number | null;
  status: DepartureStatus;
}

export interface ValidatedUpdateDeparture {
  startDate?: Date;
  endDate?: Date;
  totalSeats?: number;
  availableSeats?: number;
  priceOverride?: number | null;
  status?: DepartureStatus;
}

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value.trim());
}

export function mapDbTripToCatalogueOption(trip: {
  id: string;
  slug: string;
  title: string;
  duration?: string | null;
  price?: number | null;
  basePrice: number;
}): TripCatalogueOption {
  const effectivePrice = trip.price ?? trip.basePrice;
  return {
    id: trip.id,
    slug: trip.slug,
    title: trip.title,
    duration: trip.duration ?? undefined,
    price: effectivePrice,
    basePrice: trip.basePrice,
  };
}

function isValidCalendarYmd(year: number, month: number, day: number): boolean {
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function parseValidDate(value: unknown): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : new Date(value.getTime());
  }
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const year = Number.parseInt(dateOnlyMatch[1], 10);
    const month = Number.parseInt(dateOnlyMatch[2], 10);
    const day = Number.parseInt(dateOnlyMatch[3], 10);
    if (!isValidCalendarYmd(year, month, day)) {
      return null;
    }
    return new Date(Date.UTC(year, month - 1, day));
  }

  const isoPrefixMatch = /^(\d{4})-(\d{2})-(\d{2})T/.exec(trimmed);
  if (isoPrefixMatch) {
    const year = Number.parseInt(isoPrefixMatch[1], 10);
    const month = Number.parseInt(isoPrefixMatch[2], 10);
    const day = Number.parseInt(isoPrefixMatch[3], 10);
    if (!isValidCalendarYmd(year, month, day)) {
      return null;
    }
    const parsed = new Date(trimmed);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
}

function parseStrictInt(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^-?\d+$/.test(trimmed)) return null;
    const parsed = Number.parseInt(trimmed, 10);
    return Number.isSafeInteger(parsed) ? parsed : null;
  }
  return null;
}

function parsePriceOverride(
  rawPrice: unknown
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (rawPrice === undefined || rawPrice === null || rawPrice === "") {
    return { ok: true, value: null };
  }
  const parsed = parseStrictInt(rawPrice);
  if (parsed === null || parsed < 100 || parsed > MAX_PRICE_OVERRIDE) {
    return {
      ok: false,
      error: `Price per person must be a whole number between ₹100 and ₹${MAX_PRICE_OVERRIDE.toLocaleString("en-IN")}.`,
    };
  }
  return { ok: true, value: parsed };
}

export function validateCreateDeparturePayload(
  rawBody: unknown
): { ok: true; data: ValidatedCreateDeparture } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const body = rawBody as Record<string, unknown>;
  const rawTripId = typeof body.tripId === "string" ? body.tripId.trim() : "";

  if (!isUuid(rawTripId)) {
    return {
      ok: false,
      error: "A valid database trip UUID is required.",
    };
  }

  const startDate = parseValidDate(body.startDate);
  if (!startDate) {
    return {
      ok: false,
      error: "A valid departure start date is required.",
    };
  }

  const endDate =
    body.endDate !== undefined && body.endDate !== null && body.endDate !== ""
      ? parseValidDate(body.endDate)
      : new Date(startDate.getTime());

  if (!endDate) {
    return {
      ok: false,
      error: "Departure end date is invalid.",
    };
  }

  if (endDate.getTime() < startDate.getTime()) {
    return {
      ok: false,
      error: "End date cannot be earlier than start date.",
    };
  }

  let totalSeats = 20;
  if (body.totalSeats !== undefined && body.totalSeats !== null && body.totalSeats !== "") {
    const parsedSeats = parseStrictInt(body.totalSeats);
    if (
      parsedSeats === null ||
      parsedSeats < 1 ||
      parsedSeats > MAX_DEPARTURE_SEATS
    ) {
      return {
        ok: false,
        error: `Total seats must be a whole number between 1 and ${MAX_DEPARTURE_SEATS.toLocaleString("en-IN")}.`,
      };
    }
    totalSeats = parsedSeats;
  }

  let availableSeats = totalSeats;
  if (
    body.availableSeats !== undefined &&
    body.availableSeats !== null &&
    body.availableSeats !== ""
  ) {
    const parsedAvail = parseStrictInt(body.availableSeats);
    if (parsedAvail === null || parsedAvail < 0 || parsedAvail > totalSeats) {
      return {
        ok: false,
        error: `Available seats must be between 0 and total seats (${totalSeats}).`,
      };
    }
    availableSeats = parsedAvail;
  }

  const rawPriceInput =
    body.priceOverride !== undefined ? body.priceOverride : body.price;
  const priceResult = parsePriceOverride(rawPriceInput);
  if (!priceResult.ok) {
    return priceResult;
  }

  const statusInput =
    typeof body.status === "string" && body.status.trim().length > 0
      ? body.status.trim()
      : "SCHEDULED";

  if (!VALID_DEPARTURE_STATUSES.includes(statusInput as DepartureStatus)) {
    return {
      ok: false,
      error: "Invalid departure status.",
    };
  }

  return {
    ok: true,
    data: {
      tripId: rawTripId,
      startDate,
      endDate,
      totalSeats,
      availableSeats,
      priceOverride: priceResult.value,
      status: statusInput as DepartureStatus,
    },
  };
}

export function validateUpdateDeparturePayload(
  rawBody: unknown,
  existing: {
    startDate: Date;
    endDate: Date;
    totalSeats: number;
    availableSeats: number;
  }
): { ok: true; data: ValidatedUpdateDeparture } | { ok: false; error: string } {
  if (!rawBody || typeof rawBody !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const body = rawBody as Record<string, unknown>;
  const data: ValidatedUpdateDeparture = {};

  if (body.startDate !== undefined) {
    const parsed = parseValidDate(body.startDate);
    if (!parsed) {
      return { ok: false, error: "Departure start date is invalid." };
    }
    data.startDate = parsed;
  }

  if (body.endDate !== undefined) {
    const parsed = parseValidDate(body.endDate);
    if (!parsed) {
      return { ok: false, error: "Departure end date is invalid." };
    }
    data.endDate = parsed;
  }

  if (data.startDate !== undefined || data.endDate !== undefined) {
    const effectiveStart = data.startDate ?? existing.startDate;
    const effectiveEnd = data.endDate ?? existing.endDate;
    if (effectiveEnd.getTime() < effectiveStart.getTime()) {
      return {
        ok: false,
        error: "End date cannot be earlier than start date.",
      };
    }
  }

  if (body.totalSeats !== undefined) {
    const parsedSeats = parseStrictInt(body.totalSeats);
    if (
      parsedSeats === null ||
      parsedSeats < 1 ||
      parsedSeats > MAX_DEPARTURE_SEATS
    ) {
      return {
        ok: false,
        error: `Total seats must be a whole number between 1 and ${MAX_DEPARTURE_SEATS.toLocaleString("en-IN")}.`,
      };
    }
    data.totalSeats = parsedSeats;
  }

  const effectiveTotalSeats = data.totalSeats ?? existing.totalSeats;

  if (body.availableSeats !== undefined) {
    const parsedAvail = parseStrictInt(body.availableSeats);
    if (
      parsedAvail === null ||
      parsedAvail < 0 ||
      parsedAvail > effectiveTotalSeats
    ) {
      return {
        ok: false,
        error: `Available seats must be between 0 and total seats (${effectiveTotalSeats}).`,
      };
    }
    data.availableSeats = parsedAvail;
  } else if (
    data.totalSeats !== undefined &&
    existing.availableSeats > effectiveTotalSeats
  ) {
    return {
      ok: false,
      error: `Total seats cannot be reduced below currently available seats (${existing.availableSeats}).`,
    };
  }

  const rawPriceInput =
    body.priceOverride !== undefined ? body.priceOverride : body.price;
  if (rawPriceInput !== undefined) {
    const priceResult = parsePriceOverride(rawPriceInput);
    if (!priceResult.ok) {
      return priceResult;
    }
    data.priceOverride = priceResult.value;
  }

  if (body.status !== undefined) {
    const statusInput =
      typeof body.status === "string" ? body.status.trim() : "";
    if (!VALID_DEPARTURE_STATUSES.includes(statusInput as DepartureStatus)) {
      return { ok: false, error: "Invalid departure status." };
    }
    data.status = statusInput as DepartureStatus;
  }

  return { ok: true, data };
}
