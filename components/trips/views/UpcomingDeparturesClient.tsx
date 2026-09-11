"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, Filter } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { allTrips } from "@/data/trips";
import { mediaConfig } from "@/data/media-config";
import { Trip } from "@/types/trip";
import TripCard from "@/components/ui/TripCard";
import Breadcrumb from "@/components/ui/Breadcrumb";

interface UpcomingDeparturesClientProps {
  initialTrips?: Trip[];
  weekendDates?: Array<{ date: string; status: string }>;
}

export default function UpcomingDeparturesClient({
  initialTrips,
  weekendDates: propWeekendDates,
}: UpcomingDeparturesClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const trips = initialTrips && initialTrips.length > 0 ? initialTrips : allTrips;

  const categoryFiltered = trips.filter((t) => {
    if (selectedCategory === "One Day") return t.category === "one-day";
    if (selectedCategory === "Two Day") return t.category === "two-day";
    if (selectedCategory === "Three Day") return t.category === "three-day";
    if (selectedCategory === "Sunrise") return t.category === "sunrise";
    return true;
  });

  const fallbackDates = [
    { date: "Fri, 08 Aug", status: "Filling Fast" },
    { date: "Sat, 09 Aug", status: "Filling Fast" },
    { date: "Sun, 10 Aug", status: "Few Seats Left" },
    { date: "Fri, 15 Aug", status: "Available" },
    { date: "Sat, 16 Aug", status: "Available" },
    { date: "Sun, 17 Aug", status: "Available" },
  ];

  const weekendDates = propWeekendDates && propWeekendDates.length > 0 ? propWeekendDates : fallbackDates;

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden pt-16 md:pt-0">
      <Navbar />

      {/* Hero Header (Responsive for both Mobile & Desktop, preserving 100% of Desktop treatment) */}
      <section className="relative pt-6 pb-6 sm:py-12 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src={mediaConfig.hero.primary}
            alt="Upcoming Departures"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="hidden md:flex mb-6 justify-center">
            <Breadcrumb
              items={[
                { label: "Upcoming Departures" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-[11px] sm:text-xs md:text-sm font-bold px-3 py-1 sm:px-4 sm:py-1.5 rounded-full mb-3 sm:mb-6"
          >
            <CalendarIcon size={16} />
            <span>Guaranteed Weekend Departures</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-2xl sm:text-4xl md:text-6xl font-serif font-black tracking-tight mb-2 sm:mb-6 text-white"
          >
            Upcoming <span className="text-sanchari-gold">Departures</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-xs sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-4 sm:mb-10"
          >
            Choose your next weekend getaway. Every departure includes verified trip leads, premium AC transport, and guaranteed seats.
          </motion.p>

          {/* Departure Date Selector Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-start sm:justify-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 hide-scrollbar"
          >
            {weekendDates.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl text-left shrink-0 hover:bg-white/20 transition-all cursor-pointer"
              >
                <div className="text-[11px] sm:text-xs font-bold text-sanchari-gold">{item.date}</div>
                <div className="text-[9.5px] sm:text-[10px] text-gray-300 font-semibold">{item.status}</div>
              </div>
            ))}
          </motion.div>

          {/* Mobile Controls Strip (Integrated over Sanchari branded banner on mobile) */}
          <div className="md:hidden mt-4 pt-3 border-t border-white/15">
            <div className="flex items-center justify-between gap-2.5">
              <span className="text-gray-300 font-medium text-[11px]">
                {categoryFiltered.length} {categoryFiltered.length === 1 ? "Trip" : "Trips"} Available
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-gray-300 text-[10.5px] font-medium">Category:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  aria-label="Filter by Category"
                  className="bg-[#0A261D] text-sanchari-gold text-[11px] font-bold px-2.5 py-1 rounded-lg border border-sanchari-gold/30 focus:outline-none focus:ring-1 focus:ring-sanchari-gold shadow-2xs"
                >
                  {["All", "One Day", "Two Day", "Three Day", "Sunrise"].map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {selectedCategory !== "All" && (
              <div className="flex justify-end mt-1.5">
                <button
                  onClick={() => setSelectedCategory("All")}
                  className="text-[11px] text-sanchari-gold hover:underline font-bold"
                >
                  Reset Filter
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Filter Tabs (Desktop Only) */}
      <section className="hidden md:block py-8 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Filter size={18} className="text-sanchari-gold" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Duration Filter:</span>
            {["All", "One Day", "Two Day", "Three Day", "Sunrise"].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`text-xs font-bold px-4 py-2 rounded-full transition-all ${
                  selectedCategory === cat
                    ? "bg-[#0F3D2E] text-sanchari-gold"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <span className="text-xs font-semibold text-gray-500 hidden sm:inline-block">
            Showing <span className="text-[#0F3D2E] font-bold">{categoryFiltered.length}</span> Upcoming Trips
          </span>
        </div>
      </section>

      {/* Trips Grid: Single Column Mobile Catalogue */}
      <section className="py-4 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
          {categoryFiltered.map((trip) => (
            <TripCard key={trip.id} trip={trip} variant="catalogue" />
          ))}
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
