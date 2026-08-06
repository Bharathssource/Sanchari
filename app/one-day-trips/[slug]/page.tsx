"use client";

import { useState, use } from "react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Star, MapPin, Clock, CheckCircle, XCircle, 
  MessageCircle, PhoneCall, Share2, Heart, ShieldCheck, 
  ChevronRight, ChevronLeft, X, Maximize2, AlertCircle, HelpCircle, Backpack 
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CtaBanner from "@/components/home/CtaBanner";
import TripCard from "@/components/ui/TripCard";
import { oneDayTrips } from "@/data/trips";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function OneDayTripDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const trip = oneDayTrips.find((t) => t.slug === resolvedParams.slug);

  if (!trip) {
    notFound();
  }

  // Gallery & Lightbox state
  const galleryImages = trip.gallery && trip.gallery.length > 0 ? trip.gallery : [trip.image, trip.image, trip.image, trip.image];
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Booking Card State
  const [travelerCount, setTravelerCount] = useState(1);
  const [selectedDate, setSelectedDate] = useState("2026-08-08"); // Upcoming Saturday
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  const totalPrice = trip.price * travelerCount;
  const relatedTrips = oneDayTrips.filter((t) => t.id !== trip.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased flex flex-col justify-between selection:bg-sanchari-gold selection:text-[#0F3D2E]">
      
      {/* Sticky Top Navbar */}
      <Navbar />

      <main className="flex-grow pt-24 md:pt-28">
        
        {/* Breadcrumb & Title Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Breadcrumb
            items={[
              { label: "One Day Trips", href: "/one-day-trips" },
              { label: trip.title },
            ]}
          />

          {/* Title Header */}
          <div className="mt-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  {trip.badge || "1 Day Adventure"}
                </span>
                <span className="bg-[#0F3D2E] text-white text-xs font-semibold px-3 py-1 rounded-full">
                  {trip.difficulty} Difficulty
                </span>
                <div className="flex items-center gap-1 text-amber-600 font-bold bg-amber-50 px-3 py-0.5 rounded-full text-xs">
                  <Star size={13} fill="currentColor" />
                  <span>{trip.rating} ({trip.reviewCount} Reviews)</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] leading-tight">
                {trip.title}
              </h1>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-gray-600 mt-2 font-medium">
                <MapPin size={15} className="text-sanchari-gold" />
                <span>{trip.location}</span>
                <span>•</span>
                <Clock size={15} className="text-sanchari-gold" />
                <span>{trip.duration}</span>
              </div>
            </div>

            {/* Quick Actions (Wishlist & Share) */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsWishlisted(!isWishlisted)}
                className={`flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-full border transition-all ${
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
                className="flex items-center gap-1.5 text-xs font-bold px-4 py-2 bg-white text-gray-700 rounded-full border border-gray-200 hover:border-[#0F3D2E] transition-all"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>
            </div>
          </div>
        </section>

        {/* 1. Hero Image Gallery */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 rounded-3xl overflow-hidden shadow-md">
            
            {/* Main Featured Image */}
            <div 
              className="lg:col-span-3 relative h-72 sm:h-96 md:h-[480px] cursor-pointer group overflow-hidden"
              onClick={() => setIsLightboxOpen(true)}
            >
              <Image
                src={galleryImages[activeImageIndex]}
                alt={trip.title}
                fill
                sizes="(max-width: 1024px) 100vw, 75vw"
                className="object-cover group-hover:scale-105 transition-transform duration-700"
                priority
              />
              <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors" />
              
              <button 
                className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-md text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 shadow-lg"
                onClick={() => setIsLightboxOpen(true)}
              >
                <Maximize2 size={14} />
                <span>View Full Gallery ({galleryImages.length} photos)</span>
              </button>
            </div>

            {/* Thumbnails Column */}
            <div className="hidden lg:grid grid-cols-1 gap-3 h-[480px]">
              {galleryImages.slice(0, 4).map((img, index) => (
                <div
                  key={index}
                  onClick={() => setActiveImageIndex(index)}
                  className={`relative h-full rounded-2xl overflow-hidden cursor-pointer border-2 transition-all ${
                    activeImageIndex === index ? "border-sanchari-gold scale-98 shadow-md" : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  <Image src={img} alt={`Gallery thumbnail ${index + 1}`} fill sizes="(max-width: 1024px) 25vw, 200px" className="object-cover" />
                </div>
              ))}
            </div>

          </div>
        </section>

        {/* 2. Main Content Grid (Details & Sticky Booking Sidebar) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10 items-start">
            
            {/* Left Column: Trip Details Content */}
            <div className="lg:col-span-2 space-y-10">
              
              {/* Activity Feature Icons Bar (Reference Mockup) */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 grid grid-cols-4 sm:grid-cols-8 gap-3 text-center">
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-amber-50/50 hover:bg-amber-100/50 transition-colors">
                  <span className="text-xl">🏔️</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Summit</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-emerald-50/50 hover:bg-emerald-100/50 transition-colors">
                  <span className="text-xl">🥾</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Trekking</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-blue-50/50 hover:bg-blue-100/50 transition-colors">
                  <span className="text-xl">🚩</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Guide</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-purple-50/50 hover:bg-purple-100/50 transition-colors">
                  <span className="text-xl">🛕</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Temple</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 transition-colors">
                  <span className="text-xl">🌅</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Sunset</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-[#0F3D2E]/10 hover:bg-[#0F3D2E]/20 transition-colors">
                  <span className="text-xl">🏰</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Fort</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-emerald-50/50 hover:bg-emerald-100/50 transition-colors">
                  <span className="text-xl">🍽️</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Meal</span>
                </div>
                <div className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-blue-50/50 hover:bg-blue-100/50 transition-colors">
                  <span className="text-xl">🚌</span>
                  <span className="text-[10px] font-bold text-[#0F3D2E]">Transport</span>
                </div>
              </div>

              {/* Adventure Statistics & Key Facts Card */}
              <div className="bg-gradient-to-br from-[#0F3D2E] to-[#164E3D] text-white rounded-3xl p-6 md:p-8 shadow-xl border border-sanchari-gold/20 relative overflow-hidden">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📊</span>
                    <h3 className="text-base sm:text-lg font-serif font-bold text-white">Adventure Statistics & Key Metrics</h3>
                  </div>
                  <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Score: 9.5 / 10
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Peak Elevation</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">1,450m</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Total Distance</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">8.0 km</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Calories Burned</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">~1,250 kcal</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Photo Spots</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">5 Prime</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Best Season</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">Oct - Mar</span>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10">
                    <span className="text-[10px] text-gray-300 font-bold uppercase block mb-1">Temperature</span>
                    <span className="text-lg font-serif font-bold text-sanchari-gold">18°C - 24°C</span>
                  </div>
                </div>
              </div>

              {/* Highlights */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-6 flex items-center gap-2">
                  <span>Trip Highlights</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {trip.highlights.map((highlight, index) => (
                    <div key={index} className="flex items-start gap-3 bg-gray-50 p-3.5 rounded-2xl border border-gray-100">
                      <CheckCircle size={18} className="text-sanchari-gold shrink-0 mt-0.5" />
                      <span className="text-xs md:text-sm font-medium text-gray-700 leading-snug">{highlight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Difficulty & Fitness Level Meter */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-serif font-bold text-[#0F3D2E]">Trek Difficulty & Fitness Rating</h3>
                  <span className="bg-sanchari-gold/20 text-[#0F3D2E] text-xs font-bold px-3 py-1 rounded-full border border-sanchari-gold/30">
                    {trip.difficulty} Level
                  </span>
                </div>
                <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden flex">
                  <div className={`h-full transition-all duration-1000 ${trip.difficulty === "Easy" ? "w-1/3 bg-emerald-500" : trip.difficulty === "Moderate" ? "w-2/3 bg-amber-500" : "w-full bg-red-500"}`} />
                </div>
                <div className="grid grid-cols-3 text-[11px] text-gray-500 font-semibold">
                  <span>Beginner Friendly</span>
                  <span className="text-center">Moderate Stamina</span>
                  <span className="text-right">High Endurance</span>
                </div>
              </div>

              {/* Overview & Description */}
              <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-4">Overview</h2>
                <p className="text-sm md:text-base text-gray-600 leading-relaxed font-normal">
                  {trip.longDescription || trip.description}
                </p>
              </div>

              {/* Vertical Itinerary Timeline */}
              {trip.itinerary && trip.itinerary.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-6">
                    Full Itinerary Timeline
                  </h2>

                  <div className="relative pl-6 sm:pl-8 border-l-2 border-sanchari-gold/40 space-y-8">
                    {trip.itinerary.map((step, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -15 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: index * 0.08 }}
                        className="relative group"
                      >
                        {/* Timeline Node Dot */}
                        <div className="absolute -left-[31px] sm:-left-[39px] top-0 w-4 h-4 rounded-full bg-[#0F3D2E] border-2 border-sanchari-gold shadow-md" />

                        <div className="bg-gray-50 p-4 sm:p-5 rounded-2xl border border-gray-100">
                          <span className="inline-block bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-3 py-1 rounded-full mb-2">
                            {step.time}
                          </span>
                          <h3 className="text-base font-serif font-bold text-[#0F3D2E] mb-1">{step.title}</h3>
                          <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">{step.description}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Inclusions & Exclusions Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Inclusions */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-emerald-100">
                  <h3 className="text-lg font-serif font-bold text-emerald-900 mb-4 flex items-center gap-2">
                    <CheckCircle size={20} className="text-emerald-600" />
                    <span>What&apos;s Included</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {trip.inclusions?.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
                        <span className="text-emerald-600 font-bold">•</span>
                        <span>{inc}</span>
                      </li>
                    )) || <li>All standard inclusions</li>}
                  </ul>
                </div>

                {/* Exclusions */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-red-100">
                  <h3 className="text-lg font-serif font-bold text-red-900 mb-4 flex items-center gap-2">
                    <XCircle size={20} className="text-red-600" />
                    <span>What&apos;s Not Included</span>
                  </h3>
                  <ul className="space-y-2.5">
                    {trip.exclusions?.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs md:text-sm text-gray-700">
                        <span className="text-red-600 font-bold">•</span>
                        <span>{exc}</span>
                      </li>
                    )) || <li>Personal expenses</li>}
                  </ul>
                </div>

              </div>

              {/* Things To Carry */}
              {trip.thingsToCarry && trip.thingsToCarry.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-6 flex items-center gap-2">
                    <Backpack size={22} className="text-sanchari-gold" />
                    <span>Things To Carry</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {trip.thingsToCarry.map((item, index) => {
                      const lower = item.toLowerCase();
                      let icon = "🎒";
                      if (lower.includes("shoe") || lower.includes("footwear")) icon = "🥾";
                      else if (lower.includes("water") || lower.includes("bottle")) icon = "💧";
                      else if (lower.includes("torch") || lower.includes("headlamp") || lower.includes("light")) icon = "🔦";
                      else if (lower.includes("jacket") || lower.includes("windcheater") || lower.includes("clothes")) icon = "🧥";
                      else if (lower.includes("id") || lower.includes("proof")) icon = "🪪";
                      else if (lower.includes("camera") || lower.includes("photo")) icon = "📷";
                      else if (lower.includes("cap") || lower.includes("hat")) icon = "🧢";
                      else if (lower.includes("power") || lower.includes("bank")) icon = "🔋";
                      else if (lower.includes("medi") || lower.includes("first aid")) icon = "🩹";

                      return (
                        <div key={index} className="flex items-center gap-3 bg-amber-50/60 p-3 rounded-2xl border border-amber-100/80 hover:bg-amber-100/60 transition-colors">
                          <span className="text-xl">{icon}</span>
                          <span className="text-xs md:text-sm font-medium text-gray-800">{item}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Pickup Locations Table */}
              {trip.pickupLocationsList && trip.pickupLocationsList.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-4">
                    Bengaluru Pickup Locations & Timings
                  </h2>
                  <div className="space-y-3">
                    {trip.pickupLocationsList.map((loc, i) => (
                      <div key={i} className="flex items-center justify-between p-3.5 bg-gray-50 rounded-2xl border border-gray-100">
                        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0F3D2E]">
                          <MapPin size={16} className="text-sanchari-gold" />
                          <span>{loc.location}</span>
                        </div>
                        <span className="bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-3 py-1 rounded-full">
                          {loc.time}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQs Collapsible Accordion */}
              {trip.faqs && trip.faqs.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E] mb-6 flex items-center gap-2">
                    <HelpCircle size={22} className="text-sanchari-gold" />
                    <span>Frequently Asked Questions</span>
                  </h2>

                  <div className="space-y-3">
                    {trip.faqs.map((faq, index) => {
                      const isOpen = openFaqIndex === index;
                      return (
                        <div key={index} className="border border-gray-100 rounded-2xl overflow-hidden">
                          <button
                            onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                            className="w-full flex items-center justify-between p-4 text-left font-bold text-sm text-[#0F3D2E] hover:bg-gray-50 transition-colors"
                          >
                            <span>{faq.question}</span>
                            <ChevronRight size={18} className={`transform transition-transform ${isOpen ? "rotate-90 text-sanchari-gold" : "text-gray-400"}`} />
                          </button>
                          {isOpen && (
                            <div className="p-4 pt-0 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-50 bg-gray-50/50">
                              {faq.answer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Why Book With Sanchari Trust Section */}
              <div className="bg-[#0F3D2E] text-white rounded-3xl p-6 md:p-8 shadow-lg relative overflow-hidden">
                <div className="relative z-10">
                  <span className="text-[#D4AF37] text-xs font-bold uppercase tracking-widest block mb-1">
                    The Sanchari Advantage
                  </span>
                  <h2 className="text-xl md:text-2xl font-serif font-bold text-white mb-6">
                    Why Book Your Trip With Sanchari?
                  </h2>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                      <span className="text-2xl sm:text-3xl font-serif font-black text-[#D4AF37] block">10,000+</span>
                      <span className="text-[11px] text-gray-200 font-semibold block mt-1">Happy Travelers</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                      <span className="text-2xl sm:text-3xl font-serif font-black text-[#D4AF37] block">100%</span>
                      <span className="text-[11px] text-gray-200 font-semibold block mt-1">Verified Guides</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                      <span className="text-2xl sm:text-3xl font-serif font-black text-[#D4AF37] block">24x7</span>
                      <span className="text-[11px] text-gray-200 font-semibold block mt-1">On-Trek Support</span>
                    </div>
                    <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                      <span className="text-2xl sm:text-3xl font-serif font-black text-[#D4AF37] block">0 Hidden</span>
                      <span className="text-[11px] text-gray-200 font-semibold block mt-1">Cost Guarantee</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* User Reviews */}
              {trip.reviews && trip.reviews.length > 0 && (
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-gray-100">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl md:text-2xl font-serif font-bold text-[#0F3D2E]">Traveler Reviews</h2>
                    <div className="flex items-center gap-1.5 bg-amber-50 text-amber-700 px-3 py-1 rounded-full text-xs font-bold">
                      <Star size={14} fill="currentColor" />
                      <span>{trip.rating} out of 5.0</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {trip.reviews.map((rev) => (
                      <div key={rev.id} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative w-9 h-9 rounded-full overflow-hidden bg-gray-200 border border-sanchari-gold/40">
                              <Image src={rev.avatar} alt={rev.name} fill sizes="36px" className="object-cover" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-bold text-[#0F3D2E]">{rev.name}</h4>
                                <span className="bg-emerald-100 text-emerald-800 text-[9px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                                  <ShieldCheck size={10} />
                                  <span>Verified Traveler</span>
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400">{rev.date}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} size={12} fill="currentColor" />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 leading-relaxed">{rev.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Sticky Booking Card (Desktop) */}
            <div className="lg:col-span-1 sticky top-28 space-y-6">
              
              <div className="bg-white rounded-3xl p-6 shadow-xl border border-sanchari-gold/20 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-bold uppercase px-3 py-1 rounded-bl-xl tracking-wider">
                  Guaranteed Departure
                </div>

                {/* Price & Offer */}
                <div>
                  <span className="text-xs text-gray-400 font-semibold uppercase block">Price per traveler</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl font-serif font-black text-[#0F3D2E]">₹{trip.price.toLocaleString()}</span>
                    {trip.originalPrice && (
                      <span className="text-sm text-gray-400 line-through font-medium">₹{trip.originalPrice.toLocaleString()}</span>
                    )}
                    {trip.discountPercentage && (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-0.5 rounded-full">
                        {trip.discountPercentage}% OFF
                      </span>
                    )}
                  </div>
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
                  <span className="text-xl text-[#0F3D2E]">₹{totalPrice.toLocaleString()}</span>
                </div>

                {/* Primary Book Now CTA */}
                <button
                  onClick={() => alert(`Proceeding to checkout for ${trip.title} (${travelerCount} travelers) on ${selectedDate}`)}
                  className="w-full bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm py-4 rounded-full transition-all duration-300 shadow-lg shadow-[#0F3D2E]/20 text-center block"
                >
                  Book Now (Instant Confirmation)
                </button>

                {/* Direct Contact Buttons */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <a
                    href="https://wa.me/919876543210"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-1.5 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white py-2.5 rounded-full text-xs font-bold transition-all"
                  >
                    <MessageCircle size={15} />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href="tel:919876543210"
                    className="flex items-center justify-center gap-1.5 bg-gray-100 text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-white py-2.5 rounded-full text-xs font-bold transition-all"
                  >
                    <PhoneCall size={15} />
                    <span>Call Us</span>
                  </a>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* 3. Related Trips Recommendation Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 border-t border-gray-100">
          <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] mb-8">
            You Might Also Like
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
          <span className="text-xl font-serif font-black text-[#0F3D2E]">₹{totalPrice.toLocaleString()}</span>
        </div>

        <button
          onClick={() => alert(`Proceeding to checkout for ${trip.title} (${travelerCount} travelers) on ${selectedDate}`)}
          className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-6 py-3 rounded-full shadow-md transition-colors"
        >
          Book Now
        </button>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <AnimatePresence>
        {isLightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
          >
            <button
              onClick={() => setIsLightboxOpen(false)}
              className="absolute top-6 right-6 text-white hover:text-sanchari-gold"
            >
              <X size={28} />
            </button>

            <button
              onClick={() => setActiveImageIndex((prev) => (prev > 0 ? prev - 1 : galleryImages.length - 1))}
              className="absolute left-6 text-white hover:text-sanchari-gold p-2"
            >
              <ChevronLeft size={36} />
            </button>

            <div className="relative w-full max-w-4xl h-[70vh]">
              <Image
                src={galleryImages[activeImageIndex]}
                alt="Full preview"
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
              />
            </div>

            <button
              onClick={() => setActiveImageIndex((prev) => (prev < galleryImages.length - 1 ? prev + 1 : 0))}
              className="absolute right-6 text-white hover:text-sanchari-gold p-2"
            >
              <ChevronRight size={36} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
