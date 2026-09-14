import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import { UserRole } from "@prisma/client";
import crypto from "crypto";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const adminProfiles = await prisma.profile.findMany({
      where: { role: UserRole.ADMIN },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        preferences: true,
      },
    });

    const admins = adminProfiles.map((p) => {
      const prefs = (p.preferences as Record<string, unknown>) || {};
      const email = typeof prefs.email === "string" ? prefs.email : "admin@sanchari.co";
      return {
        id: p.id,
        name: p.fullName,
        email,
        phone: p.phone,
        role: p.role,
        createdAt: p.createdAt,
      };
    });

    return NextResponse.json({ admins }, { status: 200 });
  } catch (err: unknown) {
    console.warn("[ADMIN USERS GET DB FALLBACK]: Returning current admin session profile:", err);
    return NextResponse.json(
      {
        admins: [
          {
            id: auth.user.id || "admin_primary",
            name: auth.user.name || "Administrator",
            email: auth.user.email || "admin@sanchari.in",
            phone: "+91 98765 43210",
            role: "ADMIN",
            createdAt: new Date().toISOString(),
          },
        ],
      },
      { status: 200 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const body = await request.json();
    const { fullName, email, phone, role = "ADMIN" } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ error: "Administrator name is required." }, { status: 400 });
    }
    if (!email || !email.trim()) {
      return NextResponse.json({ error: "Administrator email is required." }, { status: 400 });
    }

    const newId = crypto.randomUUID();

    const created = await prisma.profile.create({
      data: {
        id: newId,
        fullName: fullName.trim(),
        phone: phone ? phone.trim() : null,
        role: role === "ADMIN" ? UserRole.ADMIN : UserRole.USER,
        preferences: {
          email: email.trim().toLowerCase(),
          email_notifications: true,
          sms_alerts: true,
        },
      },
    });

    await logAdminActivity(
      `Created new administrator account: "${created.fullName}" (${email.trim()})`,
      auth.user.name
    );

    return NextResponse.json(
      {
        success: true,
        admin: {
          id: created.id,
          name: created.fullName,
          email: email.trim(),
          phone: created.phone,
          role: created.role,
          createdAt: created.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN USER CREATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to create administrator." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "User ID is required." }, { status: 400 });
    }

    // Safety: Prevent self-revocation
    if (auth.user.id === id) {
      return NextResponse.json(
        { error: "You cannot revoke your own administrator account." },
        { status: 400 }
      );
    }

    // Demote role to USER rather than destructive hard delete
    const updated = await prisma.profile.update({
      where: { id },
      data: { role: UserRole.USER },
    });

    await logAdminActivity(
      `Revoked administrator privileges for user: "${updated.fullName}"`,
      auth.user.name
    );

    return NextResponse.json(
      { success: true, message: `Admin privileges for "${updated.fullName}" have been revoked.` },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN USER DELETE ERROR]:", err);
    return NextResponse.json({ error: "Failed to revoke admin privileges." }, { status: 500 });
  }
}
