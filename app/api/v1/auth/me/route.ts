import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Authorization header missing or invalid format." },
        { status: 401 }
      );
    }

    const token = authHeader.split(" ")[1];
    const supabaseAdmin = getSupabaseAdmin();

    const { data: userData, error: authError } = await supabaseAdmin.auth.getUser(token);

    if (authError || !userData.user) {
      return NextResponse.json(
        { error: "Invalid or expired token." },
        { status: 401 }
      );
    }

    const userId = userData.user.id;

    const profile = await prisma.profile.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            bookings: true,
            wishlists: true,
            reviews: true,
          },
        },
      },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "User profile record not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        user: {
          id: profile.id,
          email: userData.user.email,
          name: profile.fullName,
          phone: profile.phone,
          avatarUrl: profile.avatarUrl,
          role: profile.role,
          emergencyContact: profile.phone || null,
          stats: {
            bookingCount: profile._count.bookings,
            wishlistCount: profile._count.wishlists,
            reviewCount: profile._count.reviews,
          },
          createdAt: profile.createdAt,
        },
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
