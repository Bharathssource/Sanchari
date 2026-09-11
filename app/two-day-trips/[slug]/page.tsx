"use client";

import { useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { 
  MapPin, Clock, Heart, Share2, CheckCircle, ExternalLink,
  ChevronRight, AlertCircle, Backpack, MessageCircle, PhoneCall, X
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CtaBanner from "@/components/home/CtaBanner";
import TripCard from "@/components/ui/TripCard";
import BookingModal from "@/components/trips/BookingModal";
import EnquiryForm from "@/components/trips/EnquiryForm";
import { twoDayTrips, getTripBySlug } from "@/data/trips";
import { siteConfig, getPackageWhatsAppUrl } from "@/data/site-config";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function TwoDayTripDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const trip = getTripBySlug(resolvedParams.slug);

  if (!trip) {
    notFound();
  }

  // Booking Modal state
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  // Booking Card State
  const [travelerCount, setTravelerCount] = useState(1);
  const [selectedDate, setSelectedDate] = useState("2026-08-14"); // Upcoming Friday/Weekend
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHighlightsExpanded, setIsHighlightsExpanded] = useState(false);
  const [incExcTab, setIncExcTab] = useState<"inclusions" | "exclusions">("inclusions");
  const [openDays, setOpenDays] = useState<Record<number, boolean>>({ 0: true, 1: true, 2: true });

  const toggleDay = (index: number) => {
    setOpenDays((prev) => ({ ...prev, [index]: !prev[index] }));
  };

  const itineraryByDay = trip.itinerary ? (() => {
    const days: { day: string; title: string; steps: typeof trip.itinerary }[] = [];
    let currentDay = "Day 1";
    let currentTitle = trip.title;
    let currentSteps: typeof trip.itinerary = [];

    for (const step of trip.itinerary) {
      if (step.time.startsWith("Day 0")) {
        if (currentSteps.length > 0) {
          days.push({ day: currentDay, title: currentTitle, steps: currentSteps });
          currentSteps = [];
        }
        currentDay = "Day 0";
        currentTitle = trip.id === "netravati-trek" ? "Departure from Bangalore" : trip.id === "coorg" ? "Departure From Bangalore" : trip.id === "chikmagalur-tour-package" ? "Departure From Bangalore" : trip.id === "gokarna-beach-trek-camping" ? "Departure from Bangalore" : trip.id === "hampi-tour-package" ? "Departure From Bangalore" : trip.id === "dandeli-trip-package" ? "Departure From Bangalore" : trip.id === "dudhsagar-waterfall" ? "Departure from Bangalore" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Departure From Bangalore" : step.title;
        currentSteps.push(step);
      } else if (step.time.startsWith("Day 1")) {
        if (currentSteps.length > 0) {
          days.push({ day: currentDay, title: currentTitle, steps: currentSteps });
          currentSteps = [];
        }
        currentDay = "Day 1";
        currentTitle = trip.id === "netravati-trek" ? "Trek to Netravati Peak" : trip.id === "coorg" ? "Explore Coorg" : trip.id === "chikmagalur-tour-package" ? "Trek to Mullayanagiri Peak" : trip.id === "gokarna-beach-trek-camping" ? "Explore Gokarna Beaches" : trip.id === "hampi-tour-package" ? "Anjanadri Hill and Coracle Ride" : trip.id === "dandeli-trip-package" ? "Adventure Activities" : trip.id === "dudhsagar-waterfall" ? "Trek to Dudhsagar Falls Peak" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Explore Munnar" : step.title;
        currentSteps.push(step);
      } else if (step.time.startsWith("Day 2")) {
        if (currentSteps.length > 0) {
          days.push({ day: currentDay, title: currentTitle, steps: currentSteps });
          currentSteps = [];
        }
        currentDay = "Day 2";
        currentTitle = trip.id === "netravati-trek" ? "Visit Beluru Temple & Samse Tea Estate" : trip.id === "coorg" ? "Visit Golden Temple etc & Back to Bangalore" : trip.id === "chikmagalur-tour-package" ? "Belur Temple & Back to Bangalore" : trip.id === "gokarna-beach-trek-camping" ? "Honnavara Boating & Murdeshwara Temple Visit" : trip.id === "hampi-tour-package" ? "Visit Virupaksha Temple, Vittala Temple and More" : trip.id === "dandeli-trip-package" ? "Sightseeing Places" : trip.id === "dudhsagar-waterfall" ? "Water Activities & Back to Bangalore" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Kolukkumalai Trek & Departure" : step.title;
        currentSteps.push(step);
      } else {
        currentSteps.push(step);
      }
    }
    if (currentSteps.length > 0) {
      days.push({ day: currentDay, title: currentTitle, steps: currentSteps });
    }
    return days;
  })() : [];

  const totalPrice = trip.price * travelerCount;
  const relatedTrips = twoDayTrips.filter((t) => t.id !== trip.id).slice(0, 3);

  const handleBookNowWhatsApp = () => {
    const pkgName = (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Munnar & Kolukkumalai Trek" : trip.title;
    const url = getPackageWhatsAppUrl(pkgName, "booking");
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E]">
      
      {/* Sticky Top Navbar */}
      <Navbar />

      <main className="flex-grow pt-24 md:pt-28">
        
        {/* Breadcrumb & Title Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 sm:pt-4 pb-2">
          <Breadcrumb
            items={[
              { label: "Two Day Trips", href: "/two-day-trips" },
              { label: trip.title },
            ]}
          />

          {/* Title Header */}
          <div className="mt-4 flex flex-col md:flex-row md:flex-wrap md:items-end justify-between gap-y-2.5 gap-x-4">
            {/* 1. Category / Duration Badge: Order 1 Mobile & Desktop */}
            <div className="order-1 flex items-center">
              <span className="inline-flex items-center bg-sanchari-gold text-[#0F3D2E] text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-xs">
                {trip.badge || "2 Days / 1 Night"}
              </span>
            </div>

            {/* 2. Metadata Chips (Age & Tax): Order 6 on Mobile (after Price), Order 1 on Desktop (inline with Category Badge) */}
            {(trip.minAge || trip.tax) && (
              <div className="order-6 md:order-1 flex flex-wrap items-center gap-2">
                {trip.minAge && (
                  <span className="bg-white text-[#0F3D2E] text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border border-gray-200 shadow-xs">
                    Age: {trip.minAge}
                  </span>
                )}
                {trip.tax && (
                  <span className="bg-emerald-50 text-emerald-800 text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-200 shadow-xs">
                    Tax: {trip.tax}
                  </span>
                )}
              </div>
            )}

            {/* 3. Title (Single H1 on entire page): Order 2 Mobile & Desktop (w-full on desktop to wrap to next line) */}
            <h1 className="order-2 md:w-full text-2xl xs:text-3xl md:text-4xl lg:text-5xl font-serif font-black text-[#0F3D2E] leading-snug md:leading-tight break-words tracking-tight mt-0.5 md:mt-1 mb-1 md:mb-3">
              {trip.title}
            </h1>

            {/* 4. Metadata Info: Location, Duration, Price (Stacked on mobile, Inline on desktop - Zero duplication) */}
            <div className="order-3 md:order-3 flex flex-col md:flex-row md:flex-wrap md:items-center gap-y-1.5 md:gap-y-2 md:gap-x-3 text-xs sm:text-sm text-gray-600 font-medium">
              <div className="flex items-center gap-1.5 shrink-0">
                <MapPin size={14} className="text-sanchari-gold shrink-0 sm:w-[15px] sm:h-[15px]" />
                <span>{trip.location}</span>
              </div>

              <span className="text-gray-300 hidden md:inline">•</span>

              <div className="flex items-center gap-1.5 shrink-0">
                <Clock size={14} className="text-sanchari-gold shrink-0 sm:w-[15px] sm:h-[15px]" />
                <span>{trip.duration}</span>
              </div>

              <span className="text-gray-300 hidden md:inline">•</span>

              <div className="flex items-baseline gap-2 shrink-0 pt-0.5 md:pt-0">
                <span className="text-xl sm:text-2xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                  ₹{trip.price.toLocaleString()}
                </span>
                {trip.originalPrice && (
                  <span className="line-through text-xs sm:text-sm font-sans font-medium text-gray-400 tabular-nums">
                    ₹{trip.originalPrice.toLocaleString()}
                  </span>
                )}
                <span className="text-xs font-sans text-gray-500 font-normal">
                  /person
                </span>
              </div>
            </div>

            {/* 5. Mobile Quick Actions: Order 7 (Wishlist & Share) */}
            <div className="order-7 md:hidden flex items-center gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 px-3 rounded-full border transition-all cursor-pointer ${
                  isWishlisted 
                    ? "bg-red-50 text-red-600 border-red-200" 
                    : "bg-white text-gray-700 border-gray-200"
                }`}
                aria-label={isWishlisted ? "Saved to Wishlist" : "Save to Wishlist"}
              >
                <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
                <span>{isWishlisted ? "Saved" : "Wishlist"}</span>
              </button>

              <button
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: trip.title, url: window.location.href }).catch(() => {});
                  } else if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Trip link copied to clipboard!");
                  }
                }}
                className="flex-1 flex items-center justify-center gap-1.5 text-xs font-bold py-2 px-3 bg-white text-gray-700 rounded-full border border-gray-200 transition-all cursor-pointer"
                aria-label="Share trip"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>
            </div>

            {/* 9. Desktop Quick Actions: Order 3 on Desktop (Wishlist & Share on right) */}
            <div className="hidden md:flex md:order-3 md:ml-auto items-center gap-2.5 shrink-0">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full border transition-all cursor-pointer ${
                  isWishlisted 
                    ? "bg-red-50 text-red-600 border-red-200" 
                    : "bg-white text-gray-700 border-gray-200 hover:border-[#0F3D2E]"
                }`}
              >
                <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
                <span>{isWishlisted ? "Saved to Wishlist" : "Wishlist"}</span>
              </button>

              <button
                onClick={() => {
                  if (navigator.clipboard) {
                    navigator.clipboard.writeText(window.location.href);
                    alert("Trip link copied to clipboard!");
                  }
                }}
                className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-white text-gray-700 rounded-full border border-gray-200 hover:border-[#0F3D2E] transition-all cursor-pointer"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>
            </div>
          </div>
        </section>

        {/* Primary Featured Package Image (Single Image per Package) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4">
          <div className="relative w-full h-64 sm:h-80 md:h-[440px] lg:h-[500px] rounded-2xl sm:rounded-3xl overflow-hidden shadow-md">
            <Image
              src={trip.image}
              alt={trip.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 90vw, 1200px"
              className="object-cover"
              priority
            />
          </div>
        </section>

        {/* 2. Main Content Grid (Details & Sticky Booking Sidebar) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-10 items-start">
            
            {/* Left Column: Trip Details Content */}
            <div className="lg:col-span-2 min-w-0 space-y-10">
              
              {/* Activity Feature Icons Bar */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-4">
                  Package Features
                </h3>
                <div className="grid grid-cols-2 xs:grid-cols-4 sm:grid-cols-4 md:grid-cols-8 gap-2.5 text-center">
                  {(trip.featuresList && trip.featuresList.length > 0 ? trip.featuresList : [
                    "Summit", "Trekking", "Guide", "Waterfall", "Sunset", "Homestay", "Meal", "Transport"
                  ]).map((feat, idx) => {
                    const f = feat.toLowerCase();
                    let icon = "✨";
                    let bg = "bg-amber-50/50 hover:bg-amber-100/50";
                    if (f.includes("summit")) { icon = "🏔️"; bg = "bg-amber-50/50 hover:bg-amber-100/50"; }
                    else if (f.includes("zipline")) { icon = "🧗"; bg = "bg-amber-50/50 hover:bg-amber-100/50"; }
                    else if (f.includes("jeep")) { icon = "🚙"; bg = "bg-emerald-50/50 hover:bg-emerald-100/50"; }
                    else if (f.includes("trek")) { icon = "🥾"; bg = "bg-emerald-50/50 hover:bg-emerald-100/50"; }
                    else if (f.includes("guide") || f.includes("captain")) { icon = "🚩"; bg = "bg-blue-50/50 hover:bg-blue-100/50"; }
                    else if (f.includes("temple")) { icon = "🛕"; bg = "bg-purple-50/50 hover:bg-purple-100/50"; }
                    else if (f.includes("swim")) { icon = "🏊"; bg = "bg-cyan-50/50 hover:bg-cyan-100/50"; }
                    else if (f.includes("kayak") || f.includes("boat")) { icon = "🚣"; bg = "bg-cyan-50/50 hover:bg-cyan-100/50"; }
                    else if (f.includes("jacket") || f.includes("safety") || f.includes("life")) { icon = "🦺"; bg = "bg-orange-50/50 hover:bg-orange-100/50"; }
                    else if (f.includes("tent")) { icon = "🏕️"; bg = "bg-amber-50/50 hover:bg-amber-100/50"; }
                    else if (f.includes("room") || f.includes("homestay") || f.includes("dormitory") || f.includes("stay")) { icon = "🏕️"; bg = "bg-[#0F3D2E]/10 hover:bg-[#0F3D2E]/20"; }
                    else if (f.includes("meal") || f.includes("breakfast") || f.includes("dinner") || f.includes("food")) { icon = "🍽️"; bg = "bg-emerald-50/50 hover:bg-emerald-100/50"; }
                    else if (f.includes("transport") || f.includes("transit") || f.includes("bus")) { icon = "🚌"; bg = "bg-blue-50/50 hover:bg-blue-100/50"; }
                    else if (f.includes("permit")) { icon = "🎫"; bg = "bg-rose-50/50 hover:bg-rose-100/50"; }
                    else if (f.includes("campfire")) { icon = "🔥"; bg = "bg-orange-50/50 hover:bg-orange-100/50"; }
                    else if (f.includes("tea") || f.includes("snack")) { icon = "☕"; bg = "bg-amber-50/50 hover:bg-amber-100/50"; }
                    else if (f.includes("waterfall") || f.includes("falls")) { icon = "💦"; bg = "bg-cyan-50/50 hover:bg-cyan-100/50"; }
                    else if (f.includes("sunset") || f.includes("sunrise")) { icon = "🌅"; bg = "bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25"; }
                    return (
                      <div key={idx} className={`flex flex-col items-center gap-1.5 p-2 rounded-2xl ${bg} transition-colors`}>
                        <span className="text-xl">{icon}</span>
                        <span className="text-[10px] font-bold text-[#0F3D2E] truncate max-w-full">{feat}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trip Information & Route Details (Legacy Packages Only) */}
              {(trip.id !== "netravati-trek" && trip.id !== "coorg" && trip.id !== "chikmagalur-tour-package" && trip.id !== "gokarna-beach-trek-camping" && trip.id !== "hampi-tour-package" && trip.id !== "dandeli-trip-package" && trip.id !== "dudhsagar-waterfall" && trip.id !== "munnar-kolukkumalai-treak" && trip.id !== "munnar-kolukkumalai-trek") && (
                <div className="bg-[#0F3D2E] text-white rounded-3xl p-6 md:p-8 shadow-xl border border-sanchari-gold/20 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <MapPin size={20} className="text-sanchari-gold" />
                      <h3 className="text-base sm:text-lg font-serif font-bold text-white">Trip Information & Route Details</h3>
                    </div>
                    <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {trip.duration}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                    <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Destination</span>
                      <span className="text-sm sm:text-base font-serif font-bold text-sanchari-gold">{trip.activityLocation || trip.location}</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Distance from BLR</span>
                      <span className="text-sm sm:text-base font-serif font-bold text-sanchari-gold">{trip.distanceFromBangalore || "As per itinerary"}</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                      <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Transportation</span>
                      <span className="text-sm sm:text-base font-serif font-bold text-sanchari-gold">Non-AC Transit</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Highlights */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                <div className="flex items-center gap-2.5 mb-6">
                  <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">
                    {trip.id === "chikmagalur-tour-package" ? "Chikmagalur Tour Package: Highlights" : trip.id === "netravati-trek" ? "Netravati Trek: Highlights" : trip.id === "coorg" ? "Coorg Tour Package: Highlights" : trip.id === "gokarna-beach-trek-camping" ? "Gokarna Beach Trek: Highlights" : trip.id === "hampi-tour-package" ? "Hampi Tour Package: Highlights" : trip.id === "dandeli-trip-package" ? "Dandeli Trip: Highlights" : trip.id === "dudhsagar-waterfall" ? "Dudhsagar Waterfall: Highlights" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Munnar & Kolukkumalai Trek: Highlights" : "Trip Highlights"}
                  </h2>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(isHighlightsExpanded ? trip.highlights : trip.highlights.slice(0, 4)).map((highlight, index) => (
                    <div key={index} className="flex items-start gap-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <CheckCircle size={18} className="text-sanchari-gold shrink-0 mt-0.5" />
                      <span className="text-xs md:text-sm font-medium text-gray-700 leading-snug">{highlight}</span>
                    </div>
                  ))}
                </div>
                {trip.highlights.length > 4 && (
                  <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() => setIsHighlightsExpanded(!isHighlightsExpanded)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors cursor-pointer"
                    >
                      <span>{isHighlightsExpanded ? "Read Less" : "Read More"}</span>
                      <ChevronRight size={14} className={`transform transition-transform ${isHighlightsExpanded ? "-rotate-90 text-sanchari-gold" : "rotate-90 text-gray-400"}`} />
                    </button>
                  </div>
                )}
              </div>

              {/* Overview */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-6">
                <div className="flex items-center gap-2.5">
                  <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">
                    {trip.id === "chikmagalur-tour-package" ? "Chikmagalur Tour Package: Overview" : trip.id === "netravati-trek" ? "Netravati Trek: Overview" : trip.id === "coorg" ? "Coorg Tour Package: Overview" : trip.id === "gokarna-beach-trek-camping" ? "Gokarna Beach Trek: Overview" : trip.id === "hampi-tour-package" ? "Hampi Tour Package: Overview" : trip.id === "dandeli-trip-package" ? "Dandeli Trip: Overview" : trip.id === "dudhsagar-waterfall" ? "Dudhsagar Waterfall: Overview" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Munnar & Kolukkumalai Trek: Overview" : "Overview"}
                  </h2>
                </div>

                {/* Activity Details Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                    <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Activity Location</span>
                    <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.activityLocation || trip.location}</span>
                  </div>
                  {trip.startingDay && (
                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Starting Day</span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.startingDay}</span>
                    </div>
                  )}
                  {trip.endDay && (
                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">End Day</span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.endDay}</span>
                    </div>
                  )}
                  {trip.activityDuration && (
                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Activity Duration</span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.activityDuration}</span>
                    </div>
                  )}
                  <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                    <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Distance from Bangalore</span>
                    <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.distanceFromBangalore || "Scenic Drive"}</span>
                  </div>
                  {trip.id === "chikmagalur-tour-package" ? (
                    <>
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                        <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Mullayanagiri Height</span>
                        <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">6,330 ft.</span>
                      </div>
                      <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                        <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">Baba Buddangiri Height</span>
                        <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">6,217 ft.</span>
                      </div>
                    </>
                  ) : trip.height && (
                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">
                        {trip.id === "netravati-trek" ? "Netravati Peak Height" : trip.id === "dudhsagar-waterfall" ? "Dudhsagar Falls Height" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Kolukkumalai Height" : "Height"}
                      </span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.height}</span>
                    </div>
                  )}
                  {trip.trekDistance && (
                    <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <span className="text-[10px] text-gray-500 font-bold uppercase block mb-1">
                        {trip.id === "netravati-trek" ? "Netravati Peak Distance" : trip.id === "gokarna-beach-trek-camping" ? "Gokarna Beach Trek Distance" : trip.id === "hampi-tour-package" ? "Explore Hampi" : trip.id === "dudhsagar-waterfall" ? "Dudhsagar Falls Trek Distance" : "Trek Distance"}
                      </span>
                      <span className="text-xs sm:text-sm font-serif font-bold text-[#0F3D2E] block">{trip.trekDistance}</span>
                    </div>
                  )}
                </div>

                {/* About Subhead & Description */}
                <div className="text-sm md:text-base text-gray-600 leading-relaxed font-normal space-y-4 pt-2 border-t border-gray-100">
                  <h3 className="text-base sm:text-lg font-serif font-bold text-[#0F3D2E] mb-2">
                    {trip.id === "chikmagalur-tour-package" ? "About Chikmagalur Tour Package:" : trip.id === "netravati-trek" ? "About Netravati Trek, Chikmagalur:" : trip.id === "coorg" ? "About Coorg Tour Package:" : trip.id === "gokarna-beach-trek-camping" ? "About Gokarna Beach Trek:" : trip.id === "hampi-tour-package" ? "About Hampi Tour Package:" : trip.id === "dandeli-trip-package" ? "About Dandeli Trip Package:" : trip.id === "dudhsagar-waterfall" ? "About Dudhsagar Waterfall Trek, Goa:" : (trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "About Munnar & Kolukkumalai Trek:" : "About the Trip:"}
                  </h3>
                  {(trip.longDescription || trip.description).split("\n\n").map((para, i) => {
                    if (para.includes("[Two Day Trips From Bangalore](/two-day-trips)")) {
                      const parts = para.split("[Two Day Trips From Bangalore](/two-day-trips)");
                      return (
                        <p key={i}>
                          {parts[0]}
                          <Link href="/two-day-trips" className="text-emerald-800 hover:text-sanchari-gold font-bold underline decoration-sanchari-gold/50">
                            Two Day Trips From Bangalore
                          </Link>
                          {parts[1]}
                        </p>
                      );
                    }
                    return <p key={i}>{para}</p>;
                  })}
                </div>
              </div>

              {/* Inclusions & Exclusions with Interactive Tabs */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">
                      Inclusions & Exclusions
                    </h2>
                  </div>
                  <div className="inline-flex p-1 bg-gray-100 rounded-full text-xs font-bold">
                    <button
                      type="button"
                      onClick={() => setIncExcTab("inclusions")}
                      className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
                        incExcTab === "inclusions"
                          ? "bg-amber-600 text-white shadow-xs font-bold"
                          : "text-gray-600 hover:text-[#0F3D2E]"
                      }`}
                    >
                      Inclusion ({trip.inclusions?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncExcTab("exclusions")}
                      className={`px-4 py-2 rounded-full transition-all cursor-pointer ${
                        incExcTab === "exclusions"
                          ? "bg-amber-600 text-white shadow-xs font-bold"
                          : "text-gray-600 hover:text-[#0F3D2E]"
                      }`}
                    >
                      Exclusion ({trip.exclusions?.length || 0})
                    </button>
                  </div>
                </div>

                {incExcTab === "inclusions" && (
                  <div className="bg-emerald-50/40 rounded-2xl p-5 sm:p-6 border border-emerald-100">
                    <h3 className="text-base sm:text-lg font-serif font-bold text-emerald-900 mb-4 flex items-center gap-2">
                      <CheckCircle size={20} className="text-emerald-600 shrink-0" />
                      <span>What&apos;s Included</span>
                    </h3>
                    <ul className="space-y-2.5">
                      {trip.inclusions && trip.inclusions.length > 0 ? (
                        trip.inclusions.map((inc, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-gray-700">
                            <CheckCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                            <span>{inc}</span>
                          </li>
                        ))
                      ) : (
                        <li className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
                          <span className="text-emerald-600 font-bold">•</span>
                          <span>All standard inclusions</span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}

                {incExcTab === "exclusions" && (
                  <div className="bg-red-50/40 rounded-2xl p-5 sm:p-6 border border-red-100">
                    <h3 className="text-base sm:text-lg font-serif font-bold text-red-900 mb-4 flex items-center gap-2">
                      <X size={20} className="text-red-600 shrink-0" />
                      <span>What&apos;s Not Included</span>
                    </h3>
                    <ul className="space-y-2.5">
                      {trip.exclusions && trip.exclusions.length > 0 ? (
                        trip.exclusions.map((exc, i) => (
                          <li key={i} className="flex items-start gap-2.5 text-xs md:text-sm text-gray-700">
                            <X size={15} className="text-red-600 shrink-0 mt-0.5" />
                            <span>{exc}</span>
                          </li>
                        ))
                      ) : (
                        <li className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
                          <span className="text-red-600 font-bold">•</span>
                          <span>Personal expenses</span>
                        </li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              {/* Tour Plan */}
              {trip.itinerary && trip.itinerary.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                      <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">
                        Tour Plan
                      </h2>
                    </div>
                    <span className="text-xs font-bold text-[#0F3D2E] bg-sanchari-gold/20 px-3 py-1 rounded-full uppercase tracking-wider">
                      {trip.duration}
                    </span>
                  </div>

                  <div className="space-y-4">
                    {itineraryByDay.map((dayGroup, dIdx) => {
                      const isOpen = openDays[dIdx] ?? true;
                      return (
                        <div key={dIdx} className="border border-gray-200 rounded-2xl overflow-hidden shadow-2xs">
                          <button
                            type="button"
                            onClick={() => toggleDay(dIdx)}
                            className="w-full flex items-center justify-between p-4 sm:p-5 bg-gray-50 hover:bg-gray-100 transition-colors text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3">
                              <span className="bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                                {dayGroup.day}
                              </span>
                              <span className="text-sm sm:text-base font-serif font-bold text-[#0F3D2E]">
                                {dayGroup.title}
                              </span>
                            </div>
                            <ChevronRight
                              size={20}
                              className={`text-[#0F3D2E] transform transition-transform duration-200 ${
                                isOpen ? "rotate-90 text-sanchari-gold" : "text-gray-400"
                              }`}
                            />
                          </button>

                          {isOpen && (
                            <div className="p-4 sm:p-6 bg-white border-t border-gray-100">
                              <div className="relative pl-6 sm:pl-8 border-l-2 border-sanchari-gold/40 space-y-8">
                                {dayGroup.steps.map((step, sIdx) => (
                                  <div
                                    key={sIdx}
                                    className="relative group transition-transform duration-300 hover:translate-x-1"
                                  >
                                    {/* Timeline Node Dot */}
                                    <div className="absolute -left-[31px] sm:-left-[39px] top-0 w-4 h-4 rounded-full bg-[#0F3D2E] border-2 border-sanchari-gold shadow-md group-hover:scale-125 transition-transform" />

                                    <div className="bg-gray-50 p-4 sm:p-5 rounded-2xl border border-gray-100 group-hover:border-sanchari-gold/30 group-hover:shadow-md transition-all">
                                      <span className="inline-block bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-3 py-1 rounded-full mb-2">
                                        {step.time}
                                      </span>
                                      <h3 className="text-base font-serif font-bold text-[#0F3D2E] mb-1">{step.title}</h3>
                                      <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{step.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pickup Locations */}
              {trip.pickupLocationsList && trip.pickupLocationsList.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">
                      Pickup Points
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {trip.pickupLocationsList.map((loc, i) => (
                      <div key={i} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F3D2E]">
                          <MapPin size={16} className="text-sanchari-gold shrink-0" />
                          {loc.mapUrl ? (
                            <a
                              href={loc.mapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline hover:text-sanchari-gold transition-colors inline-flex items-center gap-1.5"
                            >
                              <span>{loc.location}</span>
                              <ExternalLink size={12} className="text-gray-400" />
                            </a>
                          ) : (
                            <span>{loc.location}</span>
                          )}
                        </div>
                        <span className="bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-3 py-1 rounded-full shrink-0">
                          {loc.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Dropping Points */}
              {trip.droppingPoints && trip.droppingPoints.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2.5 mb-4">
                    <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2">
                      <MapPin size={20} className="text-sanchari-gold" />
                      <span>Dropping Points</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {trip.droppingPoints.map((point, i) => (
                      <div key={i} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2.5">
                          <span className="w-2 h-2 rounded-full bg-sanchari-gold shrink-0" />
                          <span className="text-xs sm:text-sm font-semibold text-[#0F3D2E]">{point}</span>
                        </div>
                        {trip.droppingPointMapUrl && (
                          <a
                            href={trip.droppingPointMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-bold text-emerald-800 hover:text-sanchari-gold inline-flex items-center gap-1"
                          >
                            <span>Map</span>
                            <ExternalLink size={12} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Things To Carry */}
              {trip.thingsToCarry && trip.thingsToCarry.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2.5 mb-6">
                    <div className="w-1.5 h-6 bg-amber-500 rounded-full shrink-0" />
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2">
                      <Backpack size={22} className="text-sanchari-gold" />
                      <span>Things to Carry</span>
                    </h2>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {trip.thingsToCarry.map((item, index) => {
                      const lower = item.toLowerCase();
                      let icon = "🎒";
                      if (lower.includes("shoe") || lower.includes("footwear")) icon = "🥾";
                      else if (lower.includes("water") || lower.includes("bottle")) icon = "💧";
                      else if (lower.includes("torch") || lower.includes("headlamp") || lower.includes("light")) icon = "🔦";
                      else if (lower.includes("clothes") || lower.includes("jacket") || lower.includes("t-shirt") || lower.includes("pants")) icon = "👕";
                      else if (lower.includes("medication") || lower.includes("medical")) icon = "💊";
                      else if (lower.includes("energy") || lower.includes("snack") || lower.includes("chocolate") || lower.includes("food")) icon = "🍫";
                      else if (lower.includes("sun") || lower.includes("cap")) icon = "🧢";
                      else if (lower.includes("toilet") || lower.includes("wipe") || lower.includes("repellent")) icon = "🧴";
                      else if (lower.includes("camera")) icon = "📷";

                      return (
                        <div key={index} className="flex items-center gap-3 bg-amber-50/60 p-3 rounded-2xl border border-amber-100/80 hover:bg-amber-100/60 transition-colors">
                          <span className="text-xl shrink-0">{icon}</span>
                          <span className="text-xs md:text-sm font-medium text-gray-800 leading-snug">{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Trip Important Notes & Guidelines */}
              {trip.notes && trip.notes.length > 0 && (
                <div className="bg-amber-50/70 border border-amber-200/80 rounded-3xl p-6 md:p-8">
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-4 flex items-center gap-2">
                    <AlertCircle size={22} className="text-amber-600" />
                    <span>Important Trip Notes & Guidelines</span>
                  </h2>
                  <ul className="space-y-2.5">
                    {trip.notes.map((note, i) => (
                      <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 leading-relaxed">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* End of Left Column Content */}
            </div>

            {/* Right Column: Sticky Booking Card (Desktop) */}
            <div className="lg:col-span-1 min-w-0 sticky top-28 space-y-6">
              
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-sanchari-gold/20 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-bold uppercase px-3 py-1 rounded-bl-xl tracking-wider">
                  Guaranteed Departure
                </div>

                {/* Price & Offer */}
                <div>
                  <span className="text-xs text-gray-400 font-semibold uppercase block">
                    {(trip.id === "netravati-trek" || trip.id === "coorg" || trip.id === "chikmagalur-tour-package" || trip.id === "gokarna-beach-trek-camping" || trip.id === "hampi-tour-package" || trip.id === "dandeli-trip-package" || trip.id === "dudhsagar-waterfall" || trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Starting from" : "Price per traveler"}
                  </span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{trip.price.toLocaleString()}</span>
                    {trip.originalPrice && (
                      <span className="text-sm font-sans font-medium text-gray-400 line-through tabular-nums">₹{trip.originalPrice.toLocaleString()}</span>
                    )}
                    {trip.discountPercentage && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {trip.discountPercentage}% OFF
                      </span>
                    )}
                  </div>
                  {(trip.id === "netravati-trek" || trip.id === "coorg" || trip.id === "chikmagalur-tour-package" || trip.id === "gokarna-beach-trek-camping" || trip.id === "hampi-tour-package" || trip.id === "dandeli-trip-package" || trip.id === "dudhsagar-waterfall" || trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") && (
                    <div className="text-[11px] text-gray-500 font-medium mt-1">
                      <span>Per Person</span> <span className="text-gray-300">•</span> <span>(Inclusive of all taxes)</span>
                    </div>
                  )}
                </div>

                {/* Seats Left Alert */}
                {trip.seatsLeft && (
                  <div className="bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-2">
                    <AlertCircle size={16} className="text-sanchari-gold shrink-0" />
                    <span>Hurry! Only {trip.seatsLeft} seats left for upcoming batch</span>
                  </div>
                )}

                {/* Date Picker Selector */}
                <div>
                  <label className="text-xs font-bold text-[#0F3D2E] uppercase tracking-wider block mb-2">
                    Select Travel Date
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 cursor-pointer"
                  />
                </div>

                {/* Traveler Count Selector */}
                <div>
                  <label className="text-xs font-bold text-[#0F3D2E] uppercase tracking-wider block mb-2">
                    Number of Travelers
                  </label>
                  <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl p-2">
                    <button
                      onClick={() => setTravelerCount((c) => Math.max(1, c - 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-[#0F3D2E] font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      -
                    </button>
                    <span className="text-sm font-bold text-[#0F3D2E]">{travelerCount} Traveler{travelerCount > 1 ? "s" : ""}</span>
                    <button
                      onClick={() => setTravelerCount((c) => Math.min(10, c + 1))}
                      className="w-8 h-8 rounded-lg bg-white border border-gray-200 text-[#0F3D2E] font-bold hover:bg-gray-100 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total Summary */}
                <div className="pt-4 border-t border-gray-100 flex items-center justify-between text-sm font-bold text-[#0F3D2E]">
                  <span>Total Amount</span>
                  <span className="text-xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{totalPrice.toLocaleString()}</span>
                </div>

                {/* Primary Book Now CTA */}
                <button
                  type="button"
                  onClick={handleBookNowWhatsApp}
                  className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm py-4 rounded-full transition-all duration-300 shadow-lg shadow-[#0F3D2E]/20 text-center block cursor-pointer"
                >
                  Book Now via WhatsApp
                </button>

                {/* Direct Contact Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <a
                    href={getPackageWhatsAppUrl((trip.id === "munnar-kolukkumalai-treak" || trip.id === "munnar-kolukkumalai-trek") ? "Munnar & Kolukkumalai Trek" : trip.title, "enquiry")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white border border-emerald-200/80 py-2.5 rounded-full text-xs font-bold transition-all shadow-2xs"
                  >
                    <MessageCircle size={15} />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={siteConfig.contact.phone.tel}
                    className="flex items-center justify-center gap-1.5 bg-gray-100 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white py-2.5 rounded-full text-xs font-bold transition-all"
                  >
                    <PhoneCall size={15} />
                    <span>Call Us</span>
                  </a>
                </div>
              </div>

              {/* Dedicated Sanchari Enquiry Form */}
              <EnquiryForm tripTitle={trip.title} tripId={trip.id} tripPrice={trip.price} />

            </div>

          </div>
        </section>

        {/* 3. Related Trips Recommendation Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-100 overflow-hidden">
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] mb-8">
            You Might Also Like
          </h2>
          {/* Mobile: 2 Full Cards + Partial 3rd Card Horizontal Swipe Carousel */}
          <div className="flex items-stretch gap-3 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory scroll-smooth sm:hidden -mx-4 px-4 scroll-pl-4">
            {relatedTrips.map((relatedTrip) => (
              <div
                key={relatedTrip.id}
                className="w-[85vw] max-w-[360px] xs:w-[82vw] shrink-0 snap-start flex flex-col"
              >
                <TripCard trip={relatedTrip} />
              </div>
            ))}
            <div className="w-1 shrink-0" aria-hidden="true" />
          </div>
          {/* Tablet & Desktop: Grid */}
          <div className="hidden sm:grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedTrips.map((relatedTrip) => (
              <TripCard key={relatedTrip.id} trip={relatedTrip} />
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <CtaBanner />

      </main>

      {/* Footer */}
      <Footer />

      {/* Floating Widgets */}
      <FloatingWidgets />

      {/* Mobile Bottom Fixed Booking Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 p-4 lg:hidden shadow-2xl flex items-center justify-between">
        <div>
          <span className="text-[10px] text-gray-400 font-bold uppercase block">Total Price</span>
          <span className="text-xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{totalPrice.toLocaleString()}</span>
        </div>

        <button
          type="button"
          onClick={handleBookNowWhatsApp}
          className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-6 py-3 rounded-full shadow-md transition-colors cursor-pointer"
        >
          Book Now via WhatsApp
        </button>
      </div>

      {isBookingOpen && (
        <BookingModal
          trip={trip}
          isOpen={isBookingOpen}
          onClose={() => setIsBookingOpen(false)}
        />
      )}
    </div>
  );
}
