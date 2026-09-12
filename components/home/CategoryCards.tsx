"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import ScrollReveal from "@/components/reactbits/ScrollReveal";

const categories = [
  {
    id: "one-day",
    title: "One Day Trips",
    tagline: "Quick Escapes",
    description: "Day-long wilderness trails, coffee hills & serene waterfalls",
    image: "/images/trips/one-day-adiyogi.jpeg",
    href: "/one-day-trips",
    duration: "1 Day",
  },
  {
    id: "spiritual-one-day",
    title: "Spiritual One Day Trips",
    tagline: "SPIRITUAL ONE DAY",
    description: "Sacred temple architecture, heritage sanctuaries & tranquil pilgrimage trails",
    image: "/images/trips/spiritual-kotilingeshwara.jpeg",
    href: "/spiritual-one-day-trips",
    duration: "1 Day",
  },
  {
    id: "two-day",
    title: "Two Day Trips",
    tagline: "Weekend Immersions",
    description: "Beach camping, plantation stays & coastal cliff headlands",
    image: "/images/trips/two-day-gokarna.jpeg",
    href: "/two-day-trips",
    duration: "2 Days / 1 Night",
  },
  {
    id: "three-day",
    title: "Three Day Trips",
    tagline: "Extended Expeditions",
    description: "Deep Western Ghats traverses & heritage explorations",
    image: "/images/trips/three-day-gokarna-dandeli.jpeg",
    href: "/three-day-trips",
    duration: "3 Days / 2 Nights",
  },
  {
    id: "sunrise",
    title: "Sunrise Treks",
    tagline: "Dawn Ascents",
    description: "Early morning mountain climbs above misty seas of clouds",
    image: "/images/trips/sunrise-skandagiri.jpeg",
    href: "/sunrise-treks",
    duration: "Dawn Trail",
  },
];

export default function CategoryCards() {
  return (
    <section className="pt-4 sm:pt-6 md:pt-10 pb-12 sm:pb-16 md:pb-20 bg-sanchari-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4 md:gap-6">
            <div>
              <span className="text-sanchari-gold font-bold text-xs uppercase tracking-[0.25em] block mb-2 font-serif">
                CURATED EXPEDITION STYLES
              </span>
              <h2 className="text-2xl sm:text-3xl md:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight">
                Explore by Travel Style
              </h2>
            </div>
            <p className="max-w-md text-xs sm:text-sm text-gray-500 font-normal leading-relaxed">
              From crisp dawn summits above rolling clouds to sacred temple sanctums and coastal trails, choose the rhythm of your next Sanchari escape.
            </p>
          </div>
        </ScrollReveal>

        {/* Visual Category Showcase: 5 Responsive Cinematic Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-4">
          {categories.map((cat, idx) => {
            const isLast = idx === 4;
            return (
              <ScrollReveal
                key={cat.id}
                direction="up"
                distance={20}
                duration={0.6}
                delay={idx * 0.08}
                className={isLast ? "col-span-2 lg:col-span-1 h-full" : "h-full"}
              >
                <Link
                  href={cat.href}
                  className={`group relative block w-full rounded-2xl sm:rounded-3xl overflow-hidden border border-black/5 shadow-sm hover:shadow-2xl transition-all duration-700 ease-out ${
                    isLast ? "aspect-[16/9] lg:aspect-[4/5]" : "aspect-[4/5]"
                  }`}
                >
                  {/* Background Photography */}
                  <Image
                    src={cat.image}
                    alt={cat.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 20vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />

                  {/* Dark Editorial Scrim Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/10 transition-opacity duration-500 group-hover:from-black/95" />

                  {/* Top Duration Tag */}
                  <div className="absolute top-2.5 left-2.5 sm:top-4 sm:left-4 z-10">
                    <span className="bg-[#0F3D2E]/80 backdrop-blur-md text-white/90 text-[8px] sm:text-[10px] font-semibold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider border border-white/10">
                      {cat.duration}
                    </span>
                  </div>

                  {/* Top Right Floating Arrow */}
                  <div className="absolute top-2.5 right-2.5 sm:top-4 sm:right-4 z-10 w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white flex items-center justify-center transition-all duration-300 group-hover:bg-sanchari-gold group-hover:text-[#0F3D2E] group-hover:border-sanchari-gold group-hover:rotate-45">
                    <ArrowUpRight size={13} className="sm:w-4 sm:h-4" strokeWidth={2.5} />
                  </div>

                  {/* Bottom Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-6 z-10 flex flex-col">
                    <span className="text-[8px] sm:text-[10px] font-bold uppercase tracking-[0.2em] text-sanchari-gold mb-0.5 sm:mb-1 font-serif truncate">
                      {cat.tagline}
                    </span>
                    <h3 className="font-serif font-bold text-sm sm:text-2xl text-white group-hover:text-sanchari-gold transition-colors duration-300 mb-1 sm:mb-2 leading-snug line-clamp-1 sm:line-clamp-none">
                      {cat.title}
                    </h3>
                    <p className="hidden sm:block text-xs text-white/70 font-normal leading-relaxed line-clamp-2 transition-colors duration-300 group-hover:text-white/90">
                      {cat.description}
                    </p>
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
