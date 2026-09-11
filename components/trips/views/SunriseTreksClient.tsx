"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Sunrise, Cloud, ShieldCheck } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { sunriseTrips } from "@/data/trips";
import { Trip } from "@/types/trip";
import TripCard from "@/components/ui/TripCard";
import Breadcrumb from "@/components/ui/Breadcrumb";

interface SunriseTreksClientProps {
  initialTrips?: Trip[];
}

export default function SunriseTreksClient({ initialTrips }: SunriseTreksClientProps) {
  const displayTrips = initialTrips && initialTrips.length > 0 ? initialTrips : sunriseTrips;

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden pt-16 md:pt-0">
      <Navbar />

      {/* Hero Section (Responsive for both Mobile & Desktop, preserving 100% of Desktop treatment) */}
      <section className="relative pt-6 pb-6 sm:py-12 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/trips/sunrise-skandagiri.jpeg"
            alt="Sunrise Treks"
            fill
            sizes="100vw"
            className="object-cover opacity-35"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/70 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="hidden md:flex mb-6 justify-center">
            <Breadcrumb
              items={[
                { label: "Sunrise Treks" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-[11px] sm:text-xs md:text-sm font-bold px-3 py-1 sm:px-4 sm:py-1.5 rounded-full mb-3 sm:mb-6"
          >
            <Sunrise size={16} />
            <span>Overnight Mountain Ascent & Bed of Clouds</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-2xl sm:text-4xl md:text-6xl font-serif font-black tracking-tight mb-2 sm:mb-6 text-white"
          >
            Sunrise <span className="text-sanchari-gold">Treks</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-xs sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-3 sm:mb-10"
          >
            Trek under starlit skies and reach hill summits before dawn to witness golden rays breaking through oceans of mist below your feet.
          </motion.p>

          {/* Mobile Experience Count Strip */}
          <div className="md:hidden mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between text-xs">
            <span className="text-gray-300 font-medium text-[11px]">Midnight Expeditions</span>
            <span className="text-sanchari-gold font-bold text-xs">
              {displayTrips.length} {displayTrips.length === 1 ? "Trek" : "Treks"} Available
            </span>
          </div>
        </div>
      </section>

      {/* Feature Highlights Banner (Desktop Only) */}
      <section className="hidden md:block bg-white border-b border-gray-100 py-8">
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

      {/* Trips Grid: Single Column Mobile Catalogue */}
      <section className="py-4 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="hidden md:flex items-center justify-between mb-10">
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

        {displayTrips.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
            {displayTrips.map((trip) => (
              <TripCard key={trip.id} trip={trip} variant="catalogue" />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto">
            <h3 className="text-lg font-serif font-bold text-[#0F3D2E] mb-2">No Treks Found</h3>
            <p className="text-xs text-gray-500">No sunrise treks are currently available.</p>
          </div>
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
