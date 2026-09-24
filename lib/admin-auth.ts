import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, isSupabaseServerConfigured } from "@/lib/supabase-admin";
import { getAdminSessionSecret, isProduction } from "@/lib/env";

export const ADMIN_COOKIE_NAME = "sanchari_admin_session";
export const CSRF_COOKIE_NAME = "sanchari_csrf_token";

// Secret for signing admin session tokens
function getSigningSecret(): string {
  return getAdminSessionSecret();
}

// Secret for signing CSRF tokens (derived from admin session secret)
function getCsrfSecret(): string {
  return getAdminSessionSecret() + "-csrf";
}

/**
 * Creates an HMAC-SHA256 signed CSRF token.
 */
export function createCsrfToken(): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + 60 * 60 * 24 * 7; // 7 days
  const payload = JSON.stringify({ iat: issuedAt, exp: expiresAt });
  const payloadBase64 = Buffer.from(payload).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getCsrfSecret())
    .update(payloadBase64)
    .digest("base64url");
  return `${payloadBase64}.${signature}`;
}

/**
 * Verifies a CSRF token.
 */
export function verifyCsrfToken(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return false;

    const [payloadBase64, providedSig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getCsrfSecret())
      .update(payloadBase64)
      .digest("base64url");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(providedSig),
        Buffer.from(expectedSig)
      )
    ) {
      return false;
    }

    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return false; // Expired
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Extracts CSRF token from request (header or cookie).
 */
export function extractCsrfToken(request: Request): string | null {
  // Check X-CSRF-Token header first
  const headerToken = request.headers.get("x-csrf-token");
  if (headerToken) return headerToken;

  // Fallback to cookie
  const cookieHeader = request.headers.get("cookie");
  if (cookieHeader) {
    const match = cookieHeader
      .split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith(`${CSRF_COOKIE_NAME}=`));
    if (match) {
      return decodeURIComponent(match.substring(CSRF_COOKIE_NAME.length + 1));
    }
  }
  return null;
}

/**
 * Validates CSRF token for mutating requests.
 * Returns null if valid, or a NextResponse with error if invalid.
 */
export function validateCsrf(request: Request): NextResponse | null {
  const method = request.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return null; // Safe methods don't need CSRF
  }

  const token = extractCsrfToken(request);
  if (!token || !verifyCsrfToken(token)) {
    return NextResponse.json(
      { error: "Invalid or missing CSRF token." },
      { status: 403 }
    );
  }
  return null;
}

/**
 * Attaches the CSRF token cookie to a NextResponse.
 */
export function setCsrfCookie(response: NextResponse, token?: string) {
  const csrfToken = token || createCsrfToken();
  response.cookies.set({
    name: CSRF_COOKIE_NAME,
    value: csrfToken,
    httpOnly: false, // Must be readable by JavaScript
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Clears the CSRF token cookie from a NextResponse.
 */
export function clearCsrfCookie(response: NextResponse) {
  response.cookies.set({
    name: CSRF_COOKIE_NAME,
    value: "",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Creates an HMAC-SHA256 signed admin session token.
 */
export function createAdminToken(userId: string, email: string): string {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = issuedAt + 60 * 60 * 24 * 7; // 7 days
  const payload = JSON.stringify({ uid: userId, eml: email, iat: issuedAt, exp: expiresAt });
  const payloadBase64 = Buffer.from(payload).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadBase64)
    .digest("base64url");
  return `${payloadBase64}.${signature}`;
}

/**
 * Decodes and verifies the signature and expiration of an admin session token.
 */
export function parseAdminToken(token: string): { userId: string; email: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;

    const [payloadBase64, providedSig] = parts;
    const expectedSig = crypto
      .createHmac("sha256", getSigningSecret())
      .update(payloadBase64)
      .digest("base64url");

    if (
      !crypto.timingSafeEqual(
        Buffer.from(providedSig),
        Buffer.from(expectedSig)
      )
    ) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadBase64, "base64url").toString("utf8"));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < now) {
      return null; // Expired
    }

    return { userId: payload.uid, email: payload.eml };
  } catch {
    return null;
  }
}

export interface AdminAuthProfile {
  id: string;
  fullName: string;
  phone: string | null;
  avatarUrl: string | null;
  role: string;
}

export interface AdminAuthResult {
  authorized: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  profile?: AdminAuthProfile;
  error?: string;
  status?: number;
}

/**
 * Core server-side verification:
 * Validates credentials / token AND authoritatively verifies ADMIN role in the database.
 * Client-side tampering cannot bypass this check.
 */
export async function verifyAdminSessionToken(token: string): Promise<AdminAuthResult> {
  if (!token) {
    return {
      authorized: false,
      error: "Authentication required. Please log in to access the admin portal.",
      status: 401,
    };
  }

  let resolvedUserId: string | null = null;
  let resolvedEmail: string | null = null;

  // 1. Try resolving via HMAC-signed token
  const parsed = parseAdminToken(token);
  if (parsed) {
    resolvedUserId = parsed.userId;
    resolvedEmail = parsed.email;
  } else if (isSupabaseServerConfigured()) {
    // 2. Try resolving via Supabase Auth session token
    try {
      const supabaseAdmin = getSupabaseAdmin();
      const { data: supaUser, error: supaErr } = await supabaseAdmin.auth.getUser(token);
      if (!supaErr && supaUser?.user) {
        resolvedUserId = supaUser.user.id;
        resolvedEmail = supaUser.user.email || null;
      }
    } catch {
      // Supabase verification failed
    }
  }

  if (!resolvedUserId) {
    return {
      authorized: false,
      error: "Invalid or expired session token.",
      status: 401,
    };
  }

  // 3. AUTHORITATIVE SERVER-SIDE RBAC:
  // Query Prisma database directly for profile.role.
  // NEVER trust user-submitted role or claims.
  try {
    const profile = await prisma.profile.findUnique({
      where: { id: resolvedUserId },
    });

    if (!profile) {
      return {
        authorized: false,
        error: "User record not found in system.",
        status: 404,
      };
    }

    if (profile.role !== "ADMIN") {
      return {
        authorized: false,
        error: "Access denied. Administrator privileges required.",
        status: 403,
      };
    }

    const fallbackEmail = process.env.ADMIN_DEV_EMAIL?.trim().toLowerCase() || "admin@example.com";
    return {
      authorized: true,
      user: {
        id: profile.id,
        email: resolvedEmail || fallbackEmail,
        name: profile.fullName,
      },
      profile: {
        id: profile.id,
        fullName: profile.fullName,
        phone: profile.phone,
        avatarUrl: profile.avatarUrl,
        role: profile.role,
      },
      status: 200,
    };
  } catch (dbErr) {
    if (isProduction()) {
      return {
        authorized: false,
        error: "Database error verifying administrator authorization.",
        status: 500,
      };
    }

    console.warn("[ADMIN AUTH DB NOTICE] Database offline, checking verified HMAC token for local preview:", dbErr);
    // When DB is offline during local preview/development, allow cryptographically verified HMAC tokens for authorized preview admin
    const devAdminEmail = process.env.ADMIN_DEV_EMAIL?.trim().toLowerCase();
    if ((devAdminEmail && resolvedEmail === devAdminEmail) || resolvedUserId === "admin-local-preview") {
      return {
        authorized: true,
        user: {
          id: resolvedUserId,
          email: resolvedEmail || devAdminEmail || "admin@example.com",
          name: "Administrator (Preview)",
        },
        profile: {
          id: resolvedUserId,
          fullName: "Lead Administrator",
          phone: null,
          avatarUrl: null,
          role: "ADMIN",
        },
        status: 200,
      };
    }
    return {
      authorized: false,
      error: "Database error verifying administrator authorization.",
      status: 500,
    };
  }
}

/**
 * Reusable server-side route & API protection helper.
 * Call this in any admin API route handler.
 * For mutating requests (POST, PUT, PATCH, DELETE), also validates CSRF token.
 */
export async function requireAdmin(request?: Request): Promise<
  | { authorized: true; user: { id: string; email: string; name: string }; profile: AdminAuthProfile }
  | { authorized: false; response: NextResponse }
> {
  // Validate CSRF token for mutating requests
  if (request) {
    const csrfError = validateCsrf(request);
    if (csrfError) return { authorized: false, response: csrfError };
  }

  let token: string | null = null;

  // Extract from Authorization header if present
  if (request) {
    const authHeader = request.headers.get("authorization");
    if (authHeader && authHeader.startsWith("Bearer ")) {
      token = authHeader.split(" ")[1];
    }
  }

  // If not in header, extract from Cookie
  if (!token && request) {
    const cookieHeader = request.headers.get("cookie");
    if (cookieHeader) {
      const match = cookieHeader
        .split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${ADMIN_COOKIE_NAME}=`));
      if (match) {
        token = decodeURIComponent(match.substring(ADMIN_COOKIE_NAME.length + 1));
      }
    }
  }

  // Fallback to Next.js cookies()
  if (!token) {
    try {
      const cookieStore = await cookies();
      token = cookieStore.get(ADMIN_COOKIE_NAME)?.value || null;
    } catch {
      // In standalone contexts where cookies() is unavailable
    }
  }

  if (!token) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: "Authentication required. Please log in as an administrator." },
        { status: 401 }
      ),
    };
  }

  const result = await verifyAdminSessionToken(token);

  if (!result.authorized || !result.user || !result.profile) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: result.error || "Access denied." },
        { status: result.status || 403 }
      ),
    };
  }

  return {
    authorized: true,
    user: result.user,
    profile: result.profile,
  };
}

/**
 * Helper for React Server Components (e.g. app/admin/page.tsx)
 * to retrieve the authenticated admin session.
 */
export async function getAdminSession(): Promise<AdminAuthResult | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    if (!token) return null;

    const result = await verifyAdminSessionToken(token);
    return result.authorized ? result : null;
  } catch {
    return null;
  }
}

/**
 * Attaches the admin session cookie to a NextResponse.
 */
export function setAdminSessionCookie(response: NextResponse, token: string) {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Clears the admin session cookie from a NextResponse.
 */
export function clearAdminSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: "",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Development password hashing using standard PBKDF2/scrypt.
 * Used exclusively for local development testing when Supabase Auth is unconfigured.
 */
export function hashDevPassword(password: string): { hash: string; salt: string } {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return { hash, salt };
}

export function verifyDevPassword(password: string, hash: string, salt: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    return crypto.timingSafeEqual(Buffer.from(derived), Buffer.from(hash));
  } catch {
    return false;
  }
}
