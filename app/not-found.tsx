"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { Compass, Home, Search, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden flex flex-col justify-between">
      <Navbar />

      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white flex-grow flex items-center justify-center text-center">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-sunrise.jpg"
            alt="Not Found Background"
            fill
            sizes="100vw"
            className="object-cover opacity-20"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-2xl w-full mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="w-24 h-24 rounded-full bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold flex items-center justify-center mx-auto mb-6 shadow-2xl"
          >
            <Compass size={48} className="animate-spin-slow" />
          </motion.div>

          <span className="text-sanchari-gold font-mono text-sm font-bold tracking-widest uppercase block mb-2">
            Error 404
          </span>

          <h1 className="text-4xl sm:text-5xl font-serif font-black text-white mb-4">
            Lost in the <span className="text-sanchari-gold">Wilderness?</span>
          </h1>

          <p className="text-gray-300 text-sm sm:text-base max-w-md mx-auto leading-relaxed mb-8 font-medium">
            The trail or destination page you are looking for has been moved or doesn&apos;t exist. Let&apos;s guide you back to safety.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="w-full sm:w-auto bg-sanchari-gold text-[#0F3D2E] hover:bg-white font-bold text-xs sm:text-sm px-8 py-3.5 rounded-full transition-all duration-300 shadow-xl flex items-center justify-center gap-2"
            >
              <Home size={16} />
              <span>Return Home</span>
            </Link>

            <Link
              href="/search"
              className="w-full sm:w-auto bg-white/10 text-white hover:bg-white/20 border border-white/20 font-bold text-xs sm:text-sm px-8 py-3.5 rounded-full transition-all duration-300 flex items-center justify-center gap-2"
            >
              <Search size={16} />
              <span>Explore All Trips</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
