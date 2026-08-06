"use client";

import { useState, use } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Star,
  CloudSun,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Sparkles,
  Camera,
  Map,
  X,
  Phone,
  MessageCircle,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { destinationsData } from "@/data/destinations";
import { allTrips } from "@/data/trips";
import TripCard from "@/components/ui/TripCard";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export default function DestinationDetailPage({ params }: DestinationPageProps) {
  const resolvedParams = use(params);
  const destination = destinationsData.find(
    (d) => d.slug === resolvedParams.slug || d.id === resolvedParams.slug
  );

  const [activeTab, setActiveTab] = useState<"things" | "attractions" | "gallery">("things");
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  if (!destination) {
    return (
      <main className="min-h-screen bg-sanchari-bg text-sanchari-text flex flex-col justify-between">
        <Navbar />
        <div className="py-32 px-4 text-center">
          <EmptyState
            type="trips"
            title="Destination Not Found"
            description="The destination page you are trying to visit does not exist or has been relocated."
            actionText="Browse Destinations"
            actionHref="/destinations"
          />
        </div>
        <Footer />
      </main>
    );
  }

  // Filter available trip packages for this destination
  const availablePackages = allTrips.filter(
    (t) =>
      t.location.toLowerCase().includes(destination.title.toLowerCase().split(" ")[0]) ||
      t.location.toLowerCase().includes(destination.id) ||
      t.region.toLowerCase().includes(destination.region.toLowerCase()) ||
      t.title.toLowerCase().includes(destination.id)
  );

  const displayPackages = availablePackages.length > 0 ? availablePackages : allTrips.slice(0, 3);

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Cinematic Hero */}
      <section className="relative h-[70vh] sm:h-[80vh] min-h-[500px] w-full overflow-hidden flex items-end pb-12 sm:pb-16 text-white">
        <Image
          src={destination.heroImage || destination.image}
          alt={destination.title}
          fill
          sizes="100vw"
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E] via-[#0F3D2E]/50 to-transparent" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
          <div className="mb-6">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Destinations", href: "/destinations" },
                { label: destination.title },
              ]}
            />
          </div>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-sanchari-gold text-[#0F3D2E] text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full shadow-md">
                  {destination.state}
                </span>
                <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-amber-400">
                  <Star size={13} fill="currentColor" />
                  <span>{destination.rating} ({destination.reviewCount} reviews)</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight text-white mb-2">
                {destination.title}
              </h1>

              <div className="flex items-center gap-2 text-sanchari-gold text-sm sm:text-base font-semibold">
                <MapPin size={18} />
                <span>{destination.location}</span>
              </div>
            </div>

            {/* Quick Action */}
            <div className="flex items-center gap-3">
              <a
                href="#packages"
                className="bg-sanchari-gold text-[#0F3D2E] hover:bg-white text-xs sm:text-sm font-bold px-6 py-3.5 rounded-full transition-all duration-300 shadow-xl flex items-center gap-2"
              >
                <span>View Packages</span>
                <ArrowRight size={16} />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Overview & Stats Bar */}
      <section className="bg-[#0F3D2E] text-white py-6 border-y border-white/10 shadow-lg relative z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center divide-x divide-white/10">
          <div className="px-2">
            <span className="text-[10px] sm:text-xs text-sanchari-gold uppercase font-bold tracking-widest block mb-1">
              Best Season
            </span>
            <span className="text-xs sm:text-sm font-bold">{destination.bestSeason || "Oct - Mar"}</span>
          </div>

          <div className="px-2">
            <span className="text-[10px] sm:text-xs text-sanchari-gold uppercase font-bold tracking-widest block mb-1">
              Weather
            </span>
            <span className="text-xs sm:text-sm font-bold">{destination.weather?.temperature || "18°C - 26°C"}</span>
          </div>

          <div className="px-2">
            <span className="text-[10px] sm:text-xs text-sanchari-gold uppercase font-bold tracking-widest block mb-1">
              Ideal Duration
            </span>
            <span className="text-xs sm:text-sm font-bold">{destination.duration}</span>
          </div>

          <div className="px-2">
            <span className="text-[10px] sm:text-xs text-sanchari-gold uppercase font-bold tracking-widest block mb-1">
              Packages From
            </span>
            <span className="text-xs sm:text-sm font-bold text-sanchari-gold">₹{destination.price.toLocaleString()}</span>
          </div>
        </div>
      </section>

      {/* Destination Overview & Highlights */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Description & Highlights */}
          <div className="lg:col-span-2 space-y-10">
            <div>
              <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
                Overview
              </span>
              <h2 className="text-3xl font-serif font-bold text-[#0F3D2E] mb-4">
                Discover {destination.title}
              </h2>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
                {destination.longDescription || destination.description}
              </p>
            </div>

            {/* Highlights */}
            {destination.highlights && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-black/5">
                <h3 className="text-xl font-serif font-bold text-[#0F3D2E] mb-6 flex items-center gap-2">
                  <Sparkles className="text-sanchari-gold" size={20} />
                  <span>Destination Highlights</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {destination.highlights.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 size={18} className="text-sanchari-gold shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm font-medium text-gray-700 leading-snug">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tabs for Things to do & Nearby Attractions */}
            <div>
              <div className="flex border-b border-gray-200 gap-6 mb-8">
                <button
                  onClick={() => setActiveTab("things")}
                  className={`pb-3 text-sm font-serif font-bold transition-all relative ${
                    activeTab === "things" ? "text-[#0F3D2E]" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Things To Do
                  {activeTab === "things" && (
                    <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-sanchari-gold" />
                  )}
                </button>

                <button
                  onClick={() => setActiveTab("attractions")}
                  className={`pb-3 text-sm font-serif font-bold transition-all relative ${
                    activeTab === "attractions" ? "text-[#0F3D2E]" : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  Nearby Attractions
                  {activeTab === "attractions" && (
                    <motion.div layoutId="tabUnderline" className="absolute bottom-0 left-0 right-0 h-0.5 bg-sanchari-gold" />
                  )}
                </button>
              </div>

              {activeTab === "things" && destination.thingsToDo && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {destination.thingsToDo.map((thing, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-sanchari-gold bg-sanchari-gold/10 px-2.5 py-1 rounded-full mb-3 inline-block">
                          {thing.category}
                        </span>
                        <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-2">{thing.title}</h4>
                        <p className="text-xs text-gray-500 leading-relaxed font-medium">{thing.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "attractions" && destination.nearbyAttractions && (
                <div className="space-y-4">
                  {destination.nearbyAttractions.map((att, idx) => (
                    <div key={idx} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-serif font-bold text-[#0F3D2E] text-base">{att.name}</h4>
                          <span className="text-[11px] font-bold text-sanchari-gold bg-sanchari-gold/10 px-2 py-0.5 rounded">
                            {att.distance}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 font-medium">{att.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Interactive Map Placeholder */}
            <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-black/5">
              <h3 className="text-xl font-serif font-bold text-[#0F3D2E] mb-4 flex items-center gap-2">
                <Map className="text-sanchari-gold" size={20} />
                <span>Interactive Location Map</span>
              </h3>

              <div className="relative h-64 sm:h-80 w-full rounded-2xl overflow-hidden bg-gray-100 border border-gray-200 flex items-center justify-center text-center p-6">
                <Image
                  src="/images/destinations/dest-gokarna.jpg"
                  alt="Map Placeholder"
                  fill
                  sizes="(max-width: 1024px) 100vw, 800px"
                  className="object-cover opacity-30 blur-[2px]"
                />
                <div className="relative z-10 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-xl max-w-sm">
                  <MapPin size={32} className="text-sanchari-gold mx-auto mb-2 animate-bounce" />
                  <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-1">{destination.title}</h4>
                  <p className="text-xs text-gray-500 mb-4">Coordinates: {destination.coordinates?.lat}, {destination.coordinates?.lng}</p>
                  <a
                    href={`https://maps.google.com/?q=${destination.coordinates?.lat},${destination.coordinates?.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block bg-[#0F3D2E] text-sanchari-gold text-xs font-bold px-4 py-2 rounded-full hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors"
                  >
                    Open in Google Maps
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Weather & Assistance Widget */}
          <div className="space-y-8">
            {/* Weather Box */}
            <div className="bg-[#0F3D2E] text-white rounded-3xl p-6 shadow-xl border border-sanchari-gold/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif font-bold text-lg text-sanchari-gold">Weather & Travel Season</h3>
                <CloudSun size={24} className="text-sanchari-gold" />
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-gray-300">Average Temp</span>
                  <span className="font-bold">{destination.weather?.temperature}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-white/10">
                  <span className="text-gray-300">Condition</span>
                  <span className="font-bold">{destination.weather?.condition}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-300">Peak Months</span>
                  <span className="font-bold text-sanchari-gold">{destination.weather?.bestMonths}</span>
                </div>
              </div>
            </div>

            {/* Assistance Card */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center">
              <h4 className="font-serif font-bold text-[#0F3D2E] text-lg mb-2">Need Customized Plan?</h4>
              <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                Planning a group trip, corporate retreat, or customized itinerary to {destination.title}?
              </p>

              <div className="space-y-3">
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full bg-emerald-600 text-white font-bold text-xs py-3 rounded-full flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors shadow-md"
                >
                  <MessageCircle size={16} />
                  <span>Chat on WhatsApp</span>
                </a>

                <a
                  href="tel:+919876543210"
                  className="w-full bg-[#0F3D2E] text-sanchari-gold font-bold text-xs py-3 rounded-full flex items-center justify-center gap-2 hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors shadow-md"
                >
                  <Phone size={16} />
                  <span>Call Travel Specialist</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Available Packages Grid */}
      <section id="packages" className="py-16 bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
              Book Experiences
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E]">
              Packages for {destination.title}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayPackages.map((trip) => (
              <TripCard key={trip.id} trip={trip} />
            ))}
          </div>
        </div>
      </section>

      {/* Photo Gallery Grid */}
      {destination.gallery && destination.gallery.length > 0 && (
        <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
              Visual Journey
            </span>
            <h2 className="text-3xl font-serif font-bold text-[#0F3D2E]">
              Destination Photo Gallery
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {destination.gallery.map((img, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxImage(img)}
                className="relative h-48 sm:h-60 rounded-2xl overflow-hidden cursor-pointer group shadow-sm"
              >
                <Image
                  src={img}
                  alt={`Gallery ${idx}`}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                  <Camera size={24} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQ Section */}
      {destination.faqs && destination.faqs.length > 0 && (
        <section className="py-16 bg-[#F6F5F0] border-t border-gray-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-serif font-bold text-[#0F3D2E] text-center mb-8">
              Frequently Asked Questions
            </h2>

            <div className="space-y-4">
              {destination.faqs.map((faq, idx) => (
                <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full text-left p-5 flex items-center justify-between font-serif font-bold text-[#0F3D2E] text-base"
                  >
                    <span>{faq.question}</span>
                    <ChevronDown
                      size={18}
                      className={`transition-transform duration-300 text-sanchari-gold ${
                        openFaq === idx ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {openFaq === idx && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-5 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-3"
                      >
                        {faq.answer}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Image Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setLightboxImage(null)}
          >
            <button
              onClick={() => setLightboxImage(null)}
              className="absolute top-6 right-6 text-white hover:text-sanchari-gold p-2"
            >
              <X size={32} />
            </button>
            <div className="relative w-full max-w-4xl h-[80vh]">
              <Image src={lightboxImage} alt="Enlarged" fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-contain" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
