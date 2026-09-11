"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, ArrowRight, Search, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { destinationsData } from "@/data/destinations";
import { mediaConfig } from "@/data/media-config";
import EmptyState from "@/components/ui/EmptyState";

export default function DestinationsPage() {
  const [selectedState, setSelectedState] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const states = ["All", "Karnataka", "Kerala", "Goa"];

  const filteredDestinations = destinationsData.filter((dest) => {
    const matchesState = selectedState === "All" || dest.state.toLowerCase() === selectedState.toLowerCase();
    const matchesSearch =
      dest.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      dest.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesState && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        {/* Background Image & Overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src={mediaConfig.hero.primary}
            alt="Destinations Hero"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/15 border border-sanchari-gold/30 text-sanchari-gold text-xs sm:text-sm font-semibold px-4 py-1.5 rounded-full mb-6"
          >
            <Sparkles size={16} />
            <span>Curated South Indian Gateways</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Explore <span className="text-sanchari-gold">Iconic Destinations</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            From mist-shrouded coffee hills in Chikmagalur to golden coastal cliff walks in Gokarna. Discover South India&apos;s finest travel paradises.
          </motion.p>

          {/* Search & Filter Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="max-w-3xl mx-auto bg-white/10 backdrop-blur-xl p-3 rounded-2xl sm:rounded-full border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-3"
          >
            <div className="relative w-full sm:flex-1 flex items-center">
              <Search className="absolute left-4 text-sanchari-gold" size={20} />
              <input
                type="text"
                placeholder="Search destination, region or experience..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-white placeholder-white/60 pl-12 pr-4 py-3 text-sm focus:outline-none"
              />
            </div>

            {/* State Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto max-w-full pb-1 sm:pb-0 hide-scrollbar">
              {states.map((st) => (
                <button
                  key={st}
                  onClick={() => setSelectedState(st)}
                  className={`text-xs font-bold px-4 py-2.5 rounded-full transition-all whitespace-nowrap ${
                    selectedState === st
                      ? "bg-sanchari-gold text-[#0F3D2E] shadow-md"
                      : "bg-white/10 text-white hover:bg-white/20"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Destinations Grid Section */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
              Featured Paradises
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E]">
              {selectedState === "All" ? "All Travel Destinations" : `${selectedState} Destinations`}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 font-semibold">
            Showing <span className="text-[#0F3D2E] font-bold">{filteredDestinations.length}</span> luxury destinations
          </p>
        </div>

        {filteredDestinations.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-6 lg:gap-8">
            {filteredDestinations.map((dest, idx) => (
              <motion.div
                key={dest.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
              >
                <Link
                  href={`/destinations/${dest.slug}`}
                  className="group block bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm hover:shadow-xl border border-black/5 transition-all duration-500 flex flex-col h-full"
                >
                  {/* Image Container */}
                  <div className="relative h-36 xs:h-44 sm:h-72 w-full overflow-hidden shrink-0">
                    <Image
                      src={dest.image}
                      alt={dest.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />

                    {/* State Tag */}
                    <div className="absolute top-2 left-2 sm:top-4 sm:left-4 z-10">
                      <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[8px] sm:text-xs font-bold px-2 sm:px-3.5 py-0.5 sm:py-1.5 rounded-full border border-sanchari-gold/30 shadow-md">
                        {dest.state}
                      </span>
                    </div>

                    {/* Location Title on Image */}
                    <div className="absolute bottom-2 left-2 right-2 sm:bottom-4 sm:left-4 sm:right-4 z-10">
                      <div className="flex items-center gap-1 text-sanchari-gold text-[10px] sm:text-xs font-semibold mb-0.5 sm:mb-1 truncate">
                        <MapPin size={11} className="shrink-0 sm:w-3.5 sm:h-3.5" />
                        <span className="truncate">{dest.location}</span>
                      </div>
                      <h3 className="text-xs sm:text-xl md:text-2xl font-serif font-bold text-white group-hover:text-sanchari-gold transition-colors line-clamp-1">
                        {dest.title}
                      </h3>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-3 sm:p-6 flex flex-col flex-grow justify-between bg-white">
                    <p className="text-[10px] sm:text-xs md:text-sm text-gray-600 leading-relaxed mb-3 sm:mb-6 line-clamp-2">
                      {dest.description}
                    </p>

                    <div className="pt-2 sm:pt-4 border-t border-gray-100 flex items-end sm:items-center justify-between mt-auto gap-1">
                      <div className="flex flex-col">
                        <span className="text-[8px] sm:text-[10px] text-gray-400 font-bold uppercase tracking-wider">From</span>
                        <span className="text-xs sm:text-xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{dest.price.toLocaleString()}</span>
                      </div>

                      <span className="bg-[#0F3D2E] text-sanchari-gold group-hover:bg-sanchari-gold group-hover:text-[#0F3D2E] text-[10px] sm:text-xs font-bold px-2.5 sm:px-4 py-1 sm:py-2.5 rounded-full transition-all duration-300 flex items-center gap-1 shadow-sm">
                        <span>Explore</span>
                        <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            type="search"
            title="No Destinations Found"
            description="We couldn't find any destinations matching your search filter."
            actionText="Reset Filters"
            onActionClick={() => {
              setSelectedState("All");
              setSearchQuery("");
            }}
          />
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
