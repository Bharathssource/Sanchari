"use client";

import { useState, useMemo, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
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
import { allOneDayTrips, spiritualTrips } from "@/data/trips";
import { Trip } from "@/types/trip";

const initialFilters: FilterState = {
  regions: [],
  adventureTypes: [],
  maxPrice: 2000,
  selectedDays: "ALL",
  mealsOnly: false,
  transportOnly: false,
};

interface OneDayTripsClientProps {
  initialTrips?: Trip[];
  mode?: "all-one-day" | "spiritual-dedicated";
}

export default function OneDayTripsClient({
  initialTrips,
  mode = "all-one-day",
}: OneDayTripsClientProps) {
  const isDedicatedSpiritual = mode === "spiritual-dedicated";
  const trips = initialTrips && initialTrips.length > 0
    ? initialTrips
    : (isDedicatedSpiritual ? spiritualTrips : allOneDayTrips);

  const standardTrips = useMemo(() => trips.filter((t) => !t.isSpiritual), [trips]);
  const spiritualTripsList = useMemo(() => trips.filter((t) => t.isSpiritual), [trips]);

  const [activeCategory, setActiveCategory] = useState<"all" | "standard" | "spiritual">(
    isDedicatedSpiritual ? "spiritual" : "all"
  );
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedQuickViewTrip, setSelectedQuickViewTrip] = useState<Trip | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<"popular" | "price-asc" | "price-desc" | "rating">("popular");
  const pageSize = 12;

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
    if (filters.maxPrice < 2000) count += 1;
    if (filters.selectedDays !== "ALL") count += 1;
    if (filters.mealsOnly) count += 1;
    if (filters.transportOnly) count += 1;
    return count;
  }, [filters]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const sourceTrips = useMemo(() => {
    if (isDedicatedSpiritual) return trips;
    if (activeCategory === "standard") return standardTrips;
    if (activeCategory === "spiritual") return spiritualTripsList;
    return trips;
  }, [isDedicatedSpiritual, activeCategory, standardTrips, spiritualTripsList, trips]);

  // Filter Logic
  const filteredTrips = useMemo(() => {
    return sourceTrips.filter((trip) => {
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
  }, [sourceTrips, filters]);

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
              src={isDedicatedSpiritual ? "/images/trips/spiritual-kotilingeshwara.jpeg" : "/images/trips/one-day-hogenakkal-falls.jpeg"}
              alt={isDedicatedSpiritual ? "Spiritual One Day Trips Sacred Sanctuary" : "One Day Trips Wilderness"}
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
              className="max-w-2xl"
            >
              <div className="inline-flex items-center gap-2 bg-[#D4AF37]/20 text-sanchari-gold text-[11px] sm:text-xs md:text-sm font-semibold px-3.5 py-1 sm:px-4 sm:py-1.5 rounded-full mb-3 sm:mb-4 border border-[#D4AF37]/30">
                <Compass size={14} className="shrink-0" />
                <span>{isDedicatedSpiritual ? "Sacred Temple Architecture & Heritage Trails" : "Escapes in 24 Hours"}</span>
              </div>
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-black tracking-tight leading-[1.15] mb-2 sm:mb-3 break-words">
                {isDedicatedSpiritual ? "Spiritual One Day Trips Packages" : "One Day Trips Packages"}
              </h1>
              <p className="text-xs sm:text-sm md:text-base text-gray-200 font-medium leading-relaxed">
                {isDedicatedSpiritual
                  ? "Discover sacred temple architecture, divine sanctuaries, and tranquil pilgrimage day trails starting from Bengaluru."
                  : "Discover handpicked sunrise treks, waterfall expeditions, and heritage getaways starting from Bengaluru."}
              </p>
            </motion.div>

            {/* Mobile Controls Strip (Integrated over Sanchari branded banner on mobile) */}
            <div className="md:hidden mt-4 pt-3 border-t border-white/15">
              {/* Row 1: Full-Width Horizontally Scrollable Category Toggle Pills */}
              <div className="w-full overflow-x-auto hide-scrollbar pb-1.5 pt-0.5 -mx-4 px-4 sm:mx-0 sm:px-0">
                <div className="flex items-center gap-2 min-w-max">
                  {isDedicatedSpiritual ? (
                    <>
                      <span className="text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 bg-sanchari-gold text-[#0F3D2E] shadow-2xs">
                        Spiritual ({trips.length})
                      </span>
                      <Link
                        href="/one-day-trips"
                        className="text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 whitespace-nowrap bg-white/15 text-white border border-white/20 hover:bg-white/25 transition-all inline-flex items-center gap-1"
                      >
                        <span>← All One Day Trips</span>
                      </Link>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        data-filter-tab="all"
                        onClick={() => { setActiveCategory("all"); setCurrentPage(1); }}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-all ${
                          activeCategory === "all"
                            ? "bg-sanchari-gold text-[#0F3D2E] shadow-2xs"
                            : "bg-white/15 text-white border border-white/20 hover:bg-white/25"
                        }`}
                      >
                        All ({trips.length})
                      </button>
                      <button
                        type="button"
                        data-filter-tab="standard"
                        onClick={() => { setActiveCategory("standard"); setCurrentPage(1); }}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-all ${
                          activeCategory === "standard"
                            ? "bg-sanchari-gold text-[#0F3D2E] shadow-2xs"
                            : "bg-white/15 text-white border border-white/20 hover:bg-white/25"
                        }`}
                      >
                        One Day ({standardTrips.length})
                      </button>
                      <button
                        type="button"
                        data-filter-tab="spiritual"
                        onClick={() => { setActiveCategory("spiritual"); setCurrentPage(1); }}
                        className={`text-xs font-bold px-3.5 py-1.5 rounded-full shrink-0 whitespace-nowrap transition-all ${
                          activeCategory === "spiritual"
                            ? "bg-sanchari-gold text-[#0F3D2E] shadow-2xs"
                            : "bg-white/15 text-white border border-white/20 hover:bg-white/25"
                        }`}
                      >
                        Spiritual ({spiritualTripsList.length})
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Row 2: Action Row (Filter button, Result count, Sort control) */}
              <div className="flex items-center justify-between gap-2 mt-2 pt-2.5 border-t border-white/15 text-xs">
                {/* Left: Filter button + Result Count */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setIsMobileFilterOpen(true)}
                    className="inline-flex items-center gap-1.5 bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3 py-1.5 rounded-full shadow-xs active:scale-95 transition-transform cursor-pointer shrink-0"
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
                  <span className="text-gray-300 font-medium text-[11px] truncate">
                    {sortedTrips.length} {sortedTrips.length === 1 ? "Trip" : "Trips"}
                  </span>
                </div>

                {/* Right: Sort Control */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-gray-300 text-[11px] font-medium hidden xs:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as "popular" | "price-asc" | "price-desc" | "rating");
                      setCurrentPage(1);
                    }}
                    aria-label="Sort One Day Trips"
                    className="bg-[#0A261D] text-sanchari-gold text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-sanchari-gold/30 focus:outline-none focus:ring-1 focus:ring-sanchari-gold shadow-2xs cursor-pointer"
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

        {/* 2. Main Content Container */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 md:py-12">
          {/* Faded Heritage Landscape Watermark */}
          <BackgroundWatermark />

          {/* Breadcrumb Navigation (Desktop Only) */}
          <div className="hidden md:block mb-6 relative z-10">
            <Breadcrumb
              items={
                isDedicatedSpiritual
                  ? [
                      { label: "One Day Trips Packages", href: "/one-day-trips" },
                      { label: "Spiritual One Day Trips Packages" },
                    ]
                  : [{ label: "One Day Trips Packages" }]
              }
            />
          </div>

          <div className="flex items-center justify-between mb-6 md:mb-8 relative z-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-serif font-bold text-[#0F3D2E] leading-tight break-words">
              {isDedicatedSpiritual ? "Spiritual One Day Trips Packages" : "One Day Trips Packages"}
            </h2>
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="hidden sm:flex lg:hidden text-xs font-bold bg-[#0F3D2E] text-white px-4 py-2 rounded-full items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Filter size={13} />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="bg-sanchari-gold text-[#0F3D2E] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Main 2-Column Grid (Reference Layout: Left Filter + Right 2 Cards Per Row) */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start relative z-10">
            
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block lg:col-span-1">
              <TripFilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                availableRegions={availableRegions}
                availableAdventureTypes={availableAdventureTypes}
                minPrice={1000}
                maxPriceLimit={2000}
                showDaysFilter={false}
              />
            </div>

            {/* Right Trip Grid & Pagination (EXACTLY TWO CARDS PER ROW MATCHING REFERENCE) */}
            <div className="lg:col-span-3">
              
              {/* Category Segment Tabs (Desktop Only) */}
              <div className="hidden md:flex flex-wrap items-center gap-2.5 mb-6">
                {isDedicatedSpiritual ? (
                  <>
                    <div className="bg-[#0F3D2E] text-white text-xs font-bold px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm">
                      <span>Spiritual One Day Trips</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold bg-sanchari-gold text-[#0F3D2E]">
                        {trips.length}
                      </span>
                    </div>

                    <Link
                      href="/one-day-trips"
                      className="text-xs font-bold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 bg-white text-gray-700 border border-gray-200 hover:border-[#0F3D2E]"
                    >
                      <span>← All Day Escapes (8)</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      data-filter-tab="all"
                      onClick={() => { setActiveCategory("all"); setCurrentPage(1); }}
                      className={`text-xs font-bold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 ${
                        activeCategory === "all"
                          ? "bg-[#0F3D2E] text-white shadow-sm"
                          : "bg-white text-gray-700 border border-gray-200 hover:border-[#0F3D2E]"
                      }`}
                    >
                      <span>All Day Escapes</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        activeCategory === "all" ? "bg-sanchari-gold text-[#0F3D2E]" : "bg-gray-100 text-gray-600"
                      }`}>
                        {trips.length}
                      </span>
                    </button>

                    <button
                      data-filter-tab="standard"
                      onClick={() => { setActiveCategory("standard"); setCurrentPage(1); }}
                      className={`text-xs font-bold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 ${
                        activeCategory === "standard"
                          ? "bg-[#0F3D2E] text-white shadow-sm"
                          : "bg-white text-gray-700 border border-gray-200 hover:border-[#0F3D2E]"
                      }`}
                    >
                      <span>One Day Trips</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        activeCategory === "standard" ? "bg-sanchari-gold text-[#0F3D2E]" : "bg-gray-100 text-gray-600"
                      }`}>
                        {standardTrips.length}
                      </span>
                    </button>

                    <button
                      data-filter-tab="spiritual"
                      onClick={() => { setActiveCategory("spiritual"); setCurrentPage(1); }}
                      className={`text-xs font-bold px-4 py-2 rounded-full transition-all flex items-center gap-1.5 ${
                        activeCategory === "spiritual"
                          ? "bg-[#0F3D2E] text-white shadow-sm"
                          : "bg-white text-gray-700 border border-gray-200 hover:border-[#0F3D2E]"
                      }`}
                    >
                      <span>Spiritual One Day Trips</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                        activeCategory === "spiritual" ? "bg-sanchari-gold text-[#0F3D2E]" : "bg-gray-100 text-gray-600"
                      }`}>
                        {spiritualTripsList.length}
                      </span>
                    </button>
                  </>
                )}

                {/* Sort Selector Dropdown */}
                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-medium hidden sm:inline">Sort:</span>
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as "popular" | "price-asc" | "price-desc" | "rating");
                      setCurrentPage(1);
                    }}
                    aria-label="Sort One Day Trips"
                    className="bg-white text-[#0F3D2E] text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 cursor-pointer shadow-sm"
                  >
                    <option value="popular">Curated / Popular</option>
                    <option value="price-asc">Price: Low → High</option>
                    <option value="price-desc">Price: High → Low</option>
                    <option value="rating">Highest Rated</option>
                  </select>
                </div>
              </div>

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
                  <button
                    onClick={handleResetFilters}
                    className="text-xs text-red-600 font-bold hover:underline ml-2"
                  >
                    Clear All
                  </button>
                </div>
              )}

              {/* Trip Grid: Single Column Mobile Catalogue */}
              {paginatedTrips.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
                  {paginatedTrips.map((trip) => (
                    <div key={trip.id} className="relative group flex flex-col h-full">
                      <TripCard trip={trip} variant="catalogue" />
                      
                      {/* Quick View Button (Desktop & Tablet) */}
                      <button
                        onClick={() => setSelectedQuickViewTrip(trip)}
                        className="hidden sm:flex mt-2 w-full py-2 bg-gray-100 hover:bg-[#0F3D2E] text-[#0F3D2E] hover:text-white text-xs font-bold rounded-xl transition-all duration-300 items-center justify-center gap-1 shadow-sm cursor-pointer"
                      >
                        <Eye size={13} className="sm:w-3.5 sm:h-3.5" />
                        <span>Quick View</span>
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
                    We couldn&apos;t find any one-day trips matching your selected filters. Try resetting filters to explore all available trips.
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
                availableRegions={availableRegions}
                availableAdventureTypes={availableAdventureTypes}
                minPrice={1000}
                maxPriceLimit={2000}
                showDaysFilter={false}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
