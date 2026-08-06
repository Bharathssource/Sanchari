import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { prisma } from "@/lib/prisma";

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
    const supabaseAdmin = getSupabaseAdmin();

    const { data: authData, error: authError } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || "Invalid credentials provided." },
        { status: 401 }
      );
    }

    const profile = await prisma.profile.findUnique({
      where: { id: authData.user.id },
    });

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
          email: authData.user.email,
          name: profile?.fullName || authData.user.user_metadata?.full_name || "Traveler",
          avatarUrl: profile?.avatarUrl || null,
          role: profile?.role || "USER",
        },
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
