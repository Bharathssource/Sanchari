import { NextResponse } from "next/server";
import { clearAdminSessionCookie, clearCsrfCookie } from "@/lib/admin-auth";

export async function POST() {
  const response = NextResponse.json(
    { message: "Admin logged out successfully." },
    { status: 200 }
  );
  clearAdminSessionCookie(response);
  clearCsrfCookie(response);
  return response;
}
