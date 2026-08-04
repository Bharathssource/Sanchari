"use client";

import { useState } from "react";
import { Filter, ChevronDown, ChevronUp, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface FilterState {
  regions: string[];
  difficulties: string[];
  adventureTypes: string[];
  maxPrice: number;
  selectedDays: string;
  mealsOnly: boolean;
  transportOnly: boolean;
}

interface TripFilterSidebarProps {
  filters: FilterState;
  onFilterChange: (newFilters: FilterState) => void;
  onReset: () => void;
  activeFilterCount: number;
}

export default function TripFilterSidebar({
  filters,
  onFilterChange,
  onReset,
  activeFilterCount,
}: TripFilterSidebarProps) {
  const [openSections, setOpenSections] = useState({
    days: true,
    region: true,
    difficulty: true,
    adventure: true,
    budget: true,
    amenities: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const daysOptions = ["1D", "2D", "3D", "4D", "5D", "6D+"];
  const regionsList = ["Chikkaballapur", "Mandya", "Kolar", "Ramanagara", "Mysore", "Tamil Nadu Border"];
  const difficultiesList = ["Easy", "Moderate", "Challenging"];
  const adventureTypesList = [
    "Adventure Sports", "Night Camping", "Corporate Outing", "Cycling", 
    "Sunrise Trek", "Waterfalls", "Temple Visits", "Photoshoot"
  ];

  const handleRegionToggle = (region: string) => {
    const updated = filters.regions.includes(region)
      ? filters.regions.filter((r) => r !== region)
      : [...filters.regions, region];
    onFilterChange({ ...filters, regions: updated });
  };

  const handleDifficultyToggle = (diff: string) => {
    const updated = filters.difficulties.includes(diff)
      ? filters.difficulties.filter((d) => d !== diff)
      : [...filters.difficulties, diff];
    onFilterChange({ ...filters, difficulties: updated });
  };

  const handleAdventureToggle = (adv: string) => {
    const updated = filters.adventureTypes.includes(adv)
      ? filters.adventureTypes.filter((a) => a !== adv)
      : [...filters.adventureTypes, adv];
    onFilterChange({ ...filters, adventureTypes: updated });
  };

  return (
    <aside className="w-full bg-white rounded-3xl p-6 shadow-sm border border-gray-100 sticky top-28 space-y-6">
      {/* Header with FILTER BY & CLEAR ALL */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <Filter size={18} className="text-[#0F3D2E]" />
          <h3 className="text-[#0F3D2E] font-serif font-black text-base uppercase tracking-wider">FILTER BY</h3>
          {activeFilterCount > 0 && (
            <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </div>

        <button
          onClick={onReset}
          className="text-xs font-bold text-sanchari-gold hover:text-[#0F3D2E] uppercase tracking-wider transition-colors"
        >
          CLEAR ALL
        </button>
      </div>

      {/* 1. NO OF DAYS Pill Selector (Reference Mockup) */}
      <div className="border-b border-gray-100 pb-4">
        <button
          onClick={() => toggleSection("days")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors mb-3"
        >
          <span>NO OF DAYS</span>
          {openSections.days ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {openSections.days && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="flex flex-wrap gap-2 overflow-hidden"
            >
              {daysOptions.map((day) => {
                const isSelected = filters.selectedDays === day;
                return (
                  <button
                    key={day}
                    onClick={() => onFilterChange({ ...filters, selectedDays: day })}
                    className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
                      isSelected
                        ? "bg-[#0F3D2E] text-sanchari-gold shadow-md"
                        : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Region / Destination */}
      <div className="border-b border-gray-100 pb-4">
        <button
          onClick={() => toggleSection("region")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors"
        >
          <span>Region / Location</span>
          {openSections.region ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {openSections.region && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 space-y-2 overflow-hidden"
            >
              {regionsList.map((region) => {
                const isSelected = filters.regions.includes(region);
                return (
                  <label
                    key={region}
                    onClick={() => handleRegionToggle(region)}
                    className="flex items-center justify-between text-xs text-gray-600 hover:text-[#0F3D2E] cursor-pointer py-1"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          isSelected ? "bg-[#0F3D2E] border-[#0F3D2E] text-white" : "border-gray-300"
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                      <span>{region}</span>
                    </div>
                  </label>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 3. Price Range */}
      <div className="border-b border-gray-100 pb-4">
        <button
          onClick={() => toggleSection("budget")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors"
        >
          <span>MAX PRICE</span>
          {openSections.budget ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {openSections.budget && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 space-y-3 overflow-hidden"
            >
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F3D2E]">
                <span>Rs. 500</span>
                <span className="text-sanchari-gold font-bold text-sm">Up to Rs. {filters.maxPrice}</span>
                <span>Rs. 3,000</span>
              </div>
              <input
                type="range"
                min="500"
                max="3000"
                step="100"
                value={filters.maxPrice}
                onChange={(e) => onFilterChange({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-[#0F3D2E] cursor-pointer"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 4. Trek Difficulty */}
      <div className="border-b border-gray-100 pb-4">
        <button
          onClick={() => toggleSection("difficulty")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors"
        >
          <span>DIFFICULTY</span>
          {openSections.difficulty ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {openSections.difficulty && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 space-y-2 overflow-hidden"
            >
              {difficultiesList.map((diff) => {
                const isSelected = filters.difficulties.includes(diff);
                return (
                  <label
                    key={diff}
                    onClick={() => handleDifficultyToggle(diff)}
                    className="flex items-center justify-between text-xs text-gray-600 hover:text-[#0F3D2E] cursor-pointer py-1"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
                          isSelected ? "bg-[#0F3D2E] border-[#0F3D2E] text-white" : "border-gray-300"
                        }`}
                      >
                        {isSelected && <Check size={12} strokeWidth={3} />}
                      </div>
                      <span>{diff}</span>
                    </div>
                  </label>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5. Adventure Activities */}
      <div>
        <button
          onClick={() => toggleSection("adventure")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors"
        >
          <span>ACTIVITIES & TYPES</span>
          {openSections.adventure ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        <AnimatePresence>
          {openSections.adventure && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-3 flex flex-wrap gap-2 overflow-hidden"
            >
              {adventureTypesList.map((adv) => {
                const isSelected = filters.adventureTypes.includes(adv);
                return (
                  <button
                    key={adv}
                    onClick={() => handleAdventureToggle(adv)}
                    className={`text-xs font-semibold px-3 py-1.5 rounded-full transition-all ${
                      isSelected
                        ? "bg-[#0F3D2E] text-white shadow-sm"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    {adv}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </aside>
  );
}
