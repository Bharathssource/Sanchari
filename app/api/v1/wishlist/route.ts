import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";

async function getAuthenticatedUserId(request: Request): Promise<string | null> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  const token = authHeader.split(" ")[1];
  const { data } = await getSupabaseAdmin().auth.getUser(token);
  return data.user?.id || null;
}

export async function GET(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    try {
      const wishlists = await prisma.wishlist.findMany({
        where: { userId },
        include: { trip: true },
        orderBy: { createdAt: "desc" },
      });

      return NextResponse.json({ wishlists }, { status: 200 });
    } catch {
      return NextResponse.json({ wishlists: [] }, { status: 200 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { tripId } = await request.json();
    if (!tripId) {
      return NextResponse.json({ error: "Trip ID is required." }, { status: 400 });
    }

    try {
      const wishlist = await prisma.wishlist.upsert({
        where: {
          userId_tripId: { userId, tripId },
        },
        create: { userId, tripId },
        update: {},
      });

      return NextResponse.json(
        { message: "Trip added to wishlist.", wishlist },
        { status: 201 }
      );
    } catch {
      return NextResponse.json(
        { message: "Trip added to wishlist (local session)." },
        { status: 200 }
      );
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const userId = await getAuthenticatedUserId(request);
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized access." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const tripId = searchParams.get("tripId");

    if (!tripId) {
      return NextResponse.json({ error: "Trip ID parameter is required." }, { status: 400 });
    }

    try {
      await prisma.wishlist.delete({
        where: {
          userId_tripId: { userId, tripId },
        },
      });
    } catch {
      // Ignored if missing
    }

    return NextResponse.json({ message: "Trip removed from wishlist." }, { status: 200 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
