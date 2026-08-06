"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar as CalendarIcon, Filter } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { allTrips } from "@/data/trips";
import TripCard from "@/components/ui/TripCard";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function UpcomingDeparturesPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const categoryFiltered = allTrips.filter((t) => {
    if (selectedCategory === "One Day") return t.category === "one-day";
    if (selectedCategory === "Two Day") return t.category === "two-day";
    return true;
  });

  const weekendDates = [
    { date: "Sat, 09 Aug", status: "Filling Fast" },
    { date: "Sun, 10 Aug", status: "Few Seats Left" },
    { date: "Sat, 16 Aug", status: "Available" },
    { date: "Sun, 17 Aug", status: "Available" },
    { date: "Sat, 23 Aug", status: "Open for Booking" },
  ];

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-expedition-8k.jpg"
            alt="Upcoming Departures"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Upcoming Departures" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <CalendarIcon size={18} />
            <span>Guaranteed Weekend Departures</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Upcoming <span className="text-sanchari-gold">Departures</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Choose your next weekend getaway. Every departure includes verified trip leads, premium AC transport, and guaranteed seats.
          </motion.p>

          {/* Departure Date Selector Strip */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center justify-center gap-3 overflow-x-auto pb-2 hide-scrollbar"
          >
            {weekendDates.map((item, idx) => (
              <div
                key={idx}
                className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-2.5 rounded-2xl text-left shrink-0 hover:bg-white/20 transition-all cursor-pointer"
              >
                <div className="text-xs font-bold text-sanchari-gold">{item.date}</div>
                <div className="text-[10px] text-gray-300 font-semibold">{item.status}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Filter Tabs */}
      <section className="py-8 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Filter size={18} className="text-sanchari-gold" />
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">Duration Filter:</span>
            {["All", "One Day", "Two Day"].map((cat) => (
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

      {/* Trips Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {categoryFiltered.map((trip) => (
            <TripCard key={trip.id} trip={trip} />
          ))}
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
