import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";
import { getSiteUrl } from "@/lib/env";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = forgotPasswordSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        {
          error: "Validation Error",
          details: validationResult.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { email } = validationResult.data;

    if (isSupabaseConfigured()) {
      const supabaseAdmin = getSupabaseAdmin();
      const siteUrl = getSiteUrl();

      const { error: resetError } = await supabaseAdmin.auth.resetPasswordForEmail(email, {
        redirectTo: `${siteUrl}/reset-password`,
      });

      if (resetError) {
        return NextResponse.json(
          { error: resetError.message },
          { status: 400 }
        );
      }
    } else {
      if (process.env.NODE_ENV === "production") {
        console.error("[SECURITY ERROR] Password reset requested but Supabase Auth is not configured in production.");
        return NextResponse.json(
          { error: "Password recovery service is temporarily unavailable. Please contact support." },
          { status: 503 }
        );
      }

      console.warn(
        `[AUTH NOTICE] Supabase not configured. Simulated password reset email dispatched to ${email}`
      );
    }

    return NextResponse.json(
      {
        message: "Password reset link sent successfully.",
        email,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
