"use client";

import { Search, SlidersHorizontal, ArrowUpDown } from "lucide-react";

export type SortOption = 'popular' | 'price-asc' | 'price-desc' | 'rating' | 'newest';

interface TripSortBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  sortBy: SortOption;
  onSortChange: (option: SortOption) => void;
  resultCount: number;
  totalCount: number;
  onOpenMobileFilters: () => void;
}

export default function TripSortBar({
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  resultCount,
  totalCount,
  onOpenMobileFilters,
}: TripSortBarProps) {
  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 shadow-sm border border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
      
      {/* Search Input Field */}
      <div className="relative flex-1">
        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search one day trips (e.g. Skandagiri, Nandi, Falls...)"
          className="w-full pl-11 pr-4 py-2.5 bg-gray-50 rounded-full text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 border border-gray-200 transition-all"
        />
      </div>

      {/* Right Controls (Count, Mobile Filter Trigger & Sort Dropdown) */}
      <div className="flex items-center justify-between md:justify-end gap-3 sm:gap-4 shrink-0">
        
        {/* Count Indicator */}
        <span className="text-xs text-gray-500 font-medium">
          Showing <strong className="text-[#0F3D2E] font-bold">{resultCount}</strong> of {totalCount} trips
        </span>

        {/* Mobile Filter Button */}
        <button
          onClick={onOpenMobileFilters}
          className="lg:hidden flex items-center gap-1.5 bg-[#0F3D2E] text-white px-3.5 py-2 rounded-full text-xs font-semibold shadow-sm"
        >
          <SlidersHorizontal size={14} />
          <span>Filters</span>
        </button>

        {/* Sort Selector Dropdown */}
        <div className="flex items-center gap-2">
          <ArrowUpDown size={14} className="text-gray-400 hidden sm:inline" />
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort One Day Trips"
            className="bg-gray-50 text-[#0F3D2E] text-xs font-semibold px-3 py-2 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 cursor-pointer"
          >
            <option value="popular">Most Popular</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Departures</option>
          </select>
        </div>

      </div>

    </div>
  );
}
