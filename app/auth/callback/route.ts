import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { isSupabaseConfigured } from "@/lib/supabase-admin";
import { prisma } from "@/lib/prisma";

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
        const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) {
          console.error("[OAuth Code Exchange Error]:", exchangeError.message);
          return NextResponse.redirect(
            `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`
          );
        }

        // Guarantee customer role for OAuth users in database: Never automatically grant ADMIN
        if (data?.user?.id) {
          try {
            const existingProfile = await prisma.profile.findUnique({
              where: { id: data.user.id },
            });
            if (!existingProfile) {
              const fullName =
                data.user.user_metadata?.full_name ||
                data.user.user_metadata?.name ||
                data.user.email?.split("@")[0] ||
                "Traveler";
              await prisma.profile.create({
                data: {
                  id: data.user.id,
                  fullName,
                  avatarUrl: data.user.user_metadata?.avatar_url || data.user.user_metadata?.picture || null,
                  role: "USER",
                },
              });
            }
          } catch (dbErr) {
            console.warn("[OAuth Callback Profile Sync Notice]:", dbErr);
          }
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
