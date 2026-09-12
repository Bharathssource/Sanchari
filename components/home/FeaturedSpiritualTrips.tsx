"use client";

import { useRef } from "react";
import Link from "next/link";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { spiritualTrips } from "@/data/trips";
import { Trip } from "@/types/trip";
import TripCard from "@/components/ui/TripCard";
import ScrollReveal from "@/components/reactbits/ScrollReveal";

interface FeaturedSpiritualTripsProps {
  trips?: Trip[];
}

export default function FeaturedSpiritualTrips({ trips }: FeaturedSpiritualTripsProps) {
  const displayTrips = trips && trips.length > 0 ? trips : spiritualTrips;
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const cardWidth = scrollRef.current.clientWidth;
      scrollRef.current.scrollBy({
        left: direction === "left" ? -cardWidth * 0.75 : cardWidth * 0.75,
        behavior: "smooth",
      });
    }
  };

  return (
    <section
      id="spiritual-one-day"
      className="scroll-mt-24 py-14 sm:py-20 md:py-28 bg-sanchari-bg relative overflow-hidden border-t border-gray-200/60"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Editorial Section Header */}
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 sm:mb-12 lg:mb-16 gap-4 sm:gap-6">
            <div>
              <span className="text-sanchari-gold font-bold text-[10px] sm:text-xs uppercase tracking-[0.25em] block mb-1.5 sm:mb-2 font-serif">
                SACRED HERITAGE & TEMPLE TRAILS
              </span>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight">
                Spiritual One Day Trips
              </h2>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 sm:gap-4 shrink-0">
              <Link
                href="/spiritual-one-day-trips"
                className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs md:text-sm font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors py-1.5 px-3.5 sm:px-4 rounded-full border border-[#0F3D2E]/20 hover:border-sanchari-gold/50 bg-white/70 shadow-xs cursor-pointer"
              >
                <span>View More</span>
                <ChevronRight size={14} className="shrink-0" />
              </Link>

              <div className="hidden md:flex items-center gap-2.5 shrink-0">
                <button
                  onClick={() => scroll("left")}
                  aria-label="Previous Spiritual One Day Trips"
                  className="w-11 h-11 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-200/80 flex items-center justify-center hover:bg-[#0F3D2E] hover:text-sanchari-gold hover:border-sanchari-gold/40 transition-all duration-300 cursor-pointer"
                >
                  <ChevronLeft size={18} strokeWidth={2.2} />
                </button>
                <button
                  onClick={() => scroll("right")}
                  aria-label="Next Spiritual One Day Trips"
                  className="w-11 h-11 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-200/80 flex items-center justify-center hover:bg-[#0F3D2E] hover:text-sanchari-gold hover:border-sanchari-gold/40 transition-all duration-300 cursor-pointer"
                >
                  <ChevronRight size={18} strokeWidth={2.2} />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>

        {/* Responsive Carousel: Horizontal swipe on mobile, 3-column on desktop */}
        <ScrollReveal direction="up" distance={20} duration={0.65} delay={0.1}>
          <div
            ref={scrollRef}
            className="flex items-stretch gap-2.5 sm:gap-3 md:gap-6 overflow-x-auto pb-4 md:pb-6 hide-scrollbar snap-x snap-mandatory scroll-smooth -mx-4 px-4 md:mx-0 md:px-0 scroll-pl-4 md:scroll-pl-0"
          >
            {displayTrips.map((trip) => (
              <div
                key={trip.id}
                data-testid="spiritual-package-card"
                className="w-[43vw] min-w-[145px] max-w-[200px] xs:w-[43.5vw] sm:min-w-0 sm:max-w-none sm:w-[calc(50%-12px)] md:w-[calc(50%-12px)] lg:w-[calc(33.333%-16px)] shrink-0 snap-start flex flex-col"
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
