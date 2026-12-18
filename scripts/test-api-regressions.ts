import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

function loadEnvFile(filename: string) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const dbUrl = process.env.DATABASE_URL;
assert.ok(dbUrl, "DATABASE_URL must be set");
const parsed = new URL(dbUrl);
assert.equal(parsed.hostname, "127.0.0.1", "Must target local test DB");
assert.equal(parsed.port, "55432", "Must target port 55432");
assert.equal(parsed.pathname.replace(/^\//, ""), "sanchari_test", "Must target sanchari_test");

const prisma = new PrismaClient();
const BASE_URL = "http://127.0.0.1:3097";

async function waitReady() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`${BASE_URL}/api/v1/trips`);
      if (r.status) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Server did not start in time");
}

async function main() {
  const srv = spawn("./node_modules/.bin/next", ["start", "-H", "127.0.0.1", "-p", "3097"], {
    stdio: "ignore",
    env: { ...process.env, PLAYWRIGHT_TEST: "true" },
  });

  try {
    await waitReady();

    // Authenticate against local test DB admin profile
    const loginRes = await fetch(`${BASE_URL}/api/v1/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: process.env.ADMIN_DEV_EMAIL || "admin@sanchari.in",
        password: process.env.ADMIN_DEV_PASSWORD || "AdminSecretPass2026!",
      }),
    });
    assert.equal(loginRes.status, 200, "Local admin login must succeed");
    const setCookies = loginRes.headers.getSetCookie
      ? loginRes.headers.getSetCookie()
      : [loginRes.headers.get("set-cookie") || ""];
    const cookieHeader = setCookies.map((c) => c.split(";")[0]).join("; ");
    const csrfMatch = cookieHeader.match(/sanchari_csrf_token=([^;]+)/);
    assert.ok(csrfMatch, "CSRF cookie must exist");
    const csrfToken = decodeURIComponent(csrfMatch[1]);

    // 1. Admin GET trip by non-UUID slug (previously threw Postgres 22P02)
    const slugRes = await fetch(`${BASE_URL}/api/v1/admin/trips/gokarna-beach-trek-camping`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(slugRes.status, 200, "GET by slug must return 200 without 22P02");
    const slugJson = await slugRes.json();
    assert.equal(slugJson.trip.slug, "gokarna-beach-trek-camping");
    assert.match(
      slugJson.trip.id,
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
    );

    // 2. Admin GET trip by real UUID
    const uuidRes = await fetch(`${BASE_URL}/api/v1/admin/trips/${slugJson.trip.id}`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(uuidRes.status, 200);
    const uuidJson = await uuidRes.json();
    assert.equal(uuidJson.trip.id, slugJson.trip.id);

    // 3. Admin GET nonexistent slug returns 404 (not 22P02 / 500)
    const missSlugRes = await fetch(`${BASE_URL}/api/v1/admin/trips/does-not-exist-slug-999`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(missSlugRes.status, 404);

    // 4. Admin GET nonexistent UUID returns 404
    const missUuidRes = await fetch(
      `${BASE_URL}/api/v1/admin/trips/99999999-9999-4999-8999-999999999999`,
      { headers: { Cookie: cookieHeader } }
    );
    assert.equal(missUuidRes.status, 404);

    // 5. Admin PUT nonexistent slug returns 404 (not 22P02 / 500)
    const putMissRes = await fetch(`${BASE_URL}/api/v1/admin/trips/does-not-exist-slug-999`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({ title: "Should Not Update" }),
    });
    assert.equal(putMissRes.status, 404);

    // 6. Admin DELETE nonexistent slug returns 404 (not 22P02 / 500)
    const delMissRes = await fetch(`${BASE_URL}/api/v1/admin/trips/does-not-exist-slug-999`, {
      method: "DELETE",
      headers: {
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
    });
    assert.equal(delMissRes.status, 404);

    // 7. POST /api/v1/bookings validation error on missing passengers
    const badBookingRes = await fetch(`${BASE_URL}/api/v1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tripId: "gokarna-beach-trek-camping" }),
    });
    assert.equal(badBookingRes.status, 400);

    // 8. POST /api/v1/bookings preserves unauthenticated preview contract
    const previewRes = await fetch(`${BASE_URL}/api/v1/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tripId: "gokarna-beach-trek-camping",
        travelDate: "2026-12-25",
        travelersCount: 1,
        passengers: [{ fullName: "Preview Tester", age: 28, gender: "Male" }],
      }),
    });
    assert.equal(previewRes.status, 201);
    const previewJson = await previewRes.json();
    assert.equal(previewJson.booking.status, "CONFIRMED");

    console.log("ALL API REGRESSION TESTS PASSED (8/8)");
  } finally {
    srv.kill();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("API regression tests failed:", err);
  process.exit(1);
});
