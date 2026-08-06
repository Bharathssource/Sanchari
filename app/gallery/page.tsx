"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, Play, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function GalleryPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [activeMedia, setActiveMedia] = useState<{ url: string; title: string; type: "image" | "video" } | null>(null);

  const galleryItems = [
    {
      id: "g1",
      category: "Sunrise Treks",
      title: "Skandagiri Sunrise Cloudbed",
      type: "image" as const,
      url: "/images/hero/hero-sunrise.jpg",
    },
    {
      id: "g2",
      category: "Beach Escapes",
      title: "Gokarna Om Beach Sunset Cliff",
      type: "image" as const,
      url: "/images/destinations/dest-gokarna.jpg",
    },
    {
      id: "g3",
      category: "Mountains",
      title: "Chikmagalur Mullayanagiri Ridge",
      type: "image" as const,
      url: "/images/destinations/dest-chikmagalur.jpg",
    },
    {
      id: "g4",
      category: "Waterfalls",
      title: "Jhari Waterfalls Cascade",
      type: "image" as const,
      url: "/images/gallery/gallery-waterfall.jpg",
    },
    {
      id: "g5",
      category: "Campfire",
      title: "Beachside Campfire Night",
      type: "image" as const,
      url: "/images/gallery/gallery-campfire.jpg",
    },
    {
      id: "g6",
      category: "Mountains",
      title: "4x4 Off-Road Jeep Safari",
      type: "image" as const,
      url: "/images/gallery/gallery-jeep.jpg",
    },
    {
      id: "g7",
      category: "Sunrise Treks",
      title: "Starlit Mountain Summit Ascent",
      type: "image" as const,
      url: "/images/gallery/gallery-trek.jpg",
    },
    {
      id: "g8",
      category: "Beach Escapes",
      title: "Coracle Boat Ride on Kaveri River",
      type: "video" as const,
      url: "/images/hero/hero-expedition-8k.jpg",
    },
  ];

  const categories = ["All", "Sunrise Treks", "Beach Escapes", "Mountains", "Waterfalls", "Campfire"];

  const filteredItems = galleryItems.filter(
    (item) => activeCategory === "All" || item.category === activeCategory
  );

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Photo & Video Gallery" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Camera size={18} />
            <span>Real Moments Captured by Explorers</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Sanchari <span className="text-sanchari-gold">Gallery</span>
          </motion.h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Unfiltered travel memories, sunrise views, campfire nights, and mountain summits from our weekend expeditions across South India.
          </p>
        </div>
      </section>

      {/* Filter Tabs & Gallery Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-12 hide-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-bold px-5 py-2.5 rounded-full transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? "bg-[#0F3D2E] text-sanchari-gold shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-200 border border-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredItems.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.4 }}
                onClick={() => setActiveMedia(item)}
                className="group relative h-72 rounded-3xl overflow-hidden shadow-md border border-black/5 cursor-pointer bg-white"
              >
                <Image
                  src={item.url}
                  alt={item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-colors" />

                {/* Type Icon Badge */}
                <div className="absolute top-4 right-4 z-10 bg-black/60 backdrop-blur-md p-2 rounded-full text-sanchari-gold border border-white/20">
                  {item.type === "video" ? <Play size={16} fill="currentColor" /> : <Camera size={16} />}
                </div>

                {/* Title */}
                <div className="absolute bottom-4 left-4 right-4 z-10">
                  <span className="text-[10px] font-bold text-sanchari-gold uppercase tracking-wider block mb-1">
                    {item.category}
                  </span>
                  <h4 className="font-serif font-bold text-white text-base group-hover:text-sanchari-gold transition-colors line-clamp-1">
                    {item.title}
                  </h4>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </section>

      {/* Media Lightbox */}
      <AnimatePresence>
        {activeMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setActiveMedia(null)}
          >
            <button
              onClick={() => setActiveMedia(null)}
              className="absolute top-6 right-6 text-white hover:text-sanchari-gold p-2"
            >
              <X size={32} />
            </button>

            <div className="relative w-full max-w-4xl h-[75vh] flex flex-col items-center justify-center">
              <div className="relative w-full h-full rounded-2xl overflow-hidden">
                <Image src={activeMedia.url} alt={activeMedia.title} fill sizes="(max-width: 1024px) 100vw, 1024px" className="object-contain" />
              </div>
              <h3 className="text-white font-serif font-bold text-xl mt-4 text-center">
                {activeMedia.title}
              </h3>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
