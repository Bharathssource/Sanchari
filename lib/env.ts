/**
 * 🌿 SANCHARI — Safe Environment Configuration & Production Validator
 *
 * Enforces strict environment variable validation, guards server-side secrets
 * from browser leakage, and eliminates dangerous silent fallbacks in production.
 */

export interface EnvValidationResult {
  valid: boolean;
  missing: string[];
  warnings: string[];
  isProduction: boolean;
}

/**
 * Checks if the current execution environment is production.
 */
export function isProduction(): boolean {
  // Treat Playwright test environment as non-production to allow dev fallback in tests
  const isPlaywrightTest = process.env.PLAYWRIGHT_TEST === "true";
  const isTestEnv = process.env.NODE_ENV === "test";

  // Debug logging for test environment detection
  if (process.env.PLAYWRIGHT_TEST || process.env.NODE_ENV === "test") {
    console.log("[isProduction] PLAYWRIGHT_TEST:", process.env.PLAYWRIGHT_TEST, "NODE_ENV:", process.env.NODE_ENV);
  }

  if (process.env.PLAYWRIGHT_TEST === "true" || process.env.NODE_ENV === "test") {
    return false;
  }
  return process.env.NODE_ENV === "production";
}

/**
 * Validates the runtime environment against production requirements.
 * This runs on the server and returns a structured audit report.
 */
export function validateProductionEnv(): EnvValidationResult {
  const isProd = isProduction();
  const missing: string[] = [];
  const warnings: string[] = [];

  // Critical Database Requirements
  if (!process.env.DATABASE_URL) {
    missing.push("DATABASE_URL");
  }

  if (isProd && !process.env.DIRECT_URL) {
    missing.push("DIRECT_URL (Required for Prisma migrations & pooler bypass)");
  }

  // Supabase Configuration
  const supaUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supaAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const supaService = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (isProd) {
    if (!supaUrl || supaUrl.includes("placeholder")) {
      missing.push("NEXT_PUBLIC_SUPABASE_URL");
    }
    if (!supaAnon || supaAnon.includes("placeholder")) {
      missing.push("NEXT_PUBLIC_SUPABASE_ANON_KEY");
    }
    if (!supaService || supaService.includes("placeholder")) {
      missing.push("SUPABASE_SERVICE_ROLE_KEY");
    }
  } else {
    if (!supaUrl || supaUrl.includes("placeholder")) {
      warnings.push("NEXT_PUBLIC_SUPABASE_URL using local mock placeholder.");
    }
  }

  // Admin Session Security
  if (isProd && !process.env.ADMIN_SESSION_SECRET) {
    missing.push("ADMIN_SESSION_SECRET (Critical: signing secret required for admin cookies)");
  }

  // Canonical Site URL
  if (isProd && !process.env.NEXT_PUBLIC_SITE_URL) {
    warnings.push("NEXT_PUBLIC_SITE_URL not explicitly set. Defaulting to canonical domain.");
  }

  // Email Configuration (Resend)
  if (!process.env.RESEND_API_KEY) {
    warnings.push("RESEND_API_KEY not configured. Transactional emails will be logged locally to database.");
  }

  return {
    valid: missing.length === 0,
    missing,
    warnings,
    isProduction: isProd,
  };
}

/**
 * Returns the cryptographic signing secret for Admin HMAC session cookies.
 * Throws immediately in production if ADMIN_SESSION_SECRET is missing.
 */
export function getAdminSessionSecret(): string {
  if (typeof window !== "undefined") {
    throw new Error("[SECURITY ALERT] getAdminSessionSecret cannot be accessed from client code.");
  }

  const secret = process.env.ADMIN_SESSION_SECRET;
  if (secret && secret.trim().length > 0) {
    return secret;
  }

  if (isProduction()) {
    throw new Error(
      "[CRITICAL CONFIGURATION ERROR] ADMIN_SESSION_SECRET is missing in production. " +
      "Silent fallback is disabled for security. Configure ADMIN_SESSION_SECRET in host environment."
    );
  }

  // Safe development fallback only
  return (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.DATABASE_URL ||
    "sanchari-dev-local-session-salt-2026"
  );
}

/**
 * Returns the public website URL for canonical redirects and email links.
 */
export function getSiteUrl(): string {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    (isProduction() ? "https://sanchari.in" : "http://localhost:3000")
  );
}
