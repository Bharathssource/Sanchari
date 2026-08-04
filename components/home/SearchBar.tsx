"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Compass, Search, Star, Clock, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { searchTrips } from "@/lib/search";

const POPULAR_SEARCHES = ["Coorg", "Gokarna", "Munnar", "Sunrise Trek", "Camping", "Waterfalls"];

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Search Results
  const results = useMemo(() => {
    return searchTrips(query).slice(0, 5);
  }, [query]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (searchQuery?: string) => {
    const q = searchQuery || query;
    if (q.trim()) {
      setIsOpen(false);
      router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < results.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : results.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && results[selectedIndex]) {
        const trip = results[selectedIndex];
        const detailUrl = trip.category === "one-day" ? `/one-day-trips/${trip.slug}` : `/two-day-trips/${trip.slug}`;
        setIsOpen(false);
        router.push(detailUrl);
      } else {
        handleSearchSubmit();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="w-full max-w-6xl mx-auto px-4 sm:px-6 -mt-10 md:-mt-14 relative z-30">
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.65, type: "spring", stiffness: 90, damping: 15 }}
        whileHover={{ boxShadow: "0 20px 50px rgba(15, 61, 46, 0.15)" }}
        className="bg-white rounded-2xl md:rounded-full shadow-[0_15px_45px_rgba(15,61,46,0.1)] p-3 md:p-3.5 border border-gray-100/90 flex flex-col md:flex-row items-center justify-between gap-2 transition-all duration-300 relative"
      >
        
        {/* Search Input Bar */}
        <div className="w-full flex flex-col md:flex-row items-center gap-3 px-4 py-2 flex-1">
          <div className="p-2 rounded-full bg-sanchari-bg text-[#0F3D2E]">
            <Search size={20} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col text-left w-full">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Search Destinations & Treks</span>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                setSelectedIndex(-1);
              }}
              onFocus={() => setIsOpen(true)}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Coorg, Gokarna, Sunrise Trek, Waterfalls, Camping..."
              className="w-full text-xs md:text-sm font-bold text-[#0F3D2E] placeholder:text-gray-400 outline-none bg-transparent"
            />
          </div>
        </div>

        {/* Search CTA Button */}
        <div className="w-full md:w-auto shrink-0 pt-2 md:pt-0">
          <motion.button 
            whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(212,175,55,0.5)" }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleSearchSubmit()}
            className="w-full md:w-auto bg-[#D4AF37] hover:bg-[#B89628] text-[#0F3D2E] font-bold px-7 py-3.5 rounded-xl md:rounded-full flex items-center justify-center gap-2 text-sm md:text-base transition-all duration-300 shadow-md cursor-pointer"
          >
            <Search size={18} strokeWidth={2.5} />
            <span>Search Trips</span>
          </motion.button>
        </div>

        {/* Live Autocomplete Search Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-full mt-3 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-50 p-4 text-left"
            >
              {query.trim().length > 0 ? (
                <div>
                  <div className="flex items-center justify-between px-3 pb-2 mb-2 border-b border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-wider">
                    <span>Matches ({results.length})</span>
                    <span>Press Enter to View All</span>
                  </div>

                  {results.length > 0 ? (
                    <div className="space-y-2">
                      {results.map((trip, idx) => {
                        const detailUrl = trip.category === "one-day" ? `/one-day-trips/${trip.slug}` : `/two-day-trips/${trip.slug}`;
                        const isSelected = idx === selectedIndex;
                        return (
                          <Link
                            key={trip.id}
                            href={detailUrl}
                            onClick={() => setIsOpen(false)}
                            className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                              isSelected ? "bg-sanchari-gold/20 text-[#0F3D2E]" : "hover:bg-gray-50 text-[#0F3D2E]"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0">
                                <Image
                                  src={trip.image}
                                  alt={trip.title}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold font-serif line-clamp-1">{trip.title}</h4>
                                <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                                  <span className="flex items-center gap-1">
                                    <MapPin size={10} className="text-sanchari-gold" /> {trip.location}
                                  </span>
                                  <span>•</span>
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} /> {trip.duration}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <span className="text-xs font-bold text-[#0F3D2E] block">₹{trip.price.toLocaleString()}</span>
                              <span className="text-[10px] text-amber-600 font-bold flex items-center justify-end gap-0.5">
                                <Star size={10} fill="currentColor" /> {trip.rating}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-6 text-center text-xs text-gray-500">
                      No trips found for &quot;{query}&quot;. Press Enter to search all packages.
                    </div>
                  )}
                </div>
              ) : (
                /* Popular Searches Suggestion Chips */
                <div>
                  <div className="flex items-center gap-1.5 text-xs text-[#0F3D2E] font-bold uppercase tracking-wider px-2 mb-3">
                    <Sparkles size={14} className="text-sanchari-gold" />
                    <span>Popular Searches</span>
                  </div>

                  <div className="flex flex-wrap gap-2 px-2 pb-2">
                    {POPULAR_SEARCHES.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          setQuery(term);
                          handleSearchSubmit(term);
                        }}
                        className="text-xs font-bold bg-sanchari-bg hover:bg-[#0F3D2E] hover:text-white text-[#0F3D2E] px-4 py-2 rounded-full transition-all border border-gray-200/60 flex items-center gap-1.5 cursor-pointer"
                      >
                        <Compass size={12} />
                        <span>{term}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
