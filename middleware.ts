import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "sanchari_admin_session";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow admin login page without restriction
  if (pathname === "/admin/login") {
    // If already has an admin session cookie, let them pass or login page will redirect
    return NextResponse.next();
  }

  // Protect /admin and all nested /admin/* routes
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    const adminSession = request.cookies.get(ADMIN_COOKIE_NAME)?.value;

    if (!adminSession) {
      const loginUrl = new URL("/admin/login", request.url);
      if (pathname !== "/admin") {
        loginUrl.searchParams.set("redirect", pathname);
      }
      return NextResponse.redirect(loginUrl);
    }

    // Cookie is present; proceed to Server Component where authoritative
    // database RBAC verification (Prisma role === ADMIN) is executed.
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Apply ONLY to /admin and subpaths. Never interfere with public pages, customer auth, or APIs.
    "/admin/:path*",
    "/admin",
  ],
};
