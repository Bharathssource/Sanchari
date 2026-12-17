import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { PrismaClient } from "@prisma/client";

function loadEnvFile(filename: string) {
  const filePath = path.resolve(process.cwd(), filename);
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx <= 0) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    let val = trimmed.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

function assertIsolatedTestDb(urlStr: string | undefined, label: string) {
  assert.ok(urlStr, `${label} must be set`);
  const parsed = new URL(urlStr);
  const dbName = parsed.pathname.replace(/^\//, "");
  assert.equal(parsed.hostname, "127.0.0.1", `${label} host must be 127.0.0.1`);
  assert.equal(parsed.port, "55432", `${label} port must be 55432`);
  assert.equal(dbName, "sanchari_test", `${label} DB must be sanchari_test`);
}

assertIsolatedTestDb(process.env.DATABASE_URL, "DATABASE_URL");
assertIsolatedTestDb(process.env.DIRECT_URL, "DIRECT_URL");

const prisma = new PrismaClient();
const BASE_URL = "http://127.0.0.1:3099";

async function waitReady(url: string) {
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(url);
      if (res.status) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("Server did not start in time");
}

async function main() {
  const srv = spawn("./node_modules/.bin/next", ["start", "-H", "127.0.0.1", "-p", "3099"], {
    stdio: "ignore",
    env: { ...process.env, PLAYWRIGHT_TEST: "true" },
  });

  let createdDepartureId: string | null = null;

  try {
    await waitReady(`${BASE_URL}/admin/login`);

    // Authenticate against real PostgreSQL Profile row
    const loginRes = await fetch(`${BASE_URL}/api/v1/admin/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@sanchari.in",
        password: "AdminSecretPass2026!",
      }),
    });
    assert.equal(loginRes.status, 200, "Admin login against DB profile must succeed");
    const setCookies = loginRes.headers.getSetCookie
      ? loginRes.headers.getSetCookie()
      : [loginRes.headers.get("set-cookie") || ""];
    const cookieHeader = setCookies.map((c) => c.split(";")[0]).join("; ");
    const csrfMatch = cookieHeader.match(/sanchari_csrf_token=([^;]+)/);
    assert.ok(csrfMatch, "CSRF cookie must be set on login");
    const csrfToken = decodeURIComponent(csrfMatch[1]);

    // 1. GET /api/v1/admin/trips?status=published returns actual DB trips
    const tripsRes = await fetch(`${BASE_URL}/api/v1/admin/trips?status=published`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(tripsRes.status, 200);
    const tripsJson = await tripsRes.json();
    assert.equal(tripsJson.source, "database", "Trips API must use live PostgreSQL");
    assert.equal(tripsJson.trips.length, 23, "All 23 published DB trips must be returned");

    // 2. Verify SSR /admin/departures HTML contains DB trips
    const ssrRes = await fetch(`${BASE_URL}/admin/departures`, {
      headers: { Cookie: cookieHeader },
    });
    assert.equal(ssrRes.status, 200);
    const ssrHtml = await ssrRes.text();
    assert.ok(
      ssrHtml.includes("Gokarna Beach Trek with Camping"),
      "SSR /admin/departures must include DB trip titles"
    );

    // 3. Select real Gokarna DB trip
    const gokarnaTrip = tripsJson.trips.find(
      (t: { slug: string }) => t.slug === "gokarna-beach-trek-camping"
    );
    assert.ok(gokarnaTrip, "Gokarna trip must exist in DB response");

    const baselineCountBefore = await prisma.tripDeparture.count();

    // 4. Create departure batch with custom priceOverride
    const postRes = await fetch(`${BASE_URL}/api/v1/admin/departures`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        tripId: gokarnaTrip.id,
        startDate: "2026-12-25",
        endDate: "2026-12-27",
        totalSeats: 25,
        availableSeats: 25,
        priceOverride: 4499,
        status: "FILLING_FAST",
      }),
    });
    assert.equal(postRes.status, 201, "POST departure must return 201");
    const postJson = await postRes.json();
    createdDepartureId = postJson.departure.id;
    assert.ok(createdDepartureId, "Created departure must have UUID id");

    // 5 & 6. Verify tripId & custom priceOverride & FK relation directly in PostgreSQL
    const dbRow = await prisma.tripDeparture.findUnique({
      where: { id: createdDepartureId },
      include: { trip: true },
    });
    assert.ok(dbRow, "Created departure must exist in PostgreSQL");
    assert.equal(dbRow.tripId, gokarnaTrip.id, "tripId must match selected Trip.id");
    assert.equal(dbRow.priceOverride, 4499, "priceOverride must persist as 4499");
    assert.equal(dbRow.totalSeats, 25);
    assert.equal(dbRow.availableSeats, 25);
    assert.equal(dbRow.status, "FILLING_FAST");
    assert.equal(dbRow.trip.slug, "gokarna-beach-trek-camping");

    // 7. Retrieve created departure via GET endpoint
    const getDepRes = await fetch(
      `${BASE_URL}/api/v1/admin/departures?tripId=${gokarnaTrip.id}`,
      { headers: { Cookie: cookieHeader } }
    );
    assert.equal(getDepRes.status, 200);
    const getDepJson = await getDepRes.json();
    assert.equal(getDepJson.source, "database");
    const fetchedCreated = getDepJson.departures.find(
      (d: { id: string }) => d.id === createdDepartureId
    );
    assert.ok(fetchedCreated, "GET departures must return the created DB batch");
    assert.equal(fetchedCreated.priceOverride, 4499);
    assert.equal(fetchedCreated.trip.id, gokarnaTrip.id);

    // 8. Test PUT updates (seats, status, priceOverride)
    const putRes = await fetch(`${BASE_URL}/api/v1/admin/departures/${createdDepartureId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        availableSeats: 19,
        status: "SOLD_OUT",
        priceOverride: 4699,
      }),
    });
    assert.equal(putRes.status, 200);
    const dbAfterPut = await prisma.tripDeparture.findUnique({
      where: { id: createdDepartureId },
    });
    assert.equal(dbAfterPut?.availableSeats, 19);
    assert.equal(dbAfterPut?.status, "SOLD_OUT");
    assert.equal(dbAfterPut?.priceOverride, 4699);

    // 10. Verify foreign-key protection for non-existent trip UUID
    const fkMissingRes = await fetch(`${BASE_URL}/api/v1/admin/departures`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
      body: JSON.stringify({
        tripId: "99999999-9999-4999-8999-999999999999",
        startDate: "2026-12-25",
        endDate: "2026-12-26",
      }),
    });
    assert.equal(fkMissingRes.status, 404, "Non-existent Trip UUID must return 404");

    // 9. Test DELETE ONLY against the created test departure
    const delRes = await fetch(`${BASE_URL}/api/v1/admin/departures/${createdDepartureId}`, {
      method: "DELETE",
      headers: {
        Cookie: cookieHeader,
        "X-CSRF-Token": csrfToken,
      },
    });
    assert.equal(delRes.status, 200);
    const dbAfterDelete = await prisma.tripDeparture.findUnique({
      where: { id: createdDepartureId },
    });
    assert.equal(dbAfterDelete, null, "Deleted test departure must be gone from DB");
    createdDepartureId = null;

    const baselineCountAfter = await prisma.tripDeparture.count();
    assert.equal(
      baselineCountAfter,
      baselineCountBefore,
      "Pre-existing departures must remain completely intact"
    );

    console.log("ALL REAL POSTGRESQL INTEGRATION CHECKS PASSED (10/10)");
  } finally {
    if (createdDepartureId) {
      await prisma.tripDeparture
        .delete({ where: { id: createdDepartureId } })
        .catch(() => {});
    }
    srv.kill();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error("Real DB integration test failed:", err);
  process.exit(1);
});
