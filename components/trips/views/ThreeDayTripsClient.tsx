"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Eye, X, ChevronLeft, ChevronRight, AlertCircle, RefreshCw, Filter } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CtaBanner from "@/components/home/CtaBanner";
import TripCard from "@/components/ui/TripCard";
import TripFilterSidebar, { FilterState } from "@/components/trips/TripFilterSidebar";
import TripQuickViewModal from "@/components/trips/TripQuickViewModal";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { threeDayTrips } from "@/data/trips";
import { Trip } from "@/types/trip";

const initialFilters: FilterState = {
  regions: [],
  adventureTypes: [],
  maxPrice: 7000,
  selectedDays: "ALL",
  mealsOnly: false,
  transportOnly: false,
};

interface ThreeDayTripsClientProps {
  initialTrips?: Trip[];
}

export default function ThreeDayTripsClient({ initialTrips }: ThreeDayTripsClientProps) {
  const trips = initialTrips && initialTrips.length > 0 ? initialTrips : threeDayTrips;
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedQuickViewTrip, setSelectedQuickViewTrip] = useState<Trip | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "rating">("popular");
  const pageSize = 6;

  useEffect(() => {
    if (isMobileFilterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileFilterOpen]);

  const availableRegions = useMemo(() => Array.from(new Set(trips.map((t) => t.region))).sort(), [trips]);
  const availableAdventureTypes = useMemo(() => Array.from(new Set(trips.map((t) => t.adventureType))).sort(), [trips]);

  // Active Filter Count calculation
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.regions.length > 0) count += filters.regions.length;
    if (filters.adventureTypes.length > 0) count += filters.adventureTypes.length;
    if (filters.maxPrice < 7000) count += 1;
    if (filters.selectedDays !== "ALL") count += 1;
    if (filters.mealsOnly) count += 1;
    if (filters.transportOnly) count += 1;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  // Filter Logic
  const filteredTrips = useMemo(() => {
    return trips.filter((trip) => {
      // Region filter
      if (filters.regions.length > 0 && !filters.regions.includes(trip.region)) {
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

      // Duration filter
      if (filters.selectedDays !== "ALL") {
        if (filters.selectedDays === "one-day" && trip.category !== "one-day") return false;
        if (filters.selectedDays === "two-day" && trip.category !== "two-day") return false;
        if (filters.selectedDays === "three-day" && trip.category !== "three-day") return false;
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
  }, [trips, filters]);

  // Sort Logic (preserving all filters)
  const sortedTrips = useMemo(() => {
    const list = [...filteredTrips];
    if (sortBy === "price-asc") return list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") return list.sort((a, b) => b.price - a.price);
    if (sortBy === "rating") return list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [filteredTrips, sortBy]);

  // Pagination logic
  const totalPages = Math.ceil(sortedTrips.length / pageSize) || 1;
  const paginatedTrips = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedTrips.slice(start, start + pageSize);
  }, [sortedTrips, currentPage]);

  return (
    <div className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E]">
      
      {/* Sticky Top Navbar */}
      <Navbar />

      <main className="flex-grow pt-16 md:pt-28">
        
        {/* 1. Page Hero Banner (Responsive for both Mobile & Desktop, preserving 100% of Desktop treatment) */}
        <section className="relative pt-6 pb-6 sm:py-12 md:py-20 bg-[#0F3D2E] text-white overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-25">
            <Image
              src="/images/trips/three-day-dandeli-dudhsagar.jpeg"
              alt="Three Day Trips Expeditions"
              fill
              sizes="100vw"
              className="object-cover"
              priority
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-[#0F3D2E] via-[#0F3D2E]/90 to-[#0F3D2E]/70 md:to-transparent z-10" />

          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="max-w-3xl"
            >
              <div className="hidden md:block mb-4">
                <Breadcrumb
                  items={[
                    { label: "Three Day Trips" },
                  ]}
                />
              </div>

              <div className="inline-flex items-center gap-2 bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] sm:text-xs md:text-sm font-semibold px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full mb-3 sm:mb-4">
                <Compass size={14} />
                <span>Three Days / Two Nights Extended Expeditions</span>
              </div>

              <h1 className="text-2xl sm:text-4xl md:text-6xl font-serif font-black tracking-tight text-white mb-2 sm:mb-4">
                Three Day Trips & Getaways
              </h1>

              <p className="text-white/80 text-xs sm:text-sm md:text-base leading-relaxed mb-2 sm:mb-6 max-w-2xl">
                Immerse yourself deeper with our three-day itineraries. Unwind on the beaches of Gokarna, ride rapids in Dandeli, and witness the thunder of Dudhsagar.
              </p>

              <div className="hidden sm:flex items-center gap-6 text-sm text-white/90">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
                  <span>AC Transport & Guide Included</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4AF37]" />
                  <span>Curated Water Sports & Safaris</span>
                </div>
              </div>
            </motion.div>

            {/* Mobile Controls Strip (Integrated over Sanchari branded banner on mobile) */}
            <div className="md:hidden mt-4 pt-3 border-t border-white/15">
              <div className="flex items-center justify-between gap-2.5">
                <span className="text-gray-300 font-medium text-[11px]">
                  {sortedTrips.length} {sortedTrips.length === 1 ? "Trip" : "Trips"} Available
                </span>

                <div className="flex items-center gap-2">
                  {/* Filter Button */}
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3.5 py-1.5 rounded-full shadow-xs active:scale-95 transition-transform cursor-pointer shrink-0"
                    aria-label="Open filters"
                  >
                    <Filter size={12} />
                    <span>FILTER</span>
                    {activeFilterCount > 0 && (
                      <span className="bg-[#0F3D2E] text-sanchari-gold text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {activeFilterCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Mobile Sort Row */}
              <div className="flex items-center justify-end mt-2 pt-2 border-t border-white/10 text-xs">
                <div className="flex items-center gap-1.5">
                  <span className="text-gray-300 text-[10.5px] font-medium">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as "popular" | "price-asc" | "price-desc" | "rating");
                      setCurrentPage(1);
                    }}
                    aria-label="Sort Three Day Trips"
                    className="bg-[#0A261D] text-sanchari-gold text-[11px] font-semibold px-2 py-1 rounded-lg border border-sanchari-gold/30 focus:outline-none focus:ring-1 focus:ring-sanchari-gold shadow-2xs"
                  >
                    <option value="popular">Popular</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="rating">Top Rated</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Main Catalog Grid with Sidebar */}
        <section className="relative py-4 md:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <BackgroundWatermark />

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
            
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block lg:col-span-1 sticky top-28 z-20">
              <TripFilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                availableRegions={availableRegions}
                availableAdventureTypes={availableAdventureTypes}
                minPrice={5000}
                maxPriceLimit={7000}
                showDaysFilter={false}
              />
            </div>

            {/* Right Product Grid */}
            <div className="lg:col-span-3">
              
              {/* Desktop Bar: Results Count & Active Tags */}
              <div className="hidden lg:flex items-center justify-between mb-8 pb-4 border-b border-gray-200">
                <div>
                  <h2 className="text-xl font-serif font-bold text-[#0F3D2E]">
                    Available Three Day Expeditions
                  </h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Showing {filteredTrips.length} guaranteed multi-day departures
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 font-medium">Sort:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value as "popular" | "price-asc" | "price-desc" | "rating");
                        setCurrentPage(1);
                      }}
                      aria-label="Sort Three Day Trips"
                      className="bg-white text-[#0F3D2E] text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 cursor-pointer shadow-sm"
                    >
                      <option value="popular">Curated / Popular</option>
                      <option value="price-asc">Price: Low → High</option>
                      <option value="price-desc">Price: High → Low</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>

                  {activeFilterCount > 0 && (
                    <button
                      onClick={handleResetFilters}
                      className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 px-3 py-1.5 rounded-full transition-colors"
                    >
                      <RefreshCw size={12} />
                      <span>Clear {activeFilterCount} Filters</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Trips Grid: Single Column Mobile Catalogue */}
              {paginatedTrips.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
                  {paginatedTrips.map((trip) => (
                    <div key={trip.id} className="relative group">
                      <TripCard trip={trip} variant="catalogue" />
                      
                      {/* Quick View Button overlay on hover */}
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setSelectedQuickViewTrip(trip);
                        }}
                        className="hidden md:flex absolute top-4 left-4 z-20 bg-white/90 hover:bg-white text-[#0F3D2E] text-xs font-semibold px-3 py-1.5 rounded-full shadow-md backdrop-blur-sm items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      >
                        <Eye size={13} className="text-sanchari-gold" />
                        <span>Quick View</span>
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-sm max-w-md mx-auto my-12">
                  <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
                    <AlertCircle size={32} />
                  </div>
                  <h3 className="text-lg font-serif font-bold text-[#0F3D2E] mb-2">
                    No Trips Match Your Criteria
                  </h3>
                  <p className="text-xs text-gray-500 mb-6">
                    Try adjusting your filters or resetting them to discover more upcoming departures.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="bg-[#0F3D2E] text-white text-xs font-bold px-6 py-2.5 rounded-full hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors shadow-md"
                  >
                    Reset All Filters
                  </button>
                </div>
              )}

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="mt-12 pt-6 border-t border-gray-200 flex items-center justify-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  >
                    <ChevronLeft size={16} />
                  </button>

                  {Array.from({ length: totalPages }).map((_, idx) => {
                    const pageNumber = idx + 1;
                    const isActive = pageNumber === currentPage;
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`w-9 h-9 rounded-full text-xs font-bold transition-all ${
                          isActive
                            ? "bg-[#0F3D2E] text-white shadow-md scale-105"
                            : "border border-gray-200 text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="w-9 h-9 rounded-full border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 disabled:opacity-40 disabled:hover:bg-transparent transition-colors"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}

            </div>
          </div>
        </section>

        {/* 3. Bottom CTA Banner */}
        <CtaBanner />

      </main>

      {/* Floating Action Buttons */}
      <FloatingWidgets />

      {/* Sticky Footer */}
      <Footer />

      {/* Quick View Modal */}
      {selectedQuickViewTrip && (
        <TripQuickViewModal
          trip={selectedQuickViewTrip}
          onClose={() => setSelectedQuickViewTrip(null)}
        />
      )}

      {/* Mobile Filters Slide-over Drawer */}
      <AnimatePresence>
        {isMobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileFilterOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col justify-between overflow-y-auto z-10"
            >
              <div className="p-4 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-20">
                <div className="flex items-center gap-2">
                  <span className="font-serif font-bold text-[#0F3D2E]">Filters</span>
                  {activeFilterCount > 0 && (
                    <span className="bg-sanchari-gold/20 text-[#0F3D2E] text-xs font-bold px-2 py-0.5 rounded-full">
                      {activeFilterCount}
                    </span>
                  )}
                </div>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="p-2 text-gray-400 hover:text-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="p-4 flex-grow">
                <TripFilterSidebar
                  filters={filters}
                  onFilterChange={setFilters}
                  onReset={handleResetFilters}
                  activeFilterCount={activeFilterCount}
                  availableRegions={availableRegions}
                  availableAdventureTypes={availableAdventureTypes}
                  minPrice={5000}
                  maxPriceLimit={7000}
                  showDaysFilter={false}
                />
              </div>

              <div className="p-4 border-t border-gray-100 bg-gray-50 flex gap-3 sticky bottom-0">
                <button
                  onClick={handleResetFilters}
                  className="flex-1 py-3 border border-gray-200 rounded-full text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Reset
                </button>
                <button
                  onClick={() => setIsMobileFilterOpen(false)}
                  className="flex-1 py-3 bg-[#0F3D2E] text-white rounded-full text-xs font-bold hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors shadow-md"
                >
                  Apply Filters
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
