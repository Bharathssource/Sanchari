"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { supabase, isSupabaseClientConfigured } from "@/lib/supabase";
import { useAuth } from "@/lib/auth-context";

export function GoogleIcon({ className = "w-5 h-5" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
        fill="#EA4335"
      />
    </svg>
  );
}

interface GoogleSignInButtonProps {
  text?: string;
  redirectPath?: string;
  onError?: (error: string) => void;
  disabled?: boolean;
}

export default function GoogleSignInButton({
  text = "Continue with Google",
  redirectPath = "/",
  onError,
  disabled = false,
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const { setSession } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (isLoading || disabled) return;
    setIsLoading(true);

    try {
      if (isSupabaseClientConfigured()) {
        const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectPath)}`;
        const { error } = await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo: callbackUrl,
            queryParams: {
              access_type: "offline",
              prompt: "select_account",
            },
          },
        });

        if (error) {
          console.error("[Google OAuth Error]:", error.message);
          onError?.(error.message || "Failed to initiate Google authentication. Please try again.");
          setIsLoading(false);
        }
        // If successful, the browser will automatically redirect to Google's consent screen.
      } else {
        // Development / Demo Fallback when live Supabase credentials are not configured in local environment
        console.warn("[AUTH NOTICE] Supabase not configured in local environment. Simulating Google OAuth login.");
        setTimeout(() => {
          setSession(
            {
              id: `usr_google_${Date.now()}`,
              name: "Google Explorer",
              email: "google.explorer@example.com",
              avatar: "/images/reviews/user-1.jpg",
              role: "USER",
            },
            `token_google_dev_${Date.now()}`
          );
          setIsLoading(false);
          router.push(redirectPath);
        }, 800);
      }
    } catch (err: unknown) {
      console.error("[Google Sign-In Exception]:", err);
      const message = err instanceof Error ? err.message : "An unexpected error occurred during Google sign-in.";
      onError?.(message);
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleGoogleSignIn}
      disabled={isLoading || disabled}
      aria-label={text}
      className="w-full flex items-center justify-center gap-3 bg-white hover:bg-[#F6F5F0] text-gray-700 hover:text-gray-900 font-semibold text-sm py-3.5 px-4 rounded-xl border border-gray-200 shadow-sm hover:shadow transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <>
          <Loader2 size={18} className="animate-spin text-gray-500" />
          <span>Connecting to Google...</span>
        </>
      ) : (
        <>
          <GoogleIcon className="w-5 h-5 shrink-0" />
          <span>{text}</span>
        </>
      )}
    </button>
  );
}
