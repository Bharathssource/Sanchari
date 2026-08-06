import { NextResponse } from "next/server";
import { signUpSchema } from "@/lib/validations/auth";
import { getSupabaseAdmin } from "@/lib/supabase";
import { prisma } from "@/lib/prisma";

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
    const supabaseAdmin = getSupabaseAdmin();

    // 1. Create User in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name,
          phone,
        },
      },
    });

    if (authError) {
      return NextResponse.json(
        { error: authError.message },
        { status: 400 }
      );
    }

    const userId = authData.user?.id;
    if (!userId) {
      return NextResponse.json(
        { error: "Failed to resolve authenticated user ID." },
        { status: 500 }
      );
    }

    // 2. Create matching Profile in Prisma database
    const profile = await prisma.profile.upsert({
      where: { id: userId },
      update: {
        fullName: name,
        phone,
      },
      create: {
        id: userId,
        fullName: name,
        phone,
        role: "USER",
      },
    });

    return NextResponse.json(
      {
        message: "Account created successfully.",
        user: {
          id: userId,
          email: authData.user?.email || email,
          name: profile.fullName,
          role: profile.role,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
