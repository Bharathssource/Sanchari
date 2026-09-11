import { NextResponse } from "next/server";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const next = requestUrl.searchParams.get("next") || "/";
  const error = requestUrl.searchParams.get("error");
  const errorDescription = requestUrl.searchParams.get("error_description");

  // Determine origin, accounting for reverse proxies / production deployments
  const forwardedHost = request.headers.get("x-forwarded-host");
  const forwardedProto = request.headers.get("x-forwarded-proto") || "https";
  const origin = forwardedHost
    ? `${forwardedProto}://${forwardedHost}`
    : requestUrl.origin;

  // Handle OAuth errors (e.g., user cancelled consent or access denied)
  if (error) {
    console.error("[OAuth Error Callback]:", error, errorDescription);
    const message = errorDescription || error || "Google sign-in was cancelled or encountered an error.";
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(message)}`);
  }

  // Handle authorization code exchange
  if (code) {
    if (isSupabaseConfigured()) {
      try {
        const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          console.error("[OAuth Code Exchange Error]:", exchangeError.message);
          return NextResponse.redirect(
            `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`
          );
        }
      } catch (err) {
        console.error("[OAuth Code Exchange Exception]:", err);
      }
    }
  }

  // Ensure safe local destination redirect (prevent open redirects)
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
  return NextResponse.redirect(`${origin}${safeNext}`);
}
