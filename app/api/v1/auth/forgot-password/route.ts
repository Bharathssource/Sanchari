import { NextResponse } from "next/server";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase-admin";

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
      const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://sanchari.in";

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
