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

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name || !formData.email || !formData.phone || !formData.password || !formData.confirmPassword) {
      setError("Please complete all required fields.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match. Please verify.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (!formData.agreeTerms) {
      setError("You must agree to the Terms & Conditions.");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      signup(formData.name, formData.email, formData.phone);
      setIsLoading(false);
      setIsSuccess(true);

      setTimeout(() => {
        router.push("/");
      }, 1000);
    }, 1200);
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
                        placeholder="+91 98765 43210"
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
                      <Link href="/terms" className="text-sanchari-gold font-bold hover:underline">
                        Terms & Conditions
                      </Link>{" "}
                      and{" "}
                      <Link href="/privacy" className="text-sanchari-gold font-bold hover:underline">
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
            )}

            {/* Social UI */}
            <div className="mt-6 pt-6 border-t border-gray-100">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-widest block text-center mb-3">
                Or Register With
              </span>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    signup("Explorer", "explorer@google.com", "+91 98765 43210");
                    router.push("/");
                  }}
                  className="bg-[#F6F5F0] border border-gray-200 hover:border-sanchari-gold text-[#0F3D2E] text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Google</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    signup("Explorer", "explorer@apple.com", "+91 98765 43210");
                    router.push("/");
                  }}
                  className="bg-[#F6F5F0] border border-gray-200 hover:border-sanchari-gold text-[#0F3D2E] text-xs font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Apple</span>
                </button>
              </div>
            </div>

            <div className="mt-6 text-center text-xs text-gray-500 font-medium">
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
