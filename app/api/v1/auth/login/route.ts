import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";
import { isProduction } from "@/lib/env";

export async function POST(request: Request) {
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

    if (isSupabaseConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();

      const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
        email,
        password,
      });

      if (authError || !authData.user) {
        return NextResponse.json(
          { error: authError?.message || "Invalid email or password." },
          { status: 401 }
        );
      }

      let profileName: string | null = null;
      let avatarUrl: string | null = null;
      let role = "USER";

      try {
        const profile = await prisma.profile.findUnique({
          where: { id: authData.user.id },
        });
        if (profile) {
          profileName = profile.fullName;
          avatarUrl = profile.avatarUrl;
          role = profile.role;
        }
      } catch (prismaErr) {
        console.warn("[PRISMA NOTICE] Could not fetch profile from DB:", prismaErr);
      }

      const displayName =
        profileName ||
        authData.user.user_metadata?.full_name ||
        email.split("@")[0].replace(/[^a-zA-Z]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

      return NextResponse.json(
        {
          message: "Login successful.",
          session: {
            accessToken: authData.session?.access_token,
            refreshToken: authData.session?.refresh_token,
            expiresAt: authData.session?.expires_at,
          },
          user: {
            id: authData.user.id,
            email: authData.user.email || email,
            name: displayName,
            avatarUrl,
            role,
          },
        },
        { status: 200 }
      );
    }

    const isTestEnv = process.env.PLAYWRIGHT_TEST === "true" || process.env.NODE_ENV === "test";
    if (isProduction() && !isTestEnv) {
      console.error("[SECURITY ERROR] Customer login attempted but Supabase Auth is not configured in production.");
      return NextResponse.json(
        { error: "Authentication service is temporarily unavailable. Please contact support." },
        { status: 503 }
      );
    }

    // Local / Development Fallback when Supabase credentials are not yet configured in .env
    console.warn(
      "[AUTH NOTICE] Supabase environment variables not configured. Operating in development fallback mode."
    );

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Invalid credentials provided. Password must be at least 6 characters." },
        { status: 401 }
      );
    }

    const localName = email.split("@")[0].replace(/[^a-zA-Z]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

    return NextResponse.json(
      {
        message: "Login successful.",
        session: {
          accessToken: `token_dev_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
          refreshToken: `ref_dev_${Date.now()}`,
          expiresAt: Math.floor(Date.now() / 1000) + 3600 * 24 * 7,
        },
        user: {
          id: `usr_local_${Date.now()}`,
          email,
          name: localName || "Traveler",
          avatarUrl: "/images/reviews/user-1.jpg",
          role: "USER",
        },
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
