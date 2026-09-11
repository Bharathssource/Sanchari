"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Mail, Lock, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { useAuth } from "@/lib/auth-context";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "/";

  const { setSession } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(searchParams.get("error") || "");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in both email and password.");
      return;
    }

    if (!email.includes("@") || !email.includes(".")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Invalid email or password. Please try again.");
        setIsLoading(false);
        return;
      }

      // Successful login: persist session and user
      setSession(
        {
          id: data.user?.id,
          name: data.user?.name || "Traveler",
          email: data.user?.email || email.trim(),
          phone: data.user?.phone,
          avatar: data.user?.avatarUrl || "/images/reviews/user-1.jpg",
          role: data.user?.role || "USER",
        },
        data.session?.accessToken
      );

      setIsLoading(false);
      setIsSuccess(true);

      setTimeout(() => {
        router.push(redirect);
      }, 1000);
    } catch (err) {
      console.error("Login network error:", err);
      setError("Network connection issue. Please verify your connection and try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-black/5 relative z-10">
      <div className="mb-8">
        <h2 className="text-3xl font-serif font-black text-[#0F3D2E] mb-2">Welcome Back</h2>
        <p className="text-xs sm:text-sm text-gray-500 font-medium">
          Sign in to access your saved trips, bookings, and exclusive member deals.
        </p>
      </div>

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-xs font-semibold"
        >
          <AlertCircle size={18} className="shrink-0 text-rose-600" />
          <span>{error}</span>
        </motion.div>
      )}

      {isSuccess ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center text-emerald-800"
        >
          <CheckCircle2 size={48} className="mx-auto mb-3 text-emerald-600 animate-bounce" />
          <h3 className="font-serif font-bold text-xl mb-1">Login Successful!</h3>
          <p className="text-xs text-emerald-700">Redirecting to your travel experience...</p>
        </motion.div>
      ) : (
        <>
          <div className="mb-6">
            <GoogleSignInButton
              text="Continue with Google"
              redirectPath={redirect}
              onError={(err) => setError(err)}
              disabled={isLoading}
            />
          </div>

          <div className="relative flex items-center justify-center mb-6">
            <div className="border-t border-gray-200 w-full" />
            <span className="bg-white px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              or sign in with email
            </span>
            <div className="border-t border-gray-200 w-full" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
              Email Address *
            </label>
            <div className="relative flex items-center">
              <Mail className="absolute left-4 text-sanchari-gold" size={18} />
              <input
                type="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                Password *
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-sanchari-gold hover:text-[#0F3D2E] font-bold transition-colors"
              >
                Forgot Password?
              </Link>
            </div>
            <div className="relative flex items-center">
              <Lock className="absolute left-4 text-sanchari-gold" size={18} />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs font-medium text-gray-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="w-4 h-4 accent-[#0F3D2E] rounded"
              />
              <span>Remember me on this device</span>
            </label>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm py-4 rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Verifying credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>
        </>
      )}

      <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-500 font-medium">
        Don&apos;t have a Sanchari account?{" "}
        <Link href="/signup" className="text-sanchari-gold font-bold hover:underline">
          Create an Account
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white flex-grow flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-sunrise.jpg"
            alt="Login Background"
            fill
            sizes="100vw"
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-md w-full mx-auto px-4 relative z-10">
          <Suspense fallback={<div className="text-center text-white">Loading...</div>}>
            <LoginForm />
          </Suspense>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
