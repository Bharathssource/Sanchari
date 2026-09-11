"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  MapPin,
  Compass,
  Search,
  Clock,
  Sparkles,
  History,
  ArrowRight,
  X,
  Calendar,
  Users,
  Plus,
  Minus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { searchAll } from "@/lib/search";

const POPULAR_SEARCHES = ["Coorg", "Gokarna", "Munnar", "Sunrise Trek", "Camping", "Waterfalls", "Beach Trek", "Hampi"];

const getUpcomingWeekendDates = () => {
  const today = new Date();
  const day = today.getDay();
  // Weekend departures for SANCHARI start from Friday evening
  const daysUntilFriday = (5 - day + 7) % 7 || 7;
  const thisFriday = new Date(today);
  thisFriday.setDate(today.getDate() + daysUntilFriday);

  const nextFriday = new Date(thisFriday);
  nextFriday.setDate(thisFriday.getDate() + 7);

  const format = (d: Date) => d.toISOString().split("T")[0];
  return {
    thisWeekend: format(thisFriday),
    nextWeekend: format(nextFriday),
    todayStr: format(today),
  };
};

function formatDateDisplay(dateStr: string) {
  if (!dateStr) return "Any Weekend";
  const lower = dateStr.toLowerCase();
  if (lower === "friday") return "Friday Departure";
  if (lower === "saturday") return "Saturday Departure";
  if (lower === "sunday") return "Sunday Departure";
  if (lower === "three-day") return "Three Days";
  if (lower === "weekend") return "Any Weekend";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return dateStr;
  }
}

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState("");
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [travelers, setTravelers] = useState(1);
  const [isTravelersOpen, setIsTravelersOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const weekendDates = useMemo(() => getUpcomingWeekendDates(), []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("sanchari_recent_searches");
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Save recent search
  const saveRecentSearch = (term: string) => {
    if (!term || !term.trim()) return;
    const cleanTerm = term.trim();
    try {
      const updated = [cleanTerm, ...recentSearches.filter((s) => s.toLowerCase() !== cleanTerm.toLowerCase())].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem("sanchari_recent_searches", JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save recent search", e);
    }
  };

  const clearRecentSearches = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRecentSearches([]);
    localStorage.removeItem("sanchari_recent_searches");
  };

  // Search Results
  const searchResults = useMemo(() => {
    return searchAll(query);
  }, [query]);

  const flatResultItems = useMemo(() => {
    const items: { type: "trip" | "destination" | "category"; url: string; title: string }[] = [];
    searchResults.trips.forEach((t) =>
      items.push({
        type: "trip",
        url:
          t.category === "three-day"
            ? `/three-day-trips/${t.slug}`
            : t.category === "two-day"
            ? `/two-day-trips/${t.slug}`
            : t.category === "sunrise"
            ? `/sunrise-treks/${t.slug}`
            : `/one-day-trips/${t.slug}`,
        title: t.title,
      })
    );
    searchResults.destinations.forEach((d) =>
      items.push({
        type: "destination",
        url: `/destinations/${d.slug}`,
        title: d.title,
      })
    );
    searchResults.categories.forEach((c) =>
      items.push({
        type: "category",
        url: c.href,
        title: c.title,
      })
    );
    return items;
  }, [searchResults]);

  // Click outside listener
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setIsDateOpen(false);
        setIsTravelersOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearchSubmit = (searchQuery?: string) => {
    const q = searchQuery !== undefined ? searchQuery : query;
    const params = new URLSearchParams();
    if (q.trim()) {
      saveRecentSearch(q.trim());
      params.set("q", q.trim());
    }
    if (selectedDate) {
      params.set("date", selectedDate);
    }
    if (travelers > 1) {
      params.set("travelers", travelers.toString());
    }
    setIsOpen(false);
    setIsDateOpen(false);
    setIsTravelersOpen(false);
    const queryString = params.toString();
    router.push(queryString ? `/search?${queryString}` : "/search");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < flatResultItems.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : flatResultItems.length - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selectedIndex >= 0 && flatResultItems[selectedIndex]) {
        const item = flatResultItems[selectedIndex];
        saveRecentSearch(query);
        setIsOpen(false);
        router.push(item.url);
      } else {
        handleSearchSubmit();
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setIsDateOpen(false);
      setIsTravelersOpen(false);
    }
  };

  // Helper for text highlighting
  const renderHighlightedText = (text: string, highlight: string) => {
    if (!highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <mark key={i} className="bg-sanchari-gold/30 text-[#0F3D2E] font-extrabold px-0.5 rounded">
              {part}
            </mark>
          ) : (
            part
          )
        )}
      </span>
    );
  };

  return (
    <div
      ref={containerRef}
      className="w-full max-w-5xl mx-auto px-2 sm:px-4 relative z-30"
    >
      {/* Luxury Integrated Floating Booking / Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="bg-white/95 sm:bg-white/90 sm:backdrop-blur-md rounded-2xl md:rounded-full shadow-[0_20px_50px_rgba(0,0,0,0.35)] hover:shadow-[0_24px_60px_rgba(0,0,0,0.45)] p-2 sm:p-2.5 md:p-3 border border-white/50 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-2 md:gap-0 transition-all duration-500 relative"
      >
        {/* Segment 1: Destination Search Input */}
        <div className="flex items-center gap-3 px-3 sm:px-4 py-2 flex-1 relative min-w-0">
          <div className="p-2 rounded-full bg-sanchari-bg text-[#0F3D2E] shrink-0">
            <Search size={18} strokeWidth={2.5} />
          </div>
          <div className="flex flex-col text-left w-full min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Destination</span>
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
                setIsDateOpen(false);
                setIsTravelersOpen(false);
                setSelectedIndex(-1);
              }}
              onFocus={() => {
                setIsOpen(true);
                setIsDateOpen(false);
                setIsTravelersOpen(false);
              }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Coorg, Gokarna, Munnar..."
              className="w-full text-xs md:text-sm font-bold text-[#0F3D2E] placeholder:text-gray-400 outline-none bg-transparent truncate"
            />
          </div>

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1 text-gray-400 hover:text-[#0F3D2E] transition-colors shrink-0"
              aria-label="Clear search input"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {/* Divider 1 */}
        <div className="hidden md:block w-px h-8 bg-gray-200 shrink-0" />

        {/* Segment 2: Departure Date Selection */}
        <div
          className="relative px-3 sm:px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-gray-50/80 rounded-xl md:rounded-none transition-colors shrink-0 md:w-48"
          onClick={() => {
            setIsDateOpen(!isDateOpen);
            setIsOpen(false);
            setIsTravelersOpen(false);
          }}
        >
          <div className="p-2 rounded-full bg-sanchari-bg text-[#0F3D2E] shrink-0">
            <Calendar size={18} strokeWidth={2.2} />
          </div>
          <div className="flex flex-col text-left min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Departure</span>
            <span className="text-xs md:text-sm font-bold text-[#0F3D2E] truncate">
              {formatDateDisplay(selectedDate)}
            </span>
          </div>
        </div>

        {/* Divider 2 */}
        <div className="hidden md:block w-px h-8 bg-gray-200 shrink-0" />

        {/* Segment 3: Traveller Selection */}
        <div
          className="relative px-3 sm:px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-gray-50/80 rounded-xl md:rounded-none transition-colors shrink-0 md:w-40"
          onClick={() => {
            setIsTravelersOpen(!isTravelersOpen);
            setIsOpen(false);
            setIsDateOpen(false);
          }}
        >
          <div className="p-2 rounded-full bg-sanchari-bg text-[#0F3D2E] shrink-0">
            <Users size={18} strokeWidth={2.2} />
          </div>
          <div className="flex flex-col text-left min-w-0">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Travellers</span>
            <span className="text-xs md:text-sm font-bold text-[#0F3D2E] truncate">
              {travelers} {travelers === 1 ? "Traveller" : "Travellers"}
            </span>
          </div>
        </div>

        {/* Segment 4: Search CTA Button */}
        <div className="w-full md:w-auto shrink-0 p-1">
          <motion.button
            whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(212,175,55,0.5)" }}
            whileTap={{ scale: 0.96 }}
            onClick={() => handleSearchSubmit()}
            className="w-full md:w-auto bg-[#0F3D2E] hover:bg-sanchari-gold text-sanchari-gold hover:text-[#0F3D2E] border border-sanchari-gold/35 font-bold px-6 sm:px-7 py-3 md:py-3.5 rounded-xl md:rounded-full flex items-center justify-center gap-2 text-sm md:text-base transition-all duration-300 shadow-md cursor-pointer whitespace-nowrap"
          >
            <Search size={18} strokeWidth={2.5} />
            <span>Search Trips</span>
          </motion.button>
        </div>

        {/* Popover: Date Picker */}
        <AnimatePresence>
          {isDateOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 mx-auto sm:left-auto sm:right-16 md:right-40 sm:mx-0 top-full mt-3 w-full max-w-[340px] sm:max-w-none sm:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 p-3.5 sm:p-4 z-50 text-left max-h-[85vh] overflow-y-auto overscroll-contain"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Popover Header */}
              <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-gray-100">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E] flex items-center gap-1.5 font-serif">
                  <Calendar size={14} className="text-sanchari-gold shrink-0" /> Select Departure Date
                </span>
                {selectedDate && (
                  <button
                    type="button"
                    onClick={() => setSelectedDate("")}
                    className="text-[11px] font-bold text-gray-400 hover:text-[#0F3D2E] transition-colors cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {/* 1. Day & Duration Filters */}
              <div className="mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                  Departure Day &amp; Duration
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate("friday");
                      setIsDateOpen(false);
                    }}
                    className={`text-left text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer ${
                      selectedDate === "friday"
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Friday</span>
                    {selectedDate === "friday" && (
                      <span className="text-[10px] text-sanchari-gold font-bold shrink-0 ml-1">Active</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate("saturday");
                      setIsDateOpen(false);
                    }}
                    className={`text-left text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer ${
                      selectedDate === "saturday"
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Saturday</span>
                    {selectedDate === "saturday" && (
                      <span className="text-[10px] text-sanchari-gold font-bold shrink-0 ml-1">Active</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate("sunday");
                      setIsDateOpen(false);
                    }}
                    className={`text-left text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer ${
                      selectedDate === "sunday"
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Sunday</span>
                    {selectedDate === "sunday" && (
                      <span className="text-[10px] text-sanchari-gold font-bold shrink-0 ml-1">Active</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate("three-day");
                      setIsDateOpen(false);
                    }}
                    className={`text-left text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer ${
                      selectedDate === "three-day"
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Three Days</span>
                    {selectedDate === "three-day" && (
                      <span className="text-[10px] text-sanchari-gold font-bold shrink-0 ml-1">Active</span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate("weekend");
                      setIsDateOpen(false);
                    }}
                    className={`col-span-2 text-left text-xs font-bold px-3 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer ${
                      selectedDate === "weekend"
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Any Weekend</span>
                    {selectedDate === "weekend" && (
                      <span className="text-[10px] text-sanchari-gold font-bold shrink-0 ml-1">Active</span>
                    )}
                  </button>
                </div>
              </div>

              {/* 2. Broad All-Trips Selection */}
              <div className="mb-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                  Broad Selection
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDate("");
                    setIsDateOpen(false);
                  }}
                  className={`w-full text-left text-xs font-bold px-3.5 py-2.5 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer gap-2 ${
                    !selectedDate
                      ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                      : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <span className="block truncate">Any Weekend (All Trips)</span>
                    <span className="block text-[10px] font-normal text-gray-400">View all upcoming weekend departures</span>
                  </div>
                  {!selectedDate && (
                    <span className="text-[10px] text-sanchari-gold font-bold shrink-0 px-2 py-0.5 rounded-full bg-sanchari-gold/20 border border-sanchari-gold/30">
                      Active
                    </span>
                  )}
                </button>
              </div>

              {/* 3. Upcoming Weekend Slots */}
              <div className="pt-2.5 border-t border-gray-100">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-1.5">
                  Upcoming Weekend Slots
                </span>
                <div className="space-y-1.5 mb-3">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(weekendDates.thisWeekend);
                      setIsDateOpen(false);
                    }}
                    className={`w-full text-left text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer gap-2 ${
                      selectedDate === weekendDates.thisWeekend
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">This Upcoming Weekend</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold text-gray-400">
                        {formatDateDisplay(weekendDates.thisWeekend)}
                      </span>
                      {selectedDate === weekendDates.thisWeekend && (
                        <span className="text-[10px] text-sanchari-gold font-bold px-1.5 py-0.5 rounded-full bg-sanchari-gold/20">
                          Active
                        </span>
                      )}
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDate(weekendDates.nextWeekend);
                      setIsDateOpen(false);
                    }}
                    className={`w-full text-left text-xs font-bold px-3.5 py-2 rounded-xl transition-all flex items-center justify-between min-w-0 cursor-pointer gap-2 ${
                      selectedDate === weekendDates.nextWeekend
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E] border border-gray-100"
                    }`}
                  >
                    <span className="truncate">Next Weekend</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[10px] font-semibold text-gray-400">
                        {formatDateDisplay(weekendDates.nextWeekend)}
                      </span>
                      {selectedDate === weekendDates.nextWeekend && (
                        <span className="text-[10px] text-sanchari-gold font-bold px-1.5 py-0.5 rounded-full bg-sanchari-gold/20">
                          Active
                        </span>
                      )}
                    </div>
                  </button>
                </div>

                {/* 4. Custom Departure Date */}
                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                    Custom Departure Date
                  </label>
                  <input
                    type="date"
                    min={weekendDates.todayStr}
                    value={
                      selectedDate && !["friday", "saturday", "sunday", "three-day", "weekend"].includes(selectedDate)
                        ? selectedDate
                        : ""
                    }
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      if (e.target.value) setIsDateOpen(false);
                    }}
                    className="w-full text-xs font-bold text-[#0F3D2E] bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 outline-none focus:border-sanchari-gold cursor-pointer"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Popover: Travellers Selector */}
        <AnimatePresence>
          {isTravelersOpen && (
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 sm:left-auto sm:right-8 md:right-24 top-full mt-3 w-72 max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 z-50 text-left"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-gray-100">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E] flex items-center gap-1.5">
                  <Users size={14} className="text-sanchari-gold" /> Number of Travellers
                </span>
              </div>

              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="text-xs font-bold text-[#0F3D2E] block">Adults & Explorers</span>
                  <span className="text-[10px] text-gray-400">Ages 12 and above</span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    disabled={travelers <= 1}
                    onClick={() => setTravelers((prev) => Math.max(1, prev - 1))}
                    className="w-8 h-8 rounded-full border border-gray-200 hover:border-sanchari-gold text-[#0F3D2E] flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Decrease travelers"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-6 text-center text-sm font-bold text-[#0F3D2E]">{travelers}</span>
                  <button
                    type="button"
                    disabled={travelers >= 10}
                    onClick={() => setTravelers((prev) => Math.min(10, prev + 1))}
                    className="w-8 h-8 rounded-full border border-gray-200 hover:border-sanchari-gold text-[#0F3D2E] flex items-center justify-center transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    aria-label="Increase travelers"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-gray-100">
                {[
                  { label: "Solo", count: 1 },
                  { label: "Couple", count: 2 },
                  { label: "Group (4)", count: 4 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setTravelers(preset.count);
                      setIsTravelersOpen(false);
                    }}
                    className={`text-xs font-bold py-1.5 px-2 rounded-xl text-center transition-all ${
                      travelers === preset.count
                        ? "bg-[#0F3D2E] text-sanchari-gold"
                        : "bg-gray-50 hover:bg-gray-100 text-[#0F3D2E]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live Autocomplete Search Dropdown */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="absolute left-0 right-0 top-full mt-3 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden z-50 p-4 sm:p-6 text-left max-h-[75vh] overflow-y-auto"
            >
              {query.trim().length > 0 ? (
                <div className="space-y-6">
                  {/* Matching Trips */}
                  {searchResults.trips.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-wider">
                        <span>Matching Experiences ({searchResults.trips.length})</span>
                      </div>
                      <div className="space-y-2">
                        {searchResults.trips.map((trip) => {
                          const detailUrl =
                            trip.category === "three-day"
                              ? `/three-day-trips/${trip.slug}`
                              : trip.category === "two-day"
                              ? `/two-day-trips/${trip.slug}`
                              : trip.category === "sunrise"
                              ? `/sunrise-treks/${trip.slug}`
                              : `/one-day-trips/${trip.slug}`;
                          return (
                            <Link
                              key={trip.id}
                              href={detailUrl}
                              onClick={() => {
                                saveRecentSearch(query);
                                setIsOpen(false);
                              }}
                              className="flex items-center justify-between p-3 rounded-2xl hover:bg-gray-50 text-[#0F3D2E] transition-all group"
                            >
                              <div className="flex items-center gap-3">
                                <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0">
                                  <Image src={trip.image} alt={trip.title} fill sizes="48px" className="object-cover" />
                                </div>
                                <div>
                                  <h4 className="text-sm font-bold font-serif group-hover:text-sanchari-gold transition-colors line-clamp-1">
                                    {renderHighlightedText(trip.title, query)}
                                  </h4>
                                  <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-0.5">
                                    <span className="flex items-center gap-1">
                                      <MapPin size={10} className="text-sanchari-gold" /> {renderHighlightedText(trip.location, query)}
                                    </span>
                                    <span>•</span>
                                    <span className="flex items-center gap-1">
                                      <Clock size={10} /> {trip.duration}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="text-right shrink-0">
                                <span className="text-xs sm:text-sm font-sans font-black text-[#0F3D2E] block tracking-tight tabular-nums">₹{trip.price.toLocaleString()}</span>
                                {trip.originalPrice && trip.originalPrice > trip.price && (
                                  <span className="text-[10px] font-sans font-medium text-gray-400 line-through block tabular-nums">₹{trip.originalPrice.toLocaleString()}</span>
                                )}
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Matching Destinations */}
                  {searchResults.destinations.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-wider">
                        <span>Matching Destinations ({searchResults.destinations.length})</span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {searchResults.destinations.map((dest) => (
                          <Link
                            key={dest.id}
                            href={`/destinations/${dest.slug}`}
                            onClick={() => {
                              saveRecentSearch(query);
                              setIsOpen(false);
                            }}
                            className="flex items-center gap-3 p-3 rounded-2xl hover:bg-gray-50 text-[#0F3D2E] transition-all border border-gray-100 group"
                          >
                            <div className="relative w-10 h-10 rounded-lg overflow-hidden shrink-0">
                              <Image src={dest.image} alt={dest.title} fill sizes="40px" className="object-cover" />
                            </div>
                            <div>
                              <h4 className="text-xs font-bold font-serif group-hover:text-sanchari-gold transition-colors">
                                {renderHighlightedText(dest.title, query)}
                              </h4>
                              <span className="text-[10px] text-gray-400 font-semibold">{dest.location}</span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Categories */}
                  {searchResults.categories.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-gray-100 text-xs text-gray-400 font-bold uppercase tracking-wider">
                        <span>Categories</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {searchResults.categories.map((cat) => (
                          <Link
                            key={cat.title}
                            href={cat.href}
                            onClick={() => {
                              saveRecentSearch(query);
                              setIsOpen(false);
                            }}
                            className="bg-sanchari-bg hover:bg-[#0F3D2E] hover:text-white text-[#0F3D2E] text-xs font-bold px-4 py-2 rounded-full transition-all flex items-center gap-2 border border-gray-200/60"
                          >
                            <Compass size={12} />
                            <span>{cat.title}</span>
                            <ArrowRight size={12} />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.trips.length === 0 && searchResults.destinations.length === 0 && searchResults.categories.length === 0 && (
                    <div className="p-8 text-center text-xs text-gray-500">
                      <p className="font-serif font-bold text-base text-[#0F3D2E] mb-1">No matches found for &quot;{query}&quot;</p>
                      <p className="mb-4">Try searching for Coorg, Gokarna, Munnar, Sunrise Trek, or Waterfalls.</p>
                      <button
                        onClick={() => handleSearchSubmit()}
                        className="bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-5 py-2.5 rounded-full hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors"
                      >
                        Search All Packages
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Recent Searches & Popular Searches */
                <div className="space-y-6">
                  {recentSearches.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between px-2 mb-3">
                        <span className="text-xs text-[#0F3D2E] font-bold uppercase tracking-wider flex items-center gap-1.5">
                          <History size={14} className="text-sanchari-gold" />
                          <span>Recent Searches</span>
                        </span>
                        <button
                          onClick={clearRecentSearches}
                          className="text-[11px] font-bold text-gray-400 hover:text-[#0F3D2E] transition-colors"
                        >
                          Clear History
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-2 px-2">
                        {recentSearches.map((term) => (
                          <button
                            key={term}
                            onClick={() => {
                              setQuery(term);
                              handleSearchSubmit(term);
                            }}
                            className="text-xs font-bold bg-[#F6F5F0] hover:bg-sanchari-gold hover:text-[#0F3D2E] text-[#0F3D2E] px-3.5 py-1.5 rounded-full transition-all border border-gray-200/60 flex items-center gap-1.5 cursor-pointer"
                          >
                            <History size={12} className="text-gray-400" />
                            <span>{term}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[#0F3D2E] font-bold uppercase tracking-wider px-2 mb-3">
                      <Sparkles size={14} className="text-sanchari-gold" />
                      <span>Popular Searches</span>
                    </div>

                    <div className="flex flex-wrap gap-2 px-2">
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
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

      </motion.div>
    </div>
  );
}
