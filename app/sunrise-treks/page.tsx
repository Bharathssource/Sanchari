"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Sunrise, Cloud, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { allTrips } from "@/data/trips";
import TripCard from "@/components/ui/TripCard";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function SunriseTreksPage() {
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("All");

  const sunriseTrips = allTrips.filter(
    (t) =>
      t.adventureType.toLowerCase().includes("sunrise") ||
      t.title.toLowerCase().includes("sunrise") ||
      t.title.toLowerCase().includes("dawn") ||
      t.category === "sunrise" ||
      t.duration.toLowerCase().includes("overnight")
  );

  const filteredTrips = sunriseTrips.filter(
    (t) => selectedDifficulty === "All" || t.difficulty.toLowerCase() === selectedDifficulty.toLowerCase()
  );

  const displayTrips = filteredTrips.length > 0 ? filteredTrips : sunriseTrips;

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-sunrise.jpg"
            alt="Sunrise Treks"
            fill
            sizes="100vw"
            className="object-cover opacity-35"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/70 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Sunrise Treks" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Sunrise size={18} />
            <span>Overnight Mountain Ascent & Bed of Clouds</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Sunrise <span className="text-sanchari-gold">Treks</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Trek under starlit skies and reach hill summits before dawn to witness golden rays breaking through oceans of mist below your feet.
          </motion.p>

          {/* Difficulty Filter Pills */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md p-2 rounded-full border border-white/20"
          >
            {["All", "Easy", "Moderate", "Challenging"].map((diff) => (
              <button
                key={diff}
                onClick={() => setSelectedDifficulty(diff)}
                className={`text-xs font-bold px-5 py-2.5 rounded-full transition-all ${
                  selectedDifficulty === diff
                    ? "bg-sanchari-gold text-[#0F3D2E] shadow-lg"
                    : "text-white hover:text-sanchari-gold"
                }`}
              >
                {diff}
              </button>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Feature Highlights Banner */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6F5F0] border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
              <Sunrise size={24} />
            </div>
            <div>
              <h4 className="font-serif font-bold text-[#0F3D2E] text-base">Golden Hour Summit</h4>
              <p className="text-xs text-gray-500 font-medium">Reach peak before 05:45 AM for cloudbed views</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6F5F0] border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h4 className="font-serif font-bold text-[#0F3D2E] text-base">Certified Night Leads</h4>
              <p className="text-xs text-gray-500 font-medium">First-aid trained leads with headlamps & emergency kit</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#F6F5F0] border border-black/5">
            <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
              <Cloud size={24} />
            </div>
            <div>
              <h4 className="font-serif font-bold text-[#0F3D2E] text-base">Breakfast Included</h4>
              <p className="text-xs text-gray-500 font-medium">Hot South Indian breakfast after morning descent</p>
            </div>
          </div>
        </div>
      </section>

      {/* Trips Grid */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-1">
              Midnight Expeditions
            </span>
            <h2 className="text-3xl font-serif font-black text-[#0F3D2E]">
              Featured Sunrise Treks
            </h2>
          </div>
          <span className="text-xs font-bold text-gray-500">
            {displayTrips.length} Experiences
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {displayTrips.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
