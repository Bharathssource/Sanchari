import crypto from "crypto";
import { PrismaClient } from "@prisma/client";
import { getSupabaseAdmin, isSupabaseServerConfigured } from "../lib/supabase-admin";
import { hashDevPassword } from "../lib/admin-auth";

const prisma = new PrismaClient();

interface AdminPreferences {
  email?: string;
  passwordHash?: string;
  salt?: string;
  [key: string]: unknown;
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    console.log(`
============================================================
SANCHARI — SECURE ADMIN ROLE ASSIGNMENT CLI
============================================================

Usage:
  npx tsx --env-file=.env scripts/assign-admin.ts <email> [options]
  npx tsx --env-file=.env scripts/assign-admin.ts --list
  npx tsx --env-file=.env scripts/assign-admin.ts --revoke <email>

Commands:
  <email>            Assign ADMIN role to the user with this email
  --list             List all current administrators in the database
  --revoke <email>   Demote an administrator to regular USER role

Options:
  --password <pwd>   Set or update password for this user (min 8 chars)
  --name <name>      Set the admin's full name (default: derived from email)

Security Notes:
  - This CLI must only be executed by authorized system operators.
  - No default passwords or backdoors are ever created.
============================================================
`);
    return;
  }

  // 1. List Admins
  if (args.includes("--list")) {
    const admins = await prisma.profile.findMany({
      where: { role: "ADMIN" },
      select: { id: true, fullName: true, phone: true, role: true, createdAt: true, preferences: true },
    });

    console.log(`\n📋 Current SANCHARI Administrators (${admins.length}):`);
    if (admins.length === 0) {
      console.log("   (No administrators currently registered)");
    } else {
      for (const admin of admins) {
        const prefs = (admin.preferences as AdminPreferences | null) || {};
        const email = prefs.email || "N/A (Managed in Supabase Auth)";
        console.log(`   • ${admin.fullName} [${admin.id}] - Email: ${email} - Created: ${admin.createdAt.toISOString()}`);
      }
    }
    console.log("");
    return;
  }

  // 2. Revoke Admin
  if (args.includes("--revoke")) {
    const emailIndex = args.indexOf("--revoke") + 1;
    const email = args[emailIndex]?.trim().toLowerCase();
    if (!email) {
      console.error("❌ Error: Target email required for --revoke.");
      process.exit(1);
    }

    let revokedCount = 0;
    const allProfiles = await prisma.profile.findMany({ where: { role: "ADMIN" } });
    for (const p of allProfiles) {
      const prefs = (p.preferences as AdminPreferences | null) || {};
      if (prefs.email?.toLowerCase() === email) {
        await prisma.profile.update({
          where: { id: p.id },
          data: { role: "USER" },
        });
        revokedCount++;
      }
    }

    if (isSupabaseServerConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();
      const { data } = await supabaseAdmin.auth.admin.listUsers();
      const supaUser = data?.users.find((u) => u.email?.toLowerCase() === email);
      if (supaUser) {
        await prisma.profile.updateMany({
          where: { id: supaUser.id },
          data: { role: "USER" },
        });
        revokedCount++;
      }
    }

    if (revokedCount > 0) {
      console.log(`✅ Revoked ADMIN role from: ${email}. User is now USER.`);
    } else {
      console.warn(`⚠️ No administrator found with email: ${email}`);
    }
    return;
  }

  // 3. Assign Admin
  const email = args[0].trim().toLowerCase();
  if (!email.includes("@") || !email.includes(".")) {
    console.error("❌ Error: Please provide a valid email address.");
    process.exit(1);
  }

  let customPassword: string | null = null;
  const pwdIdx = args.indexOf("--password");
  if (pwdIdx !== -1 && args[pwdIdx + 1]) {
    customPassword = args[pwdIdx + 1];
    if (customPassword.length < 8) {
      console.error("❌ Error: Admin password must be at least 8 characters.");
      process.exit(1);
    }
  }

  let customName: string | null = null;
  const nameIdx = args.indexOf("--name");
  if (nameIdx !== -1 && args[nameIdx + 1]) {
    customName = args[nameIdx + 1];
  }

  const defaultName =
    customName ||
    email
      .split("@")[0]
      .replace(/[^a-zA-Z]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) + " (Admin)";

  // Production Supabase Auth Mode
  if (isSupabaseServerConfigured()) {
    console.log("🔗 Connecting to Supabase Auth...");
    const supabaseAdmin = getSupabaseAdmin();
    const { data: usersData, error: listError } = await supabaseAdmin.auth.admin.listUsers();

    if (listError) {
      console.error("❌ Failed to query Supabase Auth:", listError.message);
      process.exit(1);
    }

    let supaUser = usersData.users.find((u) => u.email?.toLowerCase() === email);

    if (!supaUser) {
      if (!customPassword) {
        console.log(`ℹ️ User ${email} does not exist in Supabase Auth.`);
        console.log(`   To create a new admin account directly, provide a password:`);
        console.log(`   npx tsx --env-file=.env scripts/assign-admin.ts ${email} --password "<strong-password>"`);
        process.exit(1);
      }

      console.log(`Creating user in Supabase Auth with provided password...`);
      const { data: createData, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password: customPassword,
        email_confirm: true,
        user_metadata: { full_name: defaultName },
      });

      if (createError || !createData.user) {
        console.error("❌ Failed to create user in Supabase Auth:", createError?.message);
        process.exit(1);
      }

      supaUser = createData.user;
    } else if (customPassword) {
      console.log("Updating password for existing Supabase user...");
      await supabaseAdmin.auth.admin.updateUserById(supaUser.id, {
        password: customPassword,
      });
    }

    // Upsert Profile in Prisma DB with ADMIN role
    const profile = await prisma.profile.upsert({
      where: { id: supaUser.id },
      update: {
        role: "ADMIN",
        fullName: defaultName,
        preferences: { email },
      },
      create: {
        id: supaUser.id,
        fullName: defaultName,
        role: "ADMIN",
        preferences: { email },
      },
    });

    console.log(`\n============================================================`);
    console.log(`✅ SUCCESS: Admin role granted to: ${email}`);
    console.log(`   ID:        ${profile.id}`);
    console.log(`   Name:      ${profile.fullName}`);
    console.log(`   Role:      ${profile.role}`);
    console.log(`============================================================\n`);
    return;
  }

  // Local Development Fallback Mode (No live Supabase credentials configured)
  console.log("⚠️ Supabase credentials not configured in environment. Using local database store...");
  
  let profile = (await prisma.profile.findMany()).find((p) => {
    const prefs = (p.preferences as AdminPreferences | null) || {};
    return prefs.email?.toLowerCase() === email;
  });

  const pwData = customPassword ? hashDevPassword(customPassword) : null;

  if (profile) {
    const existingPrefs = (profile.preferences as AdminPreferences | null) || {};
    const updatedPrefs = {
      ...existingPrefs,
      email,
      ...(pwData ? { passwordHash: pwData.hash, salt: pwData.salt } : {}),
    };

    profile = await prisma.profile.update({
      where: { id: profile.id },
      data: {
        role: "ADMIN",
        fullName: defaultName,
        preferences: updatedPrefs,
      },
    });
  } else {
    const newId = crypto.randomUUID();
    profile = await prisma.profile.create({
      data: {
        id: newId,
        fullName: defaultName,
        role: "ADMIN",
        preferences: {
          email,
          ...(pwData ? { passwordHash: pwData.hash, salt: pwData.salt } : {}),
        },
      },
    });
  }

  console.log(`\n============================================================`);
  console.log(`✅ SUCCESS: Local Admin created/assigned to: ${email}`);
  console.log(`   ID:        ${profile.id}`);
  console.log(`   Name:      ${profile.fullName}`);
  console.log(`   Role:      ${profile.role}`);
  if (customPassword) {
    console.log(`   Password:  Configured securely`);
  }
  console.log(`============================================================\n`);
}

main()
  .catch((err) => {
    console.error("❌ Fatal Error:", err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
