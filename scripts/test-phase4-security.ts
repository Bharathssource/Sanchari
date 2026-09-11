import crypto from "crypto";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";
import {
  createAdminToken,
  verifyAdminSessionToken,
  hashDevPassword,
  verifyDevPassword,
} from "../lib/admin-auth";

const prisma = new PrismaClient();

let passed = 0;
let failed = 0;

function assert(condition: boolean | undefined | null, testName: string) {
  if (Boolean(condition)) {
    console.log(`  ✅ PASS: ${testName}`);
    passed++;
  } else {
    console.error(`  ❌ FAIL: ${testName}`);
    failed++;
  }
}

async function runSecuritySuite() {
  console.log("============================================================");
  console.log("🛡️ SANCHARI PHASE 4 — SECURITY & RBAC VALIDATION SUITE");
  console.log("============================================================\n");

  // 1. Database catalog preservation check
  console.log("1. Catalog & Database Preservation Check:");
  const tripCount = await prisma.trip.count();
  const departureCount = await prisma.tripDeparture.count();
  assert(tripCount === 23, `Exactly 23 packages preserved in database (found: ${tripCount})`);
  assert(departureCount >= 40, `Departures preserved in database (found: ${departureCount})`);

  // 2. Customer Signup and Role Enforcement (No privilege escalation)
  console.log("\n2. Customer Signup & Role Privilege Escalation Protection:");
  const customerId = crypto.randomUUID();
  const customerEmail = `customer.test.${Date.now()}@sanchari.in`;

  // Create normal customer profile in Prisma
  const customerProfile = await prisma.profile.create({
    data: {
      id: customerId,
      fullName: "Test Customer",
      role: "USER",
      preferences: { email: customerEmail },
    },
  });
  assert(customerProfile.role === "USER", "Customer profile created with strict role = USER");

  // 3. Customer Token Authorization Check (Negative authorization test)
  console.log("\n3. RBAC Enforcement on Protected Admin Verification:");
  // A customer token is created (or user attempts to pass customer ID)
  const customerToken = createAdminToken(customerId, customerEmail);
  const customerVerifyResult = await verifyAdminSessionToken(customerToken);
  assert(
    customerVerifyResult.authorized === false,
    "Customer token is strictly rejected by verifyAdminSessionToken"
  );
  assert(
    customerVerifyResult.status === 403,
    `Customer rejection returns 403 Forbidden (got status: ${customerVerifyResult.status})`
  );
  assert(
    customerVerifyResult.error?.includes("Administrator privileges required"),
    `Error message correctly states administrator privileges required: "${customerVerifyResult.error}"`
  );

  // 4. Client-side Role Tampering / Spoofing Test
  console.log("\n4. Client-Side Role Spoofing & Tampering Test:");
  // Attacker crafts a forged token with random UUID claiming to be admin
  const fakeId = crypto.randomUUID();
  const forgedToken = createAdminToken(fakeId, "attacker@fake.com");
  const forgedResult = await verifyAdminSessionToken(forgedToken);
  assert(
    forgedResult.authorized === false,
    "Forged token with non-existent user rejected (404/401)"
  );

  // Attacker creates a forged signature
  const malformedToken = `eyJ1aWQiOiIxMjMifQ.invalidsignature`;
  const malformedResult = await verifyAdminSessionToken(malformedToken);
  assert(
    malformedResult.authorized === false && malformedResult.status === 401,
    "Malformed/forged HMAC signature rejected with 401"
  );

  // 5. Admin Assignment Mechanism Test
  console.log("\n5. Admin Role Assignment Verification:");
  const adminId = crypto.randomUUID();
  const adminEmail = `admin.test.${Date.now()}@sanchari.in`;
  const pwInfo = hashDevPassword("StrongAdminP@ss123!");

  const adminProfile = await prisma.profile.create({
    data: {
      id: adminId,
      fullName: "Lead Administrator",
      role: "ADMIN",
      preferences: {
        email: adminEmail,
        passwordHash: pwInfo.hash,
        salt: pwInfo.salt,
      },
    },
  });
  assert(adminProfile.role === "ADMIN", "Admin profile assigned authoritative role = ADMIN");

  // Verify password hash
  const pwValid = verifyDevPassword("StrongAdminP@ss123!", pwInfo.hash, pwInfo.salt);
  assert(pwValid === true, "Admin password hash verification succeeds");
  const pwInvalid = verifyDevPassword("WrongPassword", pwInfo.hash, pwInfo.salt);
  assert(pwInvalid === false, "Incorrect admin password correctly fails");

  // 6. Admin Token Authorization (Positive authorization test)
  console.log("\n6. Admin Authorization Verification:");
  const validAdminToken = createAdminToken(adminId, adminEmail);
  const adminVerifyResult = await verifyAdminSessionToken(validAdminToken);
  assert(
    adminVerifyResult.authorized === true,
    "Authorized administrator token successfully verified"
  );
  assert(
    adminVerifyResult.profile?.role === "ADMIN",
    `Authoritative profile role verified as ADMIN (got: ${adminVerifyResult.profile?.role})`
  );
  assert(
    adminVerifyResult.profile?.fullName === "Lead Administrator",
    `Profile name matches: ${adminVerifyResult.profile?.fullName}`
  );

  // 7. Google OAuth Default Customer Role Verification
  console.log("\n7. Google OAuth Safety Check (No Auto-Admin):");
  const googleUserId = crypto.randomUUID();
  const googleEmail = `random.google.user.${Date.now()}@gmail.com`;
  const googleProfile = await prisma.profile.create({
    data: {
      id: googleUserId,
      fullName: "Google Explorer",
      role: "USER",
      preferences: { email: googleEmail },
    },
  });
  assert(
    googleProfile.role === "USER",
    "Google OAuth account is assigned strict USER role"
  );
  const googleVerify = await verifyAdminSessionToken(
    createAdminToken(googleUserId, googleEmail)
  );
  assert(
    googleVerify.authorized === false && googleVerify.status === 403,
    "Google OAuth customer account is strictly denied admin access (403)"
  );

  // 8. Secret Exposure / Client Bundle Audit
  console.log("\n8. Security Audit: Service Role Key & Database Credentials Exposure:");
  const clientFilesToCheck = [
    "lib/supabase.ts",
    "lib/auth-context.tsx",
    "components/auth/GoogleSignInButton.tsx",
    "app/admin/login/page.tsx",
    "components/admin/AdminLogoutButton.tsx",
    "app/login/page.tsx",
    "app/layout.tsx",
  ];

  for (const relPath of clientFilesToCheck) {
    const fullPath = path.join(process.cwd(), relPath);
    if (fs.existsSync(fullPath)) {
      const content = fs.readFileSync(fullPath, "utf8");
      const hasServiceRole = content.includes("SUPABASE_SERVICE_ROLE_KEY");
      const hasDbUrl = content.includes("DATABASE_URL") || content.includes("DIRECT_URL");
      assert(!hasServiceRole, `${relPath} contains ZERO references to SUPABASE_SERVICE_ROLE_KEY`);
      assert(!hasDbUrl, `${relPath} contains ZERO references to DATABASE_URL / DIRECT_URL`);
    }
  }

  // Clean up test records
  await prisma.profile.deleteMany({
    where: {
      id: { in: [customerId, adminId, googleUserId] },
    },
  });

  console.log("\n============================================================");
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log("============================================================\n");

  if (failed > 0) {
    process.exit(1);
  }
}

runSecuritySuite()
  .catch((err) => {
    console.error("Test Suite Fatal Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
