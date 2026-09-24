import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, isSupabaseServerConfigured } from "@/lib/supabase-admin";
import { isProduction } from "@/lib/env";
import {
  createAdminToken,
  setAdminSessionCookie,
  setCsrfCookie,
  verifyDevPassword,
} from "@/lib/admin-auth";

const LOGIN_RATE_LIMIT_MAX = 5;
const LOGIN_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

const loginAttempts = new Map<string, number[]>();

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  const realIp = request.headers.get("x-real-ip");
  if (realIp) {
    return realIp;
  }
  return "unknown";
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const attempts = loginAttempts.get(ip) || [];
  const recentAttempts = attempts.filter((ts) => now - ts < LOGIN_RATE_LIMIT_WINDOW_MS);

  if (recentAttempts.length >= LOGIN_RATE_LIMIT_MAX) {
    const oldestRecent = recentAttempts[0];
    const retryAfterSec = Math.ceil((oldestRecent + LOGIN_RATE_LIMIT_WINDOW_MS - now) / 1000);
    return { allowed: false, retryAfterSec };
  }

  recentAttempts.push(now);
  loginAttempts.set(ip, recentAttempts);

  if (loginAttempts.size > 1000) {
    for (const [key, val] of loginAttempts.entries()) {
      const filtered = val.filter((ts) => now - ts < LOGIN_RATE_LIMIT_WINDOW_MS);
      if (filtered.length === 0) {
        loginAttempts.delete(key);
      } else {
        loginAttempts.set(key, filtered);
      }
    }
  }

  return { allowed: true };
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rateLimit = checkRateLimit(ip);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.retryAfterSec || 900),
        },
      }
    );
  }
  try {
    const body = await request.json();
    const validationResult = loginSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email, password } = validationResult.data;
    const normalizedEmail = email.trim().toLowerCase();

    // 1. SUPABASE AUTHENTICATION (Production)
    if (isSupabaseServerConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();

      const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (authError || !authData.user) {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }

      // Authoritative database check: NEVER trust client claims
      const profile = await prisma.profile.findUnique({
        where: { id: authData.user.id },
      });

      if (!profile) {
        return NextResponse.json(
          { error: "Account profile not found in database." },
          { status: 404 }
        );
      }

      if (profile.role !== "ADMIN") {
        return NextResponse.json(
          { error: "Access denied. Administrator privileges required." },
          { status: 403 }
        );
      }

      const adminToken = createAdminToken(profile.id, normalizedEmail);

      const response = NextResponse.json(
        {
          message: "Admin authentication successful.",
          admin: {
            id: profile.id,
            email: normalizedEmail,
            name: profile.fullName,
            role: profile.role,
            avatarUrl: profile.avatarUrl,
          },
          token: adminToken,
        },
        { status: 200 }
      );

      setAdminSessionCookie(response, adminToken);
      setCsrfCookie(response);
      return response;
    }

// 2. LOCAL DEVELOPMENT FALLBACK (When Supabase is not configured)
    // ONLY allowed in non-production environments
    const isTestEnv = process.env.PLAYWRIGHT_TEST === "true" || process.env.NODE_ENV === "test";
    if (isProduction() && !isTestEnv) {
      return NextResponse.json(
        { error: "Authentication service unavailable. Supabase Auth is required in production." },
        { status: 503 }
      );
    }

    console.warn(
      "[ADMIN AUTH NOTICE] Operating in local development fallback mode without Supabase Auth."
    );

interface AdminPreferences {
  email?: string;
  passwordHash?: string;
  salt?: string;
  [key: string]: unknown;
}

    let matchingProfile: { id: string; fullName: string; role: string; avatarUrl: string | null } | null = null;

    try {
      const allProfiles = await prisma.profile.findMany();
      const found = allProfiles.find((p) => {
        const prefs = (p.preferences as AdminPreferences | null) || {};
        return prefs.email && prefs.email.toLowerCase() === normalizedEmail;
      });

      if (found) {
        if (found.role !== "ADMIN") {
          return NextResponse.json(
            { error: "Access denied. Administrator privileges required." },
            { status: 403 }
          );
        }

        const prefs = (found.preferences as AdminPreferences | null) || {};
        if (prefs.passwordHash && prefs.salt) {
          const isValid = verifyDevPassword(password, prefs.passwordHash, prefs.salt);
          if (!isValid) {
            return NextResponse.json(
              { error: "Invalid email or password." },
              { status: 401 }
            );
          }
        } else if (password.length < 6) {
          return NextResponse.json(
            { error: "Invalid credentials provided." },
            { status: 401 }
          );
        }

        matchingProfile = {
          id: found.id,
          fullName: found.fullName,
          role: found.role,
          avatarUrl: found.avatarUrl,
        };
      }
    } catch (dbErr) {
      console.warn("[ADMIN AUTH DB FALLBACK] Database offline, checking dev credentials for local preview:", dbErr);
    }

    // Local development/preview fallback when database is offline
    const devAdminEmail = process.env.ADMIN_DEV_EMAIL?.trim().toLowerCase();
    const devAdminPassword = process.env.ADMIN_DEV_PASSWORD;

    if (!matchingProfile && devAdminEmail && devAdminPassword && normalizedEmail === devAdminEmail) {
      if (password === devAdminPassword) {
        matchingProfile = {
          id: "admin-local-preview",
          fullName: "Lead Administrator",
          role: "ADMIN",
          avatarUrl: null,
        };
      } else {
        return NextResponse.json(
          { error: "Invalid email or password." },
          { status: 401 }
        );
      }
    }

    if (!matchingProfile) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    if (matchingProfile.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Access denied. Administrator privileges required." },
        { status: 403 }
      );
    }

    const adminToken = createAdminToken(matchingProfile.id, normalizedEmail);

    const response = NextResponse.json(
      {
        message: "Admin authentication successful.",
        admin: {
          id: matchingProfile.id,
          email: normalizedEmail,
          name: matchingProfile.fullName,
          role: matchingProfile.role,
          avatarUrl: matchingProfile.avatarUrl,
        },
        token: adminToken,
      },
      { status: 200 }
    );

    setAdminSessionCookie(response, adminToken);
    setCsrfCookie(response);
    return response;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    console.error("[ADMIN LOGIN ERROR]:", err);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
