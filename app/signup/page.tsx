"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, ArrowRight, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { useAuth } from "@/lib/auth-context";
import { siteConfig } from "@/data/site-config";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";

export default function SignupPage() {
  const router = useRouter();
  const { setSession } = useAuth();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeTerms: true,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim() || !formData.email.trim() || !formData.password || !formData.confirmPassword) {
      setError("Please complete all required fields (Name, Email, Password, Confirm Password).");
      return;
    }

    if (!formData.email.includes("@") || !formData.email.includes(".")) {
      setError("Please provide a valid email address.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please verify.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("You must agree to the Terms & Conditions.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/v1/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.details) {
          const firstError = Object.values(data.details)[0];
          setError(Array.isArray(firstError) ? (firstError[0] as string) : (data.error || "Registration failed."));
        } else {
          setError(data.error || "Unable to create account. Please check your information and try again.");
        }
        setIsLoading(false);
        return;
      }

      // Successful registration: persist session and update auth context
      setSession(
        {
          id: data.user?.id,
          name: data.user?.name || formData.name,
          email: data.user?.email || formData.email,
          phone: data.user?.phone || formData.phone,
          avatar: "/images/reviews/user-1.jpg",
          role: data.user?.role || "USER",
        },
        data.session?.accessToken
      );

      setIsLoading(false);
      setIsSuccess(true);

      setTimeout(() => {
        router.push("/");
      }, 1200);
    } catch (err) {
      console.error("Signup network error:", err);
      setError("Network connection issue. Please verify your internet connection and try again.");
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white flex-grow flex items-center justify-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-expedition-8k.jpg"
            alt="Sign Up Background"
            fill
            sizes="100vw"
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-xl w-full mx-auto px-4 relative z-10">
          <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-2xl border border-black/5">
            <div className="mb-8 text-center sm:text-left">
              <h2 className="text-3xl font-serif font-black text-[#0F3D2E] mb-2">Create Account</h2>
              <p className="text-xs sm:text-sm text-gray-500 font-medium">
                Join 10,000+ explorers and start counting memories today.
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
                <h3 className="font-serif font-bold text-xl mb-1">Account Created Successfully!</h3>
                <p className="text-xs text-emerald-700">Welcome to Sanchari. Redirecting...</p>
              </motion.div>
            ) : (
              <>
                <div className="mb-6">
                  <GoogleSignInButton
                    text="Continue with Google"
                    redirectPath="/"
                    onError={(err) => setError(err)}
                    disabled={isLoading}
                  />
                </div>

                <div className="relative flex items-center justify-center mb-6">
                  <div className="border-t border-gray-200 w-full" />
                  <span className="bg-white px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
                    or register with email
                  </span>
                  <div className="border-t border-gray-200 w-full" />
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative flex items-center">
                    <User className="absolute left-4 text-sanchari-gold" size={18} />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Email Address *
                    </label>
                    <div className="relative flex items-center">
                      <Mail className="absolute left-4 text-sanchari-gold" size={18} />
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Phone Number *
                    </label>
                    <div className="relative flex items-center">
                      <Phone className="absolute left-4 text-sanchari-gold" size={18} />
                      <input
                        type="tel"
                        required
                        placeholder={siteConfig.contact.phone.display}
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Password *
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 text-sanchari-gold" size={18} />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                      Confirm Password *
                    </label>
                    <div className="relative flex items-center">
                      <Lock className="absolute left-4 text-sanchari-gold" size={18} />
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={formData.confirmPassword}
                        onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                        className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl pl-12 pr-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <label className="flex items-start gap-2 text-xs font-medium text-gray-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.agreeTerms}
                      onChange={(e) => setFormData({ ...formData, agreeTerms: e.target.checked })}
                      className="w-4 h-4 accent-[#0F3D2E] rounded mt-0.5"
                    />
                    <span>
                      I agree to the{" "}
                      <Link href="/terms-and-conditions" className="text-sanchari-gold font-bold hover:underline">
                        Terms & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy-policy" className="text-sanchari-gold font-bold hover:underline">
                        Privacy Policy
                      </Link>
                      .
                    </span>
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
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Registration</span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </form>
              </>
            )}

            {/* Direct Sign In link */}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center text-xs text-gray-500 font-medium">
              Already have an account?{" "}
              <Link href="/login" className="text-sanchari-gold font-bold hover:underline">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
