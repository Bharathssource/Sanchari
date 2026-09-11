"use client";

import Image from "next/image";
import Link from "next/link";
import { X, MapPin, CheckCircle, Bus, Utensils } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Trip } from "@/types/trip";

interface TripQuickViewModalProps {
  trip: Trip | null;
  onClose: () => void;
}

export default function TripQuickViewModal({ trip, onClose }: TripQuickViewModalProps) {
  if (!trip) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 25 }}
          className="bg-white rounded-3xl overflow-hidden max-w-2xl w-full shadow-2xl relative flex flex-col md:flex-row"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 z-20 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black transition-colors"
          >
            <X size={18} />
          </button>

          {/* Left Media */}
          <div className="relative h-64 md:h-auto md:w-1/2 overflow-hidden shrink-0">
            <Image
              src={trip.image}
              alt={trip.title}
              fill
              sizes="(max-width: 768px) 100vw, 384px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 text-white">
              <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3 py-1 rounded-full inline-block mb-2">
                {trip.badge || "Featured"}
              </span>
              <h3 className="text-xl font-serif font-bold leading-tight">{trip.title}</h3>
            </div>
          </div>

          {/* Right Info */}
          <div className="p-6 md:w-1/2 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                <span className="flex items-center gap-1 font-semibold text-[#0F3D2E]">
                  <MapPin size={14} className="text-sanchari-gold" />
                  {trip.location}
                </span>
              </div>

              <p className="text-xs text-gray-600 leading-relaxed mb-4">{trip.description}</p>

              {/* Highlights */}
              <div className="space-y-1.5 mb-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">Key Highlights</h4>
                {trip.highlights.map((h, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-700">
                    <CheckCircle size={13} className="text-sanchari-gold shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>

              {/* Inclusions */}
              <div className="flex items-center gap-4 text-xs font-semibold text-[#0F3D2E] pt-2 border-t border-gray-100">
                {trip.mealsIncluded && (
                  <span className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <Utensils size={12} /> Meals Included
                  </span>
                )}
                {trip.transportIncluded && (
                  <span className="flex items-center gap-1 text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                    <Bus size={12} /> Transport Included
                  </span>
                )}
              </div>
            </div>

            {/* Price & Action */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase text-gray-400 font-bold block">Special Price</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{trip.price.toLocaleString()}</span>
                  <span className="text-sm font-sans font-medium text-gray-400 line-through tabular-nums">₹{(trip.originalPrice ?? (trip.price + 500)).toLocaleString()}</span>
                </div>
                {trip.additionalChargeNotice && (
                  <span className="text-[10px] font-bold text-amber-800 block mt-0.5">
                    {trip.additionalChargeNotice}
                  </span>
                )}
              </div>

              <Link
                href={
                  trip.category === "three-day"
                    ? `/three-day-trips/${trip.slug}`
                    : trip.category === "two-day"
                    ? `/two-day-trips/${trip.slug}`
                    : trip.category === "sunrise"
                    ? `/sunrise-treks/${trip.slug}`
                    : `/one-day-trips/${trip.slug}`
                }
                onClick={onClose}
                className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-6 py-3 rounded-full transition-all shadow-md"
              >
                Proceed to Book
              </Link>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
