"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { oneDayTrips, twoDayTrips } from "@/data/trips";
import { Trip } from "@/types/trip";
import TripCard from "@/components/ui/TripCard";
import ScrollReveal from "@/components/reactbits/ScrollReveal";

interface FeaturedUpcomingDeparturesProps {
  trips?: Trip[];
}

export default function FeaturedUpcomingDepartures({ trips }: FeaturedUpcomingDeparturesProps) {
  const [selectedCategory, setSelectedCategory] = useState<"all" | "two-day" | "one-day">("all");

  // Guaranteed weekend departures: Two Day Expeditions depart Friday evening, followed by Saturday One Day departures
  const fallbackUpcomingTrips = [
    { ...twoDayTrips[0], badge: "Friday Departure" },
    { ...twoDayTrips[1], badge: "Friday Departure" },
    { ...oneDayTrips[0], badge: "Saturday Departure" },
    { ...oneDayTrips[1], badge: "Saturday Departure" },
  ];

  const allUpcomingTrips = trips && trips.length > 0 ? trips : fallbackUpcomingTrips;

  const upcomingTrips = allUpcomingTrips.filter((trip) => {
    if (selectedCategory === "two-day") return trip.category === "two-day";
    if (selectedCategory === "one-day") return trip.category === "one-day";
    return true;
  });

  return (
    <section className="py-14 sm:py-20 md:py-28 bg-sanchari-bg relative overflow-hidden border-t border-gray-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Section Header */}
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 lg:mb-16 gap-4 sm:gap-6">
            <div>
              <span className="text-sanchari-gold font-bold text-[10px] sm:text-xs uppercase tracking-[0.25em] block mb-1.5 sm:mb-2 font-serif">
                GUARANTEED WEEKEND SLOTS • FRIDAY & SATURDAY DEPARTURES
              </span>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight">
                Upcoming Departures
              </h2>
            </div>

            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
              {/* Category Distinction Tabs */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={`text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                      : "bg-white/80 text-[#0F3D2E] border border-[#0F3D2E]/15 hover:bg-white"
                  }`}
                >
                  All (4)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("two-day")}
                  className={`text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    selectedCategory === "two-day"
                      ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                      : "bg-white/80 text-[#0F3D2E] border border-[#0F3D2E]/15 hover:bg-white"
                  }`}
                >
                  Two Day (2)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory("one-day")}
                  className={`text-[11px] sm:text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                    selectedCategory === "one-day"
                      ? "bg-[#0F3D2E] text-sanchari-gold shadow-xs"
                      : "bg-white/80 text-[#0F3D2E] border border-[#0F3D2E]/15 hover:bg-white"
                  }`}
                >
                  One Day (2)
                </button>
              </div>

              <Link
                href="/upcoming"
                className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs md:text-sm font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors py-1.5 px-3.5 sm:px-4 rounded-full border border-[#0F3D2E]/20 hover:border-sanchari-gold/50 bg-white/70 shadow-xs cursor-pointer"
              >
                <span>View More</span>
                <ChevronRight size={14} className="shrink-0" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Responsive Cards: Horizontal swipe on mobile with natural card width, clean grid on tablet/desktop */}
        <ScrollReveal direction="up" distance={20} duration={0.65} delay={0.1}>
          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 items-stretch gap-3 sm:gap-4 md:gap-6 overflow-x-auto md:overflow-x-visible pb-4 md:pb-0 hide-scrollbar snap-x snap-mandatory md:snap-none scroll-smooth md:scroll-auto -mx-4 px-4 md:mx-0 md:px-0 scroll-pl-4 md:scroll-pl-0">
            {upcomingTrips.map((trip) => (
              <div
                key={trip.id}
                className="w-[72vw] min-w-[220px] max-w-[275px] xs:w-[65vw] sm:min-w-0 sm:max-w-none sm:w-[calc(50%-12px)] md:w-auto md:min-w-0 md:max-w-none shrink-0 md:shrink snap-start md:snap-align-none flex flex-col"
              >
                <TripCard trip={trip} />
              </div>
            ))}
            <div className="w-1 shrink-0 md:hidden" aria-hidden="true" />
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
