import { NextResponse } from "next/server";
import { signUpSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";
import { sendAdminSignupNotificationEmail } from "@/lib/email";
import { isProduction } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = signUpSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { name, email, phone, password } = validationResult.data;
    let userId: string;
    let accessToken: string | undefined;
    let refreshToken: string | undefined;

    if (isSupabaseConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();

      // 1. Create User in Supabase Auth
      const { data: authData, error: authError } = await supabaseAdmin.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
            phone: phone || "",
          },
        },
      });

      if (authError) {
        return NextResponse.json(
          { error: authError.message },
          { status: 400 }
        );
      }

      if (!authData.user?.id) {
        return NextResponse.json(
          { error: "Failed to resolve authenticated user ID from auth provider." },
          { status: 500 }
        );
      }

      userId = authData.user.id;
      accessToken = authData.session?.access_token;
      refreshToken = authData.session?.refresh_token;

      // 2. Sync Profile in Prisma database (graceful if DB not yet connected)
      try {
        await prisma.profile.upsert({
          where: { id: userId },
          update: {
            fullName: name,
            phone: phone || null,
          },
          create: {
            id: userId,
            fullName: name,
            phone: phone || null,
            role: "USER",
          },
        });
      } catch (prismaErr) {
        console.warn("[PRISMA NOTICE] Could not sync user profile to database:", prismaErr);
      }
    } else {
      const isTestEnv = process.env.PLAYWRIGHT_TEST === "true" || process.env.NODE_ENV === "test";
      if (isProduction() && !isTestEnv) {
        console.error("[SECURITY ERROR] Customer signup attempted but Supabase Auth is not configured in production.");
        return NextResponse.json(
          { error: "Registration service is temporarily unavailable. Please contact support." },
          { status: 503 }
        );
      }

      // Local / Development Fallback when NEXT_PUBLIC_SUPABASE_URL is not set
      console.warn(
        "[AUTH NOTICE] Supabase environment variables not configured. Running local fallback registration."
      );
      userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
      accessToken = `token_${Date.now()}_${Math.random().toString(36).substring(2, 12)}`;
    }

    // 3. SERVER-SIDE ADMIN NOTIFICATION: Send registration alert to sancharitrips2.0@gmail.com
    // Never transmits the password. Never blocks signup if email server is unreachable.
    try {
      await sendAdminSignupNotificationEmail(name, email, phone, new Date());
      console.log(`[ADMIN NOTIFICATION] Dispatched signup alert for ${email} to sancharitrips2.0@gmail.com`);
    } catch (emailErr) {
      console.error("[ADMIN NOTIFICATION ERROR] Failed to dispatch admin signup email:", emailErr);
    }

    return NextResponse.json(
      {
        message: "Account created successfully.",
        user: {
          id: userId,
          email,
          name,
          phone: phone || "",
          role: "USER",
        },
        session: {
          accessToken: accessToken || `token_${Date.now()}`,
          refreshToken: refreshToken || "",
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
