"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Eye, X, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CtaBanner from "@/components/home/CtaBanner";
import TripCard from "@/components/ui/TripCard";
import TripFilterSidebar, { FilterState } from "@/components/trips/TripFilterSidebar";
import TripQuickViewModal from "@/components/trips/TripQuickViewModal";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { twoDayTrips } from "@/data/trips";
import { Trip } from "@/types/trip";

const initialFilters: FilterState = {
  regions: [],
  difficulties: [],
  adventureTypes: [],
  maxPrice: 6000,
  selectedDays: "2D",
  mealsOnly: false,
  transportOnly: false,
};

export default function TwoDayTripsPage() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedQuickViewTrip, setSelectedQuickViewTrip] = useState<Trip | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 6;

  // Active Filter Count calculation
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.regions.length > 0) count += filters.regions.length;
    if (filters.difficulties.length > 0) count += filters.difficulties.length;
    if (filters.adventureTypes.length > 0) count += filters.adventureTypes.length;
    if (filters.maxPrice < 6000) count += 1;
    if (filters.mealsOnly) count += 1;
    if (filters.transportOnly) count += 1;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  // Filter Logic
  const filteredTrips = useMemo(() => {
    return twoDayTrips.filter((trip) => {
      // Region filter
      if (filters.regions.length > 0 && !filters.regions.includes(trip.region)) {
        return false;
      }

      // Difficulty filter
      if (filters.difficulties.length > 0 && !filters.difficulties.includes(trip.difficulty)) {
        return false;
      }

      // Adventure type filter
      if (filters.adventureTypes.length > 0 && !filters.adventureTypes.includes(trip.adventureType)) {
        return false;
      }

      // Price filter
      if (trip.price > filters.maxPrice) {
        return false;
      }

      // Meals filter
      if (filters.mealsOnly && !trip.mealsIncluded) {
        return false;
      }

      // Transport filter
      if (filters.transportOnly && !trip.transportIncluded) {
        return false;
      }

      return true;
    });
  }, [filters]);

  // Pagination logic
  const totalPages = Math.ceil(filteredTrips.length / pageSize) || 1;
  const paginatedTrips = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredTrips.slice(start, start + pageSize);
  }, [filteredTrips, currentPage]);

  return (
    <div className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E]">
      
      {/* Sticky Top Navbar */}
      <Navbar />

      <main className="flex-grow pt-24 md:pt-28">
        
        {/* 1. Page Hero Banner */}
        <section className="relative py-14 md:py-20 bg-[#0F3D2E] text-white overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-25">
            <Image
              src="/images/destinations/dest-madikeri.jpg"
              alt="Two Day Trips Wilderness"
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F3D2E] via-[#0F3D2E]/90 to-transparent z-10" />

          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 bg-[#D4AF37]/20 text-sanchari-gold text-xs md:text-sm font-semibold px-4 py-1.5 rounded-full mb-4 border border-[#D4AF37]/30">
                <Compass size={14} />
                <span>2 Days / 1 Night Escapes</span>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-3">
                Two Day Trips Packages
              </h1>
              <p className="text-sm md:text-base text-gray-200 font-medium leading-relaxed">
                Discover unforgettable weekend escapes with mountain homestays, beachfront tent camping, campfire nights, and summit treks.
              </p>
            </motion.div>
          </div>
        </section>

        {/* 2. Main Content Container (Identical to One Day Trips Master Template) */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          {/* Faded Heritage Landscape Watermark */}
          <BackgroundWatermark />

          {/* Breadcrumb Navigation */}
          <div className="mb-6 relative z-10">
            <Breadcrumb items={[{ label: "Two Day Trips Packages" }]} />
          </div>

          {/* Section Heading matching Master Template */}
          <div className="flex items-center justify-between mb-8 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F3D2E]">
              Two Day Trips Packages
            </h2>
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden text-xs font-bold bg-[#0F3D2E] text-white px-4 py-2 rounded-full flex items-center gap-1.5"
            >
              Filters
            </button>
          </div>

          {/* Main 2-Column Grid (Left Filter + Right 2 Cards Per Row) */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start relative z-10">
            
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block lg:col-span-1">
              <TripFilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
              />
            </div>

            {/* Right Trip Grid & Pagination (EXACTLY TWO CARDS PER ROW MATCHING MASTER TEMPLATE) */}
            <div className="lg:col-span-3">
              
              {/* Active Filter Chips Bar */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <span className="text-xs text-gray-500 font-medium mr-1">Active Filters:</span>
                  {filters.regions.map((r) => (
                    <span key={r} className="bg-sanchari-gold/20 text-[#0F3D2E] text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 border border-sanchari-gold/30">
                      {r}
                      <button onClick={() => setFilters({ ...filters, regions: filters.regions.filter((item) => item !== r) })}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  {filters.difficulties.map((d) => (
                    <span key={d} className="bg-[#0F3D2E]/10 text-[#0F3D2E] text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1">
                      {d}
                      <button onClick={() => setFilters({ ...filters, difficulties: filters.difficulties.filter((item) => item !== d) })}>
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-red-600 font-bold hover:underline ml-2"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Trip Grid: EXACTLY TWO CARDS PER ROW MATCHING MASTER TEMPLATE */}
              {paginatedTrips.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-8">
                  {paginatedTrips.map((trip) => (
                    <div key={trip.id} className="relative group flex flex-col h-full">
                      <TripCard trip={trip} />
                      
                      {/* Quick View Hover Button */}
                      <button
                        onClick={() => setSelectedQuickViewTrip(trip)}
                        className="mt-2 w-full py-2 bg-gray-100 hover:bg-[#0F3D2E] text-[#0F3D2E] hover:text-white text-xs font-bold rounded-xl transition-all duration-300 flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Eye size={14} />
                        <span>Quick View Details</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                /* Empty State */
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm flex flex-col items-center justify-center space-y-4"
                >
                  <div className="w-16 h-16 rounded-full bg-sanchari-gold/20 text-[#0F3D2E] flex items-center justify-center">
                    <AlertCircle size={32} />
                  </div>
                  <h3 className="text-xl font-serif font-bold text-[#0F3D2E]">No Trips Found</h3>
                  <p className="text-xs md:text-sm text-gray-500 max-w-md">
                    We couldn&apos;t find any two-day trips matching your selected filters. Try resetting filters to explore all available trips.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-6 py-3 rounded-full transition-colors flex items-center gap-2"
                  >
                    <RefreshCw size={14} />
                    <span>Reset All Filters</span>
                  </button>
                </motion.div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-9 h-9 rounded-full bg-white text-[#0F3D2E] border border-gray-200 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-sanchari-gold hover:text-white transition-all shadow-sm"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                        currentPage === page
                          ? "bg-[#0F3D2E] text-white shadow-md"
                          : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-100"
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="w-9 h-9 rounded-full bg-white text-[#0F3D2E] border border-gray-200 flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed hover:bg-sanchari-gold hover:text-white transition-all shadow-sm"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}

            </div>

          </div>

        </section>

        {/* 3. Call to Action Banner */}
        <CtaBanner />

      </main>

      {/* Footer */}
      <Footer />

      {/* Floating WhatsApp & Scroll Progress Widgets */}
      <FloatingWidgets />

      {/* Quick View Modal */}
      <TripQuickViewModal
        trip={selectedQuickViewTrip}
        onClose={() => setSelectedQuickViewTrip(null)}
      />

      {/* Mobile Drawer Filter Modal */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileFilterOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-white p-6 overflow-y-auto shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-4">
                <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">Filters</h3>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-1 text-gray-500 hover:text-black"
                >
                  <X size={20} />
                </button>
              </div>

              <TripFilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
