"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Clock, Heart, Users, Share2, MessageCircle, PhoneCall } from "lucide-react";
import { Trip } from "@/types/trip";
import { useWishlist } from "@/lib/wishlist-context";
import { getPackageWhatsAppUrl } from "@/data/site-config";
import SpotlightCard from "@/components/reactbits/SpotlightCard";
import EnquiryModal from "@/components/trips/EnquiryModal";

interface TripCardProps {
  trip: Trip;
  variant?: "default" | "catalogue";
}

export default function TripCard({ trip, variant = "default" }: TripCardProps) {
  const { toggleWishlist, isWishlisted } = useWishlist();
  const wishlisted = isWishlisted(trip.id);
  const [copied, setCopied] = useState(false);
  const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);

  const handleBookNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getPackageWhatsAppUrl(trip.title, "booking");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleWhatsAppEnquiry = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = getPackageWhatsAppUrl(trip.title, "enquiry");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(trip);
  };

  const handleRequestCallback = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsEnquiryModalOpen(true);
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const relativeUrl =
      trip.category === "three-day"
        ? `/three-day-trips/${trip.slug}`
        : trip.category === "two-day"
        ? `/two-day-trips/${trip.slug}`
        : trip.category === "sunrise"
        ? `/sunrise-treks/${trip.slug}`
        : `/one-day-trips/${trip.slug}`;
    const shareUrl = typeof window !== "undefined" ? window.location.origin + relativeUrl : "";
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: trip.title,
          text: trip.description,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard if share was cancelled or failed
      }
    }

    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const originalPrice = trip.originalPrice ?? (trip.price + 500);

  const detailUrl =
    trip.category === "three-day"
      ? `/three-day-trips/${trip.slug}`
      : trip.category === "two-day"
      ? `/two-day-trips/${trip.slug}`
      : trip.category === "sunrise"
      ? `/sunrise-treks/${trip.slug}`
      : `/one-day-trips/${trip.slug}`;

  // MOBILE LISTING PACKAGE CARD (Vertical Stack on Listing Pages)
  const renderMobileListingCard = () => (
    <div className="block md:hidden relative w-full bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow group flex flex-col h-full">
      {/* Full Card Navigation Link Overlay */}
      <Link
        href={detailUrl}
        className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold rounded-2xl"
        aria-label={`View expedition details for ${trip.title}`}
      />

      {/* 1. Large Package Image (Single image, consistent aspect ratio, stable dimensions) */}
      <div className="relative aspect-[16/10] w-full overflow-hidden shrink-0 bg-stone-100 pointer-events-none">
        <Image
          src={trip.image}
          alt={trip.title}
          fill
          sizes="(max-width: 768px) 100vw, 400px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {trip.badge && (
          <div className="absolute top-2.5 left-2.5 z-20">
            <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[9.5px] sm:text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-sanchari-gold/30 shadow-xs block">
              {trip.badge}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 xs:p-4.5 sm:p-5 flex flex-col flex-grow justify-between bg-white pointer-events-none">
        <div>
          {/* Location */}
          <div className="flex items-center gap-1 text-[11px] sm:text-xs text-sanchari-gold font-sans font-semibold uppercase tracking-wider mb-1">
            <MapPin size={11} className="text-sanchari-gold shrink-0" />
            <span className="truncate">{trip.location}</span>
          </div>

          {/* 2. Package Title: Prominent Editorial Serif, Natural Wrapping (No truncation/ellipsis) */}
          <h3 className="text-base xs:text-lg sm:text-xl font-serif font-bold text-[#0F3D2E] leading-snug break-words">
            {trip.title}
          </h3>

          {/* 3. Duration: Below title */}
          <div className="flex items-center gap-1.5 text-xs sm:text-sm text-gray-500 font-medium mt-1.5 flex-wrap">
            <Clock size={13} className="text-sanchari-gold shrink-0" />
            <span>{trip.duration}</span>
            {trip.startingDay && (
              <span className="text-[#0F3D2E] font-bold text-[10px] sm:text-[11px] bg-sanchari-gold/15 px-2 py-0.5 rounded-full ml-1 whitespace-nowrap">
                {trip.startingDay === "Friday" ? "Departs Fri Night" : `Departs ${trip.startingDay}`}
              </span>
            )}
          </div>
        </div>

        {/* 4. Horizontal Divider */}
        <div className="w-full border-t border-gray-100 my-3 xs:my-3.5" />

        {/* 5, 6, 7, 8, 9. Price & Mobile Actions */}
        <div className="pointer-events-auto relative z-20">
          <div className="flex flex-col min-[500px]:flex-row min-[500px]:items-center min-[500px]:justify-between gap-2.5">
            {/* Phone row (< 500px): Price on left, WhatsApp + Share on right */}
            <div className="flex items-center justify-between gap-2 w-full min-[500px]:w-auto">
              {/* 5 & 6. Price: Dominant Current Price + Struck Display Price */}
              <div className="flex flex-col min-w-0">
                <div className="flex items-baseline gap-2 shrink-0">
                  <span className="text-xl xs:text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                    ₹{trip.price.toLocaleString()}
                  </span>
                  {originalPrice && (
                    <span className="text-xs xs:text-sm font-sans font-medium text-gray-400 line-through tabular-nums">
                      ₹{originalPrice.toLocaleString()}
                    </span>
                  )}
                  <span className="text-[11px] font-sans text-gray-500 font-medium">
                    /person
                  </span>
                </div>
                {trip.additionalChargeNotice && (
                  <span className="text-[10px] font-bold text-amber-800 mt-0.5">
                    Coracle ride +₹500
                  </span>
                )}
              </div>

              {/* 7 & 8. Quick Action Icons on phone (< 500px): WhatsApp & Share */}
              <div className="flex min-[500px]:hidden items-center gap-1.5 xs:gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleWhatsAppEnquiry}
                  aria-label={`Chat on WhatsApp for ${trip.title}`}
                  className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs shrink-0"
                >
                  <MessageCircle size={18} />
                </button>

                <button
                  type="button"
                  onClick={handleShare}
                  aria-label={`Share ${trip.title}`}
                  className="w-10 h-10 rounded-full bg-stone-100 text-gray-700 hover:bg-gray-200 border border-gray-200 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs relative shrink-0"
                >
                  <Share2 size={17} />
                  {copied && (
                    <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] bg-black/90 text-white px-2 py-0.5 rounded shadow whitespace-nowrap z-30">
                      Copied!
                    </span>
                  )}
                </button>
              </div>
            </div>

            {/* Wider mobile (>= 500px up to 767px): Inline WhatsApp + Share + Request Callback */}
            <div className="hidden min-[500px]:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleWhatsAppEnquiry}
                aria-label={`Chat on WhatsApp for ${trip.title}`}
                className="w-10 h-10 rounded-full bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs shrink-0"
              >
                <MessageCircle size={18} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label={`Share ${trip.title}`}
                className="w-10 h-10 rounded-full bg-stone-100 text-gray-700 hover:bg-gray-200 border border-gray-200 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs relative shrink-0"
              >
                <Share2 size={17} />
                {copied && (
                  <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] bg-black/90 text-white px-2 py-0.5 rounded shadow whitespace-nowrap z-30">
                    Copied!
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={handleRequestCallback}
                aria-label={`Request callback for ${trip.title}`}
                className="h-10 px-4 rounded-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold transition-all duration-300 shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 tracking-wider uppercase whitespace-nowrap"
              >
                <PhoneCall size={13} className="shrink-0" />
                <span>Request Callback</span>
              </button>
            </div>

            {/* Phone (< 500px): Full-width Request Callback CTA */}
            <div className="block min-[500px]:hidden w-full">
              <button
                type="button"
                onClick={handleRequestCallback}
                aria-label={`Request callback for ${trip.title}`}
                className="w-full h-11 rounded-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold transition-all duration-300 shadow-xs flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 tracking-wider uppercase whitespace-nowrap"
              >
                <PhoneCall size={14} className="shrink-0" />
                <span>Request Callback</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // MOBILE CAROUSEL PACKAGE CARD (Horizontal Swipe on Homepage: 2 full cards + partial third)
  const renderMobileCarouselCard = () => (
    <div className="block md:hidden relative w-full bg-white rounded-2xl border border-gray-200/90 overflow-hidden shadow-xs hover:shadow-md transition-shadow group flex flex-col h-full">
      {/* Full Card Navigation Link Overlay */}
      <Link
        href={detailUrl}
        className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold rounded-2xl"
        aria-label={`View expedition details for ${trip.title}`}
      />

      {/* 1. Package Image (Aspect 4:3, single image, badge top-left) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden shrink-0 bg-stone-100 pointer-events-none">
        <Image
          src={trip.image}
          alt={trip.title}
          fill
          sizes="(max-width: 768px) 50vw, 300px"
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {trip.badge && (
          <div className="absolute top-2 left-2 z-20">
            <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[8.5px] xs:text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider border border-sanchari-gold/30 shadow-xs block">
              {trip.badge}
            </span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="p-2.5 xs:p-3 sm:p-3.5 flex flex-col flex-grow justify-between bg-white pointer-events-none">
        <div>
          {/* Location Tag */}
          <div className="flex items-center gap-1 text-[9.5px] xs:text-[10px] text-sanchari-gold font-bold uppercase tracking-wider mb-1">
            <MapPin size={9} className="text-sanchari-gold shrink-0" />
            <span className="truncate">{trip.location}</span>
          </div>

          {/* 2. Package Title: Prominent Editorial Serif, Natural Wrapping */}
          <h3 className="text-xs xs:text-sm font-serif font-bold text-[#0F3D2E] leading-snug break-words">
            {trip.title}
          </h3>

          {/* 3. Duration: Below title */}
          <div className="flex items-center flex-wrap gap-1 text-[10px] xs:text-[10.5px] text-gray-500 font-medium mt-1">
            <Clock size={10} className="text-sanchari-gold shrink-0" />
            <span>{trip.duration}</span>
            {trip.startingDay && (
              <span className="text-[#0F3D2E] font-bold text-[8.5px] xs:text-[9px] bg-sanchari-gold/15 px-1.5 py-0.5 rounded-full ml-0.5 whitespace-nowrap">
                {trip.startingDay === "Friday" ? "Departs Fri" : `Departs ${trip.startingDay}`}
              </span>
            )}
          </div>
        </div>

        {/* 4. Horizontal Divider */}
        <div className="w-full border-t border-gray-100 my-2" />

        {/* 5, 6, 7, 8, 9. Price & Mobile Carousel Actions */}
        <div className="pointer-events-auto relative z-20">
          {/* Price Row */}
          <div className="flex items-baseline justify-between gap-1 mb-2">
            <div className="flex flex-col min-w-0">
              <div className="flex items-baseline gap-1.5 min-w-0">
                <span className="text-base xs:text-lg font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                  ₹{trip.price.toLocaleString()}
                </span>
                {originalPrice && (
                  <span className="text-xs xs:text-sm font-sans font-medium text-gray-400 line-through tabular-nums">
                    ₹{originalPrice.toLocaleString()}
                  </span>
                )}
              </div>
              {trip.additionalChargeNotice && (
                <span className="text-[9px] font-bold text-amber-800">
                  Coracle ride +₹500
                </span>
              )}
            </div>
            <span className="text-[10px] xs:text-[11px] font-sans text-gray-500 shrink-0 font-medium">
              /person
            </span>
          </div>

          {/* Action Buttons Row: WhatsApp + Share + Request Callback */}
          <div className="flex items-center gap-1 xs:gap-1.5 w-full">
            <button
              type="button"
              onClick={handleWhatsAppEnquiry}
              aria-label={`Chat on WhatsApp for ${trip.title}`}
              className="flex-1 h-8 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-200/80 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs"
            >
              <MessageCircle size={14} />
            </button>

            <button
              type="button"
              onClick={handleShare}
              aria-label={`Share ${trip.title}`}
              className="w-8 h-8 rounded-xl bg-stone-100 text-gray-700 hover:bg-gray-200 border border-gray-200 transition-all flex items-center justify-center cursor-pointer active:scale-95 shadow-2xs relative shrink-0"
            >
              <Share2 size={13} />
              {copied && (
                <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] bg-black/90 text-white px-2 py-0.5 rounded shadow whitespace-nowrap z-30">
                  Copied!
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={handleRequestCallback}
              aria-label={`Request callback for ${trip.title}`}
              className="flex-1 h-8 rounded-xl bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-[9.5px] xs:text-[10px] font-bold transition-all duration-300 shadow-xs flex items-center justify-center gap-1 cursor-pointer active:scale-95 tracking-wider uppercase whitespace-nowrap"
            >
              <PhoneCall size={11} className="shrink-0" />
              <span className="hidden min-[380px]:inline text-[9px]">Callback</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (variant === "catalogue") {
    return (
      <div className="relative h-full group">
        {/* Top Right Actions (Wishlist on all devices, Share on desktop/tablet) - Single shared element */}
        <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 flex items-center gap-1.5 z-30 pointer-events-auto">
          <button
            type="button"
            onClick={handleShare}
            aria-label={`Share ${trip.title}`}
            className="hidden md:flex p-2 rounded-full bg-black/50 backdrop-blur-md text-white/90 hover:text-sanchari-gold transition-colors duration-200 relative cursor-pointer"
          >
            <Share2 size={13} strokeWidth={2} />
            {copied && (
              <span className="absolute -bottom-6 right-0 text-[8px] bg-black/80 text-white px-1.5 py-0.5 rounded whitespace-nowrap">
                Copied!
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={handleWishlist}
            aria-label={wishlisted ? `Remove ${trip.title} from Wishlist` : `Add ${trip.title} to Wishlist`}
            className={`p-2 rounded-full bg-black/50 backdrop-blur-md transition-colors duration-200 cursor-pointer ${
              wishlisted ? "text-red-500" : "text-white/90 hover:text-red-500"
            }`}
          >
            <Heart size={14} strokeWidth={2} fill={wishlisted ? "currentColor" : "none"} />
          </button>
        </div>

        {/* Mobile Listing Package Card */}
        {renderMobileListingCard()}

        {/* Desktop / Tablet Catalogue Card (100% Unchanged for >= 768px) */}
        <div className="hidden md:flex flex-col h-full">
          <SpotlightCard
            spotlightColor="rgba(212, 175, 55, 0.08)"
            size={340}
            className="bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-500 ease-out border border-gray-200/80 sm:border-black/5 flex flex-col h-full relative"
          >
            {/* Full Card Navigation Link Overlay */}
            <Link
              href={detailUrl}
              className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold rounded-2xl sm:rounded-3xl"
              aria-label={`View expedition details for ${trip.title}`}
            />

            {/* 1. Package Image Container: Generous 16:10 aspect ratio on mobile, tall on desktop */}
            <div className="relative aspect-[16/10] sm:aspect-auto sm:h-64 md:h-72 w-full overflow-hidden shrink-0 pointer-events-none bg-stone-100">
              <Image
                src={trip.image}
                alt={trip.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Dark Gradient Overlay for Editorial Contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10 group-hover:from-black/85 transition-colors duration-500" />

              {/* Top Left Badge (Restrained badge) */}
              {trip.badge && (
                <div className="absolute top-2.5 left-2.5 sm:top-3.5 sm:left-3.5 z-20">
                  <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[9.5px] sm:text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border border-sanchari-gold/30 shadow-xs block">
                    {trip.badge}
                  </span>
                </div>
              )}

              {/* Bottom Left Seats Pill if present */}
              {trip.seatsLeft && (
                <div className="hidden sm:flex absolute bottom-3 left-3 bg-[#0F3D2E]/90 backdrop-blur-md text-white text-[11px] font-medium px-3 py-1 rounded-full items-center gap-1.5 shadow-sm border border-white/10 z-20">
                  <Users size={12} className="text-sanchari-gold shrink-0" />
                  <span className="truncate">{trip.seatsLeft} left</span>
                </div>
              )}
            </div>

            {/* Card Body */}
            <div className="p-4 sm:p-5 md:p-6 flex flex-col flex-grow justify-between bg-white pointer-events-none">
              <div>
                {/* 2. Duration Row */}
                <div className="flex items-center flex-wrap text-xs sm:text-sm text-gray-600 mb-1.5 sm:mb-2 gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-gray-700">
                    <Clock size={14} className="text-sanchari-gold shrink-0" />
                    <span>{trip.duration}</span>
                  </div>
                  {trip.startingDay && (
                    <span className="text-[#0F3D2E] font-bold text-[10px] sm:text-[11px] bg-sanchari-gold/15 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {trip.startingDay === "Friday" ? "Departs Fri Night" : `Departs ${trip.startingDay}`}
                    </span>
                  )}
                </div>

                {/* Location Tag */}
                <div className="flex items-center gap-1 text-sanchari-gold font-sans font-semibold uppercase tracking-wider text-[10.5px] sm:text-xs mb-1.5 sm:mb-2">
                  <MapPin size={11} className="shrink-0 text-sanchari-gold" />
                  <span className="truncate">{trip.location}</span>
                </div>

                {/* 3. Package Name: Prominent Editorial Serif, Natural Wrapping */}
                <h3 className="text-base sm:text-lg md:text-xl font-serif font-bold text-[#0F3D2E] group-hover:text-sanchari-gold transition-colors duration-300 leading-snug mb-3 sm:mb-4">
                  {trip.title}
                </h3>
              </div>

              {/* Price Area & Action Buttons */}
              <div className="pt-3 border-t border-gray-100 flex flex-col gap-2.5 mt-auto pointer-events-auto relative z-20">
                {/* 4. Price Area */}
                <div className="flex items-baseline justify-between gap-1">
                  <div className="flex flex-col min-w-0">
                    <span className="text-[9.5px] sm:text-[10px] text-gray-400 uppercase font-semibold tracking-wider">
                      Starting from
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl sm:text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                        ₹{trip.price.toLocaleString()}
                      </span>
                      {originalPrice && (
                        <span className="text-xs sm:text-sm font-sans font-medium text-gray-400 line-through tabular-nums">
                          ₹{originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                    {trip.additionalChargeNotice && (
                      <span className="text-[10px] font-bold text-amber-800 mt-0.5">
                        Coracle ride +₹500
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] sm:text-xs text-gray-500 font-medium">
                    per adult
                  </span>
                </div>

                {/* 5. Action Buttons: [BOOK NOW] and [WHATSAPP] */}
                <div className="grid grid-cols-2 gap-2 sm:gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={handleBookNow}
                    aria-label={`Book now for ${trip.title} via WhatsApp`}
                    className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold py-2.5 sm:py-3 px-2 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center cursor-pointer active:scale-95 text-center tracking-wider uppercase whitespace-nowrap"
                  >
                    <span>BOOK NOW</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleWhatsAppEnquiry}
                    aria-label={`WhatsApp for ${trip.title}`}
                    className="bg-[#F6F5F0] hover:bg-emerald-600 text-[#0F3D2E] hover:text-white text-xs font-bold py-2.5 sm:py-3 px-2 rounded-full transition-all duration-300 border border-[#0F3D2E]/15 hover:border-emerald-600 flex items-center justify-center gap-1 sm:gap-1.5 cursor-pointer active:scale-95 text-center shadow-2xs group/wa tracking-wider uppercase whitespace-nowrap"
                  >
                    <MessageCircle className="w-3.5 h-3.5 shrink-0 text-emerald-600 group-hover/wa:text-white transition-colors" />
                    <span>WHATSAPP</span>
                  </button>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </div>

        {/* Shared Enquiry Modal */}
        <EnquiryModal
          trip={trip}
          isOpen={isEnquiryModalOpen}
          onClose={() => setIsEnquiryModalOpen(false)}
        />
      </div>
    );
  }

  return (
    <div className="relative h-full group">
      {/* Top Right Actions (Wishlist on all devices, Share on desktop/tablet) - Single shared element */}
      <div className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 flex items-center gap-1.5 z-30 pointer-events-auto">
        <button
          type="button"
          onClick={handleShare}
          aria-label={`Share ${trip.title}`}
          className="hidden md:flex p-2 rounded-full bg-black/50 backdrop-blur-md text-white/90 hover:text-sanchari-gold transition-colors duration-200 relative cursor-pointer"
        >
          <Share2 size={13} strokeWidth={2} />
          {copied && (
            <span className="absolute -bottom-6 right-0 text-[8px] bg-black/80 text-white px-1.5 py-0.5 rounded whitespace-nowrap">
              Copied!
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wishlisted ? `Remove ${trip.title} from Wishlist` : `Add ${trip.title} to Wishlist`}
          className={`p-2 rounded-full bg-black/50 backdrop-blur-md transition-colors duration-200 cursor-pointer ${
            wishlisted ? "text-red-500" : "text-white/90 hover:text-red-500"
          }`}
        >
          <Heart size={14} strokeWidth={2} fill={wishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      {/* Mobile-Only Package Card (Carousel Variant for Homepage) */}
      {renderMobileCarouselCard()}

      {/* Desktop / Tablet Default Card (100% Unchanged for >= 768px) */}
      <div className="hidden md:flex flex-col h-full">
        {/* React Bits Spotlight Card: Subtle Gold Ambient Glow & Restrained 3-4px Lift */}
        <SpotlightCard
          spotlightColor="rgba(212, 175, 55, 0.08)"
          size={340}
          className="bg-white rounded-xl sm:rounded-3xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-500 ease-out border border-black/5 flex flex-col h-full relative"
        >
          {/* Full Card Navigation Link Overlay */}
          <Link
            href={detailUrl}
            className="absolute inset-0 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold rounded-xl sm:rounded-3xl"
            aria-label={`View expedition details for ${trip.title}`}
          />

          {/* Image Container with Consistent Editorial Proportions (4:3 aspect on phone, fixed tall on desktop) */}
          <div className="relative aspect-[4/3] sm:aspect-auto sm:h-64 md:h-68 w-full overflow-hidden shrink-0 pointer-events-none bg-stone-100">
            <Image
              src={trip.image}
              alt={trip.title}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            
            {/* Dark Gradient Overlay for Editorial Contrast */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10 group-hover:from-black/85 transition-colors duration-500" />

            {/* Top Left Badge (At most ONE restrained badge on mobile) */}
            {trip.badge && (
              <div className="absolute top-1.5 left-1.5 xs:top-2 xs:left-2 sm:top-3.5 sm:left-3.5 z-20">
                <span className="bg-[#0F3D2E]/90 backdrop-blur-md text-sanchari-gold text-[7.5px] xs:text-[8px] sm:text-[10px] font-bold px-1.5 xs:px-2 py-0.5 sm:px-3 sm:py-1 rounded-full uppercase tracking-wider border border-sanchari-gold/30 shadow-xs max-w-[80px] xs:max-w-[90px] sm:max-w-none truncate block">
                  {trip.badge}
                </span>
              </div>
            )}

            {/* Bottom Seats Left Pill (Visible on tablet/desktop, omitted on phone to prevent badge stacking over photo) */}
            {trip.seatsLeft && (
              <div className="hidden sm:flex absolute bottom-3 left-3 bg-[#0F3D2E]/90 backdrop-blur-md text-white text-[11px] font-medium px-3 py-1 rounded-full items-center gap-1.5 shadow-sm border border-white/10 z-20">
                <Users size={12} className="text-sanchari-gold shrink-0" />
                <span className="truncate">{trip.seatsLeft} left</span>
              </div>
            )}
          </div>

          {/* Editorial Card Content */}
          <div className="p-2 xs:p-2.5 sm:p-5 md:p-6 flex flex-col flex-grow justify-between bg-white pointer-events-none">
            <div>
              {/* Location */}
              <div className="flex items-center text-[8.5px] xs:text-[9px] sm:text-xs mb-1 sm:mb-1.5 gap-1">
                <div className="flex items-center gap-0.5 xs:gap-1 text-sanchari-gold font-sans font-semibold uppercase tracking-wider truncate text-[8px] xs:text-[9px] sm:text-xs">
                  <MapPin size={9} className="shrink-0 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3 text-sanchari-gold" />
                  <span className="truncate">{trip.location}</span>
                </div>
              </div>

              {/* Package Title: Confident Editorial Serif, natural wrapping, line-clamp-2 */}
              <h3 className="text-[11.5px] xs:text-xs sm:text-lg md:text-xl font-serif font-bold text-[#0F3D2E] group-hover:text-sanchari-gold transition-colors duration-300 line-clamp-2 mb-1 sm:mb-2 leading-snug sm:leading-tight min-h-[1.9rem] xs:min-h-[2.1rem] sm:min-h-[2.5rem]">
                {trip.title}
              </h3>

              {/* Duration */}
              <div className="flex items-center text-[8.5px] xs:text-[9px] sm:text-xs text-gray-500 mb-1.5 xs:mb-2 sm:mb-3 gap-1">
                <div className="flex items-center gap-1 text-gray-500 truncate text-[8.5px] xs:text-[9px] sm:text-xs">
                  <Clock size={9} className="text-gray-400 shrink-0 xs:w-2.5 xs:h-2.5 sm:w-3 sm:h-3" />
                  <span className="font-medium truncate">{trip.duration}</span>
                </div>
              </div>
            </div>

            {/* Price & Action Container */}
            <div className="pt-2 sm:pt-3 border-t border-gray-100 flex flex-col gap-1.5 sm:gap-2.5 mt-auto pointer-events-auto relative z-20">
              {/* Price Row */}
              <div className="flex items-baseline justify-between gap-1">
                <div className="flex flex-col min-w-0">
                  <span className="text-[8px] xs:text-[8.5px] sm:text-[10px] text-gray-400 uppercase font-semibold tracking-wider truncate">
                    Starting from
                  </span>
                  <div className="flex items-baseline gap-1.5 sm:gap-2">
                    <span className="text-base xs:text-lg sm:text-xl md:text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                      ₹{trip.price.toLocaleString()}
                    </span>
                    {originalPrice && (
                      <span className="text-[10px] xs:text-[11px] sm:text-xs font-sans font-medium text-gray-400 line-through inline shrink-0 tabular-nums">
                        ₹{originalPrice.toLocaleString()}
                      </span>
                    )}
                  </div>
                  {trip.additionalChargeNotice && (
                    <span className="text-[8.5px] xs:text-[9px] font-bold text-amber-800 mt-0.5">
                      Coracle ride +₹500
                    </span>
                  )}
                </div>
              </div>

              {/* Intentional Dual Action Row: [BOOK NOW] and [WHATSAPP] */}
              <div className="grid grid-cols-2 gap-1 xs:gap-1.5 sm:gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleBookNow}
                  aria-label={`Book now for ${trip.title} via WhatsApp`}
                  className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-[8.5px] xs:text-[9.5px] sm:text-xs font-bold py-1.5 sm:py-2.5 px-1 xs:px-1.5 sm:px-2 rounded-full transition-all duration-300 shadow-xs flex items-center justify-center cursor-pointer active:scale-95 text-center tracking-tight xs:tracking-normal sm:tracking-wide uppercase whitespace-nowrap"
                >
                  <span>BOOK NOW</span>
                </button>

                <button
                  type="button"
                  onClick={handleWhatsAppEnquiry}
                  aria-label={`WhatsApp for ${trip.title}`}
                  className="bg-[#F6F5F0] hover:bg-emerald-600 text-[#0F3D2E] hover:text-white text-[8.5px] xs:text-[9.5px] sm:text-xs font-bold py-1.5 sm:py-2.5 px-1 xs:px-1.5 sm:px-2 rounded-full transition-all duration-300 border border-[#0F3D2E]/15 hover:border-emerald-600 flex items-center justify-center gap-0.5 xs:gap-1 sm:gap-1.5 cursor-pointer active:scale-95 text-center shadow-2xs group/wa tracking-tight xs:tracking-normal sm:tracking-wide uppercase whitespace-nowrap"
                >
                  <MessageCircle className="w-2.5 h-2.5 xs:w-3 xs:h-3 sm:w-3.5 sm:h-3.5 shrink-0 text-emerald-600 group-hover/wa:text-white transition-colors" />
                  <span>WHATSAPP</span>
                </button>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Shared Enquiry Modal */}
      <EnquiryModal
        trip={trip}
        isOpen={isEnquiryModalOpen}
        onClose={() => setIsEnquiryModalOpen(false)}
      />
    </div>
  );
}
