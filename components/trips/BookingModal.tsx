"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Users, MapPin, CheckCircle2, ArrowRight, Loader2 } from "lucide-react";
import { Trip } from "@/types/trip";
import { useAuth } from "@/lib/auth-context";

interface BookingModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingModal({ trip, isOpen, onClose }: BookingModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoggedIn, addBooking } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const weekendDates = [
    "Fri, 08 Aug 2026",
    "Sat, 09 Aug 2026",
    "Sun, 10 Aug 2026",
    "Fri, 15 Aug 2026",
    "Sat, 16 Aug 2026",
    "Sun, 17 Aug 2026",
  ];

  const [selectedDate, setSelectedDate] = useState(weekendDates[0]);
  const [travelers, setTravelers] = useState(1);
  const [selectedPickup, setSelectedPickup] = useState(
    trip.pickup && trip.pickup.length > 0 ? trip.pickup[0] : "Indiranagar Metro"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBookingId, setConfirmedBookingId] = useState<string | null>(null);

  if (!isOpen || !mounted) return null;

  const handleBookingConfirm = () => {
    if (!isLoggedIn) {
      onClose();
      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      const newBooking = addBooking({
        tripId: trip.id,
        tripTitle: trip.title,
        tripImage: trip.image,
        location: trip.location,
        date: selectedDate,
        travelers: travelers,
        totalAmount: trip.price * travelers,
        pickupPoint: selectedPickup,
      });

      setIsSubmitting(false);
      setConfirmedBookingId(newBooking.id);
    }, 1200);
  };

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative text-[#0F3D2E] max-h-[92vh] overflow-y-auto"
        >
          <button
            onClick={onClose}
            className="absolute top-6 right-6 text-gray-400 hover:text-[#0F3D2E] transition-colors p-1"
          >
            <X size={24} />
          </button>

          {confirmedBookingId ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle2 size={36} />
              </div>

              <span className="text-[10px] font-black uppercase tracking-widest text-sanchari-gold bg-sanchari-gold/10 px-3 py-1 rounded-full inline-block mb-2">
                Booking Pass Confirmed
              </span>

              <h3 className="font-serif font-black text-2xl mb-1 text-[#0F3D2E]">
                Pack Your Bags!
              </h3>
              <p className="text-xs text-gray-500 mb-6 font-medium">
                Ticket ID: <span className="font-bold text-[#0F3D2E]">{confirmedBookingId}</span>
              </p>

              <div className="bg-[#F6F5F0] rounded-2xl p-4 text-left text-xs space-y-2 mb-6 border border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Trip:</span>
                  <span className="font-bold">{trip.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Date:</span>
                  <span className="font-bold">{selectedDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Travelers:</span>
                  <span className="font-bold">{travelers} Persons</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Pickup Point:</span>
                  <span className="font-bold">{selectedPickup}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    router.push("/bookings");
                  }}
                  className="w-full bg-[#0F3D2E] text-sanchari-gold font-bold text-xs py-3.5 rounded-full hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors shadow-md"
                >
                  View My Tickets
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Trip Header */}
              <div className="flex items-center gap-4 mb-6 pb-4 border-b border-gray-100">
                <div className="relative w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                  <Image src={trip.image} alt={trip.title} fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-sanchari-gold uppercase tracking-wider block">
                    {trip.duration}
                  </span>
                  <h3 className="font-serif font-bold text-lg text-[#0F3D2E] line-clamp-1">
                    {trip.title}
                  </h3>
                  <span className="text-xs font-sans font-bold text-[#0F3D2E] tabular-nums">₹{trip.price.toLocaleString()} / person</span>
                </div>
              </div>

              {/* Login Check Notice */}
              {!isLoggedIn && (
                <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-800 font-medium flex items-center justify-between">
                  <span>Sign in required to complete reservation.</span>
                  <button
                    onClick={() => {
                      onClose();
                      router.push(`/login?redirect=${encodeURIComponent(pathname)}`);
                    }}
                    className="font-bold text-[#0F3D2E] underline ml-2 shrink-0"
                  >
                    Login Now
                  </button>
                </div>
              )}

              {/* Form Options */}
              <div className="space-y-4">
                {/* Date Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2 flex items-center gap-1.5">
                    <Calendar size={14} className="text-sanchari-gold" />
                    <span>Select Weekend Departure Date</span>
                  </label>
                  <select
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs font-bold rounded-xl px-4 py-3 focus:outline-none"
                  >
                    {weekendDates.map((date) => (
                      <option key={date} value={date}>
                        {date} (Guaranteed Departure)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Pickup Location Selection */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2 flex items-center gap-1.5">
                    <MapPin size={14} className="text-sanchari-gold" />
                    <span>Pickup Location</span>
                  </label>
                  <select
                    value={selectedPickup}
                    onChange={(e) => setSelectedPickup(e.target.value)}
                    className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs font-bold rounded-xl px-4 py-3 focus:outline-none"
                  >
                    {trip.pickup ? (
                      trip.pickup.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))
                    ) : (
                      <option value="Indiranagar">Indiranagar Metro Station</option>
                    )}
                  </select>
                </div>

                {/* Traveler Count */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2 flex items-center gap-1.5">
                    <Users size={14} className="text-sanchari-gold" />
                    <span>Number of Travelers</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => setTravelers((t) => Math.max(1, t - 1))}
                      className="w-10 h-10 rounded-xl bg-[#F6F5F0] text-lg font-bold hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors"
                    >
                      -
                    </button>
                    <span className="text-base font-bold text-[#0F3D2E] min-w-[2rem] text-center">
                      {travelers}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers((t) => Math.min(10, t + 1))}
                      className="w-10 h-10 rounded-xl bg-[#F6F5F0] text-lg font-bold hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between my-4">
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-bold">Total Price</span>
                    <div className="flex items-baseline gap-2">
                      <div className="text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                        ₹{(trip.price * travelers).toLocaleString()}
                      </div>
                      <span className="text-xs sm:text-sm font-sans font-medium text-gray-400 line-through tabular-nums">
                        ₹{((trip.originalPrice ?? (trip.price + 500)) * travelers).toLocaleString()}
                      </span>
                    </div>
                    {trip.additionalChargeNotice && (
                      <div className="mt-1 text-[11px] font-semibold text-amber-800">
                        {trip.additionalChargeNotice}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleBookingConfirm}
                    disabled={isSubmitting}
                    className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-xs px-6 py-3.5 rounded-full transition-all duration-300 shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Reserving...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm Reservation</span>
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
