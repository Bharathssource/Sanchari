"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Compass, Search, Heart, Calendar, MessageSquare, ShoppingBag, ArrowRight } from "lucide-react";

interface EmptyStateProps {
  type: "search" | "wishlist" | "trips" | "bookings" | "reviews" | "cart";
  title?: string;
  description?: string;
  actionText?: string;
  actionHref?: string;
  onActionClick?: () => void;
}

export default function EmptyState({
  type,
  title,
  description,
  actionText,
  actionHref = "/search",
  onActionClick,
}: EmptyStateProps) {
  const getIcon = () => {
    switch (type) {
      case "search":
        return <Search className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
      case "wishlist":
        return <Heart className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
      case "cart":
        return <ShoppingBag className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
      case "bookings":
        return <Calendar className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
      case "reviews":
        return <MessageSquare className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
      case "trips":
      default:
        return <Compass className="w-12 h-12 text-sanchari-gold stroke-[1.5]" />;
    }
  };

  const getDefaults = () => {
    switch (type) {
      case "search":
        return {
          title: "No Matching Adventures Found",
          description: "We couldn't find any trips matching your exact search criteria. Try adjusting your filters or destination keywords.",
          actionText: "Explore All Trips",
          actionHref: "/search",
        };
      case "wishlist":
        return {
          title: "Your Wishlist is Empty",
          description: "You haven't saved any trips to your wishlist yet. Tap the heart icon on any trip card to save your dream escapes here.",
          actionText: "Discover Experiences",
          actionHref: "/search",
        };
      case "cart":
        return {
          title: "Your Travel Cart is Empty",
          description: "You haven't reserved any trip seats yet. Explore handpicked getaways and start your journey today!",
          actionText: "Explore All Trips",
          actionHref: "/search",
        };
      case "bookings":
        return {
          title: "No Active Bookings",
          description: "You have no upcoming trip reservations right now. Ready for your next unforgettable journey?",
          actionText: "Plan a Trip",
          actionHref: "/search",
        };
      case "reviews":
        return {
          title: "No Reviews Yet",
          description: "Be the first traveler to share your feedback and memories for this adventure!",
          actionText: "Write First Review",
          actionHref: "#",
        };
      case "trips":
      default:
        return {
          title: "No Trips Available",
          description: "There are currently no scheduled departures in this category. Check back soon or explore other destinations.",
          actionText: "View All Destinations",
          actionHref: "/destinations",
        };
    }
  };

  const defaults = getDefaults();
  const finalTitle = title || defaults.title;
  const finalDescription = description || defaults.description;
  const finalActionText = actionText || defaults.actionText;
  const finalActionHref = actionHref || defaults.actionHref;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center text-center p-8 sm:p-12 my-8 max-w-lg mx-auto bg-white/60 backdrop-blur-md rounded-3xl border border-[#0F3D2E]/10 shadow-lg"
    >
      <div className="relative mb-6">
        <div className="w-24 h-24 rounded-full bg-[#0F3D2E]/5 border border-sanchari-gold/20 flex items-center justify-center shadow-inner">
          {getIcon()}
        </div>
        <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-sanchari-gold animate-ping opacity-75" />
      </div>

      <h3 className="text-2xl font-serif font-bold text-[#0F3D2E] mb-3">
        {finalTitle}
      </h3>

      <p className="text-sm text-gray-600 leading-relaxed mb-8 max-w-md">
        {finalDescription}
      </p>

      {onActionClick ? (
        <button
          onClick={onActionClick}
          className="inline-flex items-center gap-2 bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm px-6 py-3.5 rounded-full transition-all duration-300 shadow-md group"
        >
          <span>{finalActionText}</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </button>
      ) : (
        <Link
          href={finalActionHref}
          className="inline-flex items-center gap-2 bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm px-6 py-3.5 rounded-full transition-all duration-300 shadow-md group"
        >
          <span>{finalActionText}</span>
          <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
        </Link>
      )}
    </motion.div>
  );
}
