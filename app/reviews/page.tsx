"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, ShieldCheck, Users, ArrowRight, MessageCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { siteConfig } from "@/data/site-config";

export default function ReviewsPage() {
  useEffect(() => {
    document.title = "Traveler Stories | Sanchari";
  }, []);

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Traveler Stories" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Compass size={16} />
            <span>Sanchari Explorer Community</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Traveler <span className="text-sanchari-gold">Stories</span>
          </motion.h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            Count memories, not years. Discover the spirit of camaraderie, pristine trails, and unforgettable expeditions across South India.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/upcoming"
              className="bg-sanchari-gold text-[#0F3D2E] hover:bg-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all duration-300 shadow-xl inline-flex items-center gap-2"
            >
              <span>Explore Departures</span>
              <ArrowRight size={16} />
            </Link>

            <a
              href={siteConfig.contact.whatsapp.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-white/10 hover:bg-white/20 text-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all duration-300 backdrop-blur-md inline-flex items-center gap-2 border border-white/20"
            >
              <MessageCircle size={16} />
              <span>Connect on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Community Experience Highlights */}
      <section className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white rounded-3xl p-8 shadow-xs border border-black/5 flex flex-col items-start">
            <div className="w-12 h-12 rounded-2xl bg-sanchari-gold/15 flex items-center justify-center text-sanchari-gold mb-6">
              <ShieldCheck size={26} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">
              Safety & Leadership
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Every trek and getaway is guided by certified leads equipped with first aid, verified forest permits, and detailed trail logistics.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xs border border-black/5 flex flex-col items-start">
            <div className="w-12 h-12 rounded-2xl bg-sanchari-gold/15 flex items-center justify-center text-sanchari-gold mb-6">
              <Users size={26} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">
              Inclusive Community
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Whether traveling solo or with friends, our welcoming travel groups create lifelong bonds and cherished shared memories.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-xs border border-black/5 flex flex-col items-start">
            <div className="w-12 h-12 rounded-2xl bg-sanchari-gold/15 flex items-center justify-center text-sanchari-gold mb-6">
              <Compass size={26} />
            </div>
            <h3 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">
              Curated Itineraries
            </h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Balanced pacing, hand-picked scenic spots, authentic regional food, and comfortable stays designed for true travel lovers.
            </p>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
