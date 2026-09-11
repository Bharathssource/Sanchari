"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Eye, X, ChevronLeft, ChevronRight, AlertCircle, RefreshCw } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CtaBanner from "@/components/home/CtaBanner";
import TripCard from "@/components/ui/TripCard";
import TripFilterSidebar, { FilterState } from "@/components/trips/TripFilterSidebar";
import TripQuickViewModal from "@/components/trips/TripQuickViewModal";
import BackgroundWatermark from "@/components/ui/BackgroundWatermark";
import { searchTrips } from "@/lib/search";
import { allTrips } from "@/data/trips";
import { Trip } from "@/types/trip";

const initialFilters: FilterState = {
  regions: [],
  adventureTypes: [],
  maxPrice: 6500,
  selectedDays: "ALL",
  mealsOnly: false,
  transportOnly: false,
};

function formatFilterDateLabel(dateStr: string) {
  if (!dateStr) return "";
  const lower = dateStr.toLowerCase();
  if (lower === "friday") return "Friday Departures";
  if (lower === "saturday") return "Saturday Departures";
  if (lower === "sunday") return "Sunday Departures";
  if (lower === "three-day") return "Three Days";
  if (lower === "weekend") return "Any Weekend";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return dateStr;
  }
}

function SearchResultsContent({ initialTrips }: { initialTrips?: Trip[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const dateParam = searchParams.get("date") || "";
  const travelersParam = searchParams.get("travelers") || "";
  const travelersCount = travelersParam ? parseInt(travelersParam, 10) : 0;

  const trips = initialTrips && initialTrips.length > 0 ? initialTrips : allTrips;

  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [selectedQuickViewTrip, setSelectedQuickViewTrip] = useState<Trip | null>(null);
  const [isMobileFilterOpen, setIsMobileFilterOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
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

  // Search Results
  const baseSearchResults = useMemo(() => {
    if (!query.trim()) return trips;
    return searchTrips(query, trips);
  }, [query, trips]);

  // Filter Logic
  const filteredTrips = useMemo(() => {
    return baseSearchResults.filter((trip) => {
      // Departure day/date filter
      if (dateParam) {
        const dLower = dateParam.toLowerCase();
        if (dLower === "friday") {
          const isFriday =
            trip.category === "two-day" ||
            trip.category === "sunrise" ||
            trip.startingDay?.toLowerCase() === "friday";
          if (!isFriday) return false;
        } else if (dLower === "saturday") {
          const isSaturday =
            trip.category === "one-day" ||
            trip.category === "sunrise";
          if (!isSaturday) return false;
        } else if (dLower === "sunday") {
          const isSunday = trip.category === "one-day";
          if (!isSunday) return false;
        } else if (dLower === "three-day") {
          const isThreeDay =
            trip.category === "three-day" ||
            trip.duration.toLowerCase().includes("3 day");
          if (!isThreeDay) return false;
        } else if (dLower === "weekend") {
          // Weekend departures: all 23 packages operate weekend schedules
        } else {
          // Specific custom date (YYYY-MM-DD)
          try {
            const parsed = new Date(dateParam + "T00:00:00");
            const dow = parsed.getDay(); // 0: Sun, 4: Thu, 5: Fri, 6: Sat
            if (dow === 5) {
              if (trip.category !== "two-day" && trip.category !== "sunrise" && trip.startingDay?.toLowerCase() !== "friday") return false;
            } else if (dow === 6) {
              if (trip.category !== "one-day" && trip.category !== "sunrise") return false;
            } else if (dow === 0) {
              if (trip.category !== "one-day") return false;
            } else if (dow === 4) {
              if (trip.category !== "three-day") return false;
            }
          } catch {
            // ignore invalid date string
          }
        }
      }

      // Travelers capacity filter
      if (travelersCount > 0 && trip.seatsLeft !== undefined && trip.seatsLeft < travelersCount) {
        return false;
      }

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
        if (filters.selectedDays === "one-day" && trip.category !== "one-day" && trip.category !== "sunrise") return false;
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
  }, [baseSearchResults, filters, travelersCount, dateParam]);

  const clearDateFilter = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("date");
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
  };

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (dateParam) count += 1;
    if (filters.regions.length > 0) count += filters.regions.length;
    if (filters.adventureTypes.length > 0) count += filters.adventureTypes.length;
    if (filters.maxPrice < 6500) count += 1;
    if (filters.selectedDays !== "ALL") count += 1;
    return count;
  }, [filters, dateParam]);

  const handleResetFilters = () => {
    setFilters(initialFilters);
    if (dateParam) {
      clearDateFilter();
    }
  };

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
              src="/images/hero/hero-expedition-8k.jpg"
              alt="Global Search Sanchari"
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
                <Search size={14} />
                <span>Global Smart Search</span>
              </div>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight mb-3">
                {query ? `Search Results for "${query}"` : "Explore All Adventures"}
              </h1>
              <p className="text-sm md:text-base text-gray-200 font-medium leading-relaxed">
                Found {filteredTrips.length} packages matching your search preferences.
              </p>
              {(query || dateParam || travelersParam) && (
                <div className="flex flex-wrap items-center gap-2 mt-4">
                  {query && (
                    <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">
                      Query: &ldquo;{query}&rdquo;
                    </span>
                  )}
                  {dateParam && (
                    <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
                      <span>Departure: {formatFilterDateLabel(dateParam)}</span>
                      <button
                        type="button"
                        onClick={clearDateFilter}
                        className="text-white/70 hover:text-white transition-colors cursor-pointer ml-0.5"
                        aria-label="Remove departure filter"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  )}
                  {travelersParam && (
                    <span className="bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs px-3 py-1 rounded-full font-medium">
                      {travelersParam} {parseInt(travelersParam, 10) === 1 ? "Traveler" : "Travelers"}
                    </span>
                  )}
                </div>
              )}
            </motion.div>
          </div>
        </section>

        {/* 2. Main Content Container */}
        <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <BackgroundWatermark />

          {/* Breadcrumb Navigation */}
          <div className="mb-6 relative z-10">
            <Breadcrumb items={[{ label: `Search: "${query || "All"}"` }]} />
          </div>

          <div className="flex items-center justify-between mb-8 relative z-10">
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#0F3D2E]">
              {query ? `Results (${filteredTrips.length})` : "All Trips"}
            </h2>
            <button
              onClick={() => setIsMobileFilterOpen(true)}
              className="lg:hidden text-xs font-bold bg-[#0F3D2E] text-white px-4 py-2 rounded-full flex items-center gap-1.5"
            >
              Filters
            </button>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start relative z-10">
            
            {/* Desktop Left Filter Sidebar */}
            <div className="hidden lg:block lg:col-span-1">
              <TripFilterSidebar
                filters={filters}
                onFilterChange={setFilters}
                onReset={handleResetFilters}
                activeFilterCount={activeFilterCount}
                minPrice={1000}
                maxPriceLimit={6500}
              />
            </div>

            {/* Right Trip Grid & Pagination */}
            <div className="lg:col-span-3">
              
              {/* Active Filter Chips Bar */}
              {activeFilterCount > 0 && (
                <div className="flex flex-wrap items-center gap-2 mb-6">
                  <span className="text-xs text-gray-500 font-medium mr-1">Active Filters:</span>
                  {dateParam && (
                    <span className="bg-sanchari-gold/20 text-[#0F3D2E] text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1 border border-sanchari-gold/30">
                      Departure: {formatFilterDateLabel(dateParam)}
                      <button type="button" onClick={clearDateFilter} className="hover:text-red-600 transition-colors cursor-pointer" aria-label="Remove departure filter">
                        <X size={12} />
                      </button>
                    </span>
                  )}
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

              {/* Trip Grid */}
              {paginatedTrips.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6 lg:gap-8">
                  {paginatedTrips.map((trip) => (
                    <div key={trip.id} className="relative group flex flex-col h-full">
                      <TripCard trip={trip} />
                      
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
                  <h3 className="text-xl font-serif font-bold text-[#0F3D2E]">No Matching Trips Found</h3>
                  <p className="text-xs md:text-sm text-gray-500 max-w-md">
                    We couldn&apos;t find any adventures matching &quot;{query}&quot;. Try exploring our popular packages below or resetting filters.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-6 py-3 rounded-full transition-colors flex items-center gap-2 cursor-pointer"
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
                minPrice={1000}
                maxPriceLimit={6500}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

interface SearchClientProps {
  initialTrips?: Trip[];
}

export default function SearchClient({ initialTrips }: SearchClientProps) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-sanchari-bg flex items-center justify-center text-[#0F3D2E] font-bold">Loading search results...</div>}>
      <SearchResultsContent initialTrips={initialTrips} />
    </Suspense>
  );
}
