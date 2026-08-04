"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronRight, ChevronLeft } from "lucide-react";
import { twoDayTrips } from "@/data/trips";
import TripCard from "@/components/ui/TripCard";

export default function FeaturedTwoDayTrips() {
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
    <section className="py-16 md:py-24 bg-sanchari-bg relative overflow-hidden border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-sanchari-gold font-bold text-xs uppercase tracking-widest block mb-1">
              Immersive Weekend Getaways
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E]">
              Featured Two Day Trips
            </h2>
          </motion.div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scroll("left")}
              aria-label="Previous Two Day Trips"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all cursor-pointer"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll("right")}
              aria-label="Next Two Day Trips"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all cursor-pointer"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Reusable Production Carousel (1 Card Mobile / 2 Cards Tablet / 4 Cards Desktop) */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-6 hide-scrollbar snap-x snap-mandatory scroll-smooth"
        >
          {twoDayTrips.map((trip) => (
            <div
              key={trip.id}
              className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 snap-start flex flex-col"
            >
              <TripCard trip={trip} />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
