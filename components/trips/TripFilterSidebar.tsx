"use client";

import { useState } from "react";
import { Filter, ChevronDown, ChevronUp, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export interface FilterState {
  regions: string[];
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
  availableRegions?: string[];
  availableAdventureTypes?: string[];
  minPrice?: number;
  maxPriceLimit?: number;
  showDaysFilter?: boolean;
}

const defaultRegionsList = [
  "Anantapur & Chikkaballapur",
  "Chikkaballapur",
  "Chikkamagaluru",
  "Chikmagalur",
  "Dharmapuri",
  "Doddaballapur",
  "Goa Border",
  "Idukki",
  "Kodagu",
  "Kolar",
  "Magadi",
  "Mandya",
  "Mysore",
  "Ramanagara",
  "Uttara Kannada",
  "Uttara Kannada & Goa Border",
  "Vijayanagara",
];

const defaultAdventureTypesList = [
  "Beach Trek & Camping",
  "Mountain Summit Trek",
  "Plantation & Mountain Trek",
  "River Rafting & Jungle Camp",
  "Rivers & Gorges",
  "Sightseeing & Heritage",
  "Spiritual & Temple Tour",
  "Sunrise Trek",
  "Waterfalls & Coracle",
  "Waterfalls & Nature",
];

export default function TripFilterSidebar({
  filters,
  onFilterChange,
  onReset,
  activeFilterCount,
  availableRegions,
  availableAdventureTypes,
  minPrice = 1000,
  maxPriceLimit = 6000,
  showDaysFilter = true,
}: TripFilterSidebarProps) {
  const [openSections, setOpenSections] = useState({
    days: true,
    region: true,
    adventure: true,
    budget: true,
    amenities: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const daysOptions = [
    { label: "All", value: "ALL" },
    { label: "One Day", value: "one-day" },
    { label: "Two Days", value: "two-day" },
    { label: "Three Days", value: "three-day" },
  ];

  const regionsList = availableRegions && availableRegions.length > 0 ? availableRegions : defaultRegionsList;
  const adventureTypesList = availableAdventureTypes && availableAdventureTypes.length > 0 ? availableAdventureTypes : defaultAdventureTypesList;

  const handleRegionToggle = (region: string) => {
    const updated = filters.regions.includes(region)
      ? filters.regions.filter((r) => r !== region)
      : [...filters.regions, region];
    onFilterChange({ ...filters, regions: updated });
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

      {/* 1. DURATION Pill Selector (Words Only: All, One Day, Two Days, Three Days) */}
      {showDaysFilter && (
        <div className="border-b border-gray-100 pb-4">
          <button
            onClick={() => toggleSection("days")}
            className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors mb-3 cursor-pointer"
          >
            <span>TRIP DURATION</span>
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
                {daysOptions.map((opt) => {
                  const isSelected = filters.selectedDays === opt.value;
                  return (
                    <button
                      key={opt.value}
                      onClick={() => onFilterChange({ ...filters, selectedDays: opt.value })}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? "bg-[#0F3D2E] text-sanchari-gold shadow-md"
                          : "bg-gray-100 text-gray-600 border border-gray-200 hover:bg-gray-200"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* 2. Region / Destination */}
      <div className="border-b border-gray-100 pb-4">
        <button
          onClick={() => toggleSection("region")}
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors cursor-pointer"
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
              className="mt-3 space-y-2 overflow-hidden max-h-56 overflow-y-auto pr-1"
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
                      <span className="line-clamp-1">{region}</span>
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
          className="w-full flex items-center justify-between py-1 text-xs font-bold uppercase tracking-wider text-[#0F3D2E] hover:text-sanchari-gold transition-colors cursor-pointer"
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
              <div className="flex items-center justify-between text-xs font-semibold text-[#0F3D2E] tabular-nums">
                <span>₹{minPrice.toLocaleString()}</span>
                <span className="text-sanchari-gold font-bold text-sm tabular-nums">Up to ₹{filters.maxPrice.toLocaleString()}</span>
                <span>₹{maxPriceLimit.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={minPrice}
                max={maxPriceLimit}
                step="100"
                value={Math.min(maxPriceLimit, Math.max(minPrice, filters.maxPrice))}
                onChange={(e) => onFilterChange({ ...filters, maxPrice: Number(e.target.value) })}
                className="w-full accent-[#0F3D2E] cursor-pointer"
              />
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
