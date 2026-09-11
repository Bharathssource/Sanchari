import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);

  if (!auth.authorized) {
    return auth.response;
  }

  return NextResponse.json(
    {
      admin: {
        id: auth.profile.id,
        email: auth.user.email,
        name: auth.profile.fullName,
        role: auth.profile.role,
        avatarUrl: auth.profile.avatarUrl,
        phone: auth.profile.phone,
      },
      authenticated: true,
    },
    { status: 200 }
  );
}
