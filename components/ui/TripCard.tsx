"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, MapPin, Clock, Heart, Users, Share2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Trip } from "@/types/trip";

interface TripCardProps {
  trip: Trip;
}

export default function TripCard({ trip }: TripCardProps) {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsWishlisted(!isWishlisted);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.origin + `/one-day-trips/${trip.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const detailUrl = trip.category === "one-day" ? `/one-day-trips/${trip.slug}` : `/two-day-trips/${trip.slug}`;

  return (
    <Link href={detailUrl} className="block h-full cursor-pointer group">
      <motion.div
        whileHover={{ y: -8 }}
        transition={{ type: "spring", stiffness: 350, damping: 25 }}
        className="bg-white rounded-3xl overflow-hidden shadow-md group-hover:shadow-2xl transition-all duration-500 border border-black/5 flex flex-col h-full relative"
      >
        {/* Image Container with Zoom & Hanging Discount Tag */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden shrink-0">
          <Image
            src={trip.image}
            alt={trip.title}
            fill
            className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
          />
          
          {/* Dark Gradient Overlay for Badges */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/20 group-hover:from-black/90 transition-colors duration-500 pointer-events-none" />

          {/* Hanging Discount Tag (Reference Mockup) */}
          <div className="absolute top-0 left-4 z-20">
            <div className="bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black uppercase tracking-wider px-2.5 py-1.5 rounded-b-xl shadow-lg border-x border-b border-[#0F3D2E]/20 flex flex-col items-center">
              <span>{trip.discountPercentage || 20}%</span>
              <span className="text-[8px]">OFF</span>
            </div>
          </div>

          {/* Top Right Badges & Action Buttons */}
          <div className="absolute top-3 right-3 flex items-center gap-2 z-20">
            {trip.badge && (
              <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[10px] font-bold px-3 py-1 rounded-full shadow-md uppercase tracking-wider border border-sanchari-gold/30">
                {trip.badge}
              </span>
            )}

            {/* Top Right Action Buttons (Share & Wishlist) */}
            <div className="flex items-center gap-1.5">
              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleShare}
                aria-label="Share trip"
                className="p-2 rounded-full bg-black/50 backdrop-blur-md text-white hover:text-sanchari-gold transition-colors relative"
              >
                <Share2 size={14} strokeWidth={2.5} />
                {copied && (
                  <span className="absolute -bottom-7 right-0 text-[10px] bg-black/80 text-white px-2 py-0.5 rounded whitespace-nowrap">
                    Copied!
                  </span>
                )}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.9 }}
                onClick={handleWishlist}
                aria-label="Add to Wishlist"
                className={`p-2 rounded-full bg-black/50 backdrop-blur-md transition-colors ${
                  isWishlisted ? "text-red-500" : "text-white hover:text-red-500"
                }`}
              >
                <Heart size={14} strokeWidth={2.5} fill={isWishlisted ? "currentColor" : "none"} />
              </motion.button>
            </div>
          </div>

          {/* Bottom Seats Left Pill */}
          {trip.seatsLeft && (
            <div className="absolute bottom-3 left-3 bg-[#0F3D2E]/90 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
              <Users size={12} className="text-sanchari-gold" />
              <span>Only {trip.seatsLeft} seats left</span>
            </div>
          )}
        </div>

        {/* Card Content */}
        <div className="p-5 flex flex-col flex-grow justify-between bg-white">
          <div>
            {/* Location & Glowing Rating Header */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
              <div className="flex items-center gap-1 text-[#0F3D2E] font-medium">
                <MapPin size={13} className="text-sanchari-gold" />
                <span>{trip.location}</span>
              </div>
              <div className="flex items-center gap-1 text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full group-hover:drop-shadow-[0_0_8px_rgba(212,175,55,0.6)] transition-all">
                <Star size={13} fill="currentColor" />
                <span>{trip.rating} ({trip.reviewCount})</span>
              </div>
            </div>

            {/* Title */}
            <h3 className="text-lg font-serif font-bold text-[#0F3D2E] group-hover:text-sanchari-gold transition-colors line-clamp-1 mb-2">
              {trip.title}
            </h3>

            {/* Duration & Difficulty */}
            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <div className="flex items-center gap-1.5">
                <Clock size={13} />
                <span>{trip.duration}</span>
              </div>
              <span className="text-[11px] font-semibold bg-gray-100 text-gray-700 px-2.5 py-0.5 rounded-md">
                {trip.difficulty}
              </span>
            </div>
          </div>

          {/* Price & Book Action Buttons */}
          <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
            <div className="flex flex-col">
              <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Starts from</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-bold text-[#0F3D2E]">₹{trip.price.toLocaleString()}</span>
                {trip.originalPrice && (
                  <span className="text-xs text-gray-400 line-through">₹{trip.originalPrice.toLocaleString()}</span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <span className="bg-[#0F3D2E] text-white group-hover:bg-sanchari-gold group-hover:text-[#0F3D2E] text-xs font-bold px-4 py-2.5 rounded-full transition-all duration-300 shadow-md flex items-center gap-1 group/btn">
                <span>View Details</span>
                <ArrowRight size={13} className="group-hover/btn:translate-x-1 transition-transform" />
              </span>
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
