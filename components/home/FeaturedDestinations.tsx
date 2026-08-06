"use client";

import { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Star, ChevronRight, ChevronLeft, Calendar } from "lucide-react";

const destinations = [
  {
    id: 1,
    name: "Gokarna",
    slug: "gokarna",
    location: "Karnataka",
    image: "/images/destinations/dest-gokarna.jpg",
    price: "₹3,499",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    tag: "Popular",
    tagBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 2,
    name: "Chikmagalur",
    slug: "chikmagalur",
    location: "Karnataka",
    image: "/images/destinations/dest-chikmagalur.jpg",
    price: "₹3,999",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    tag: "Best Seller",
    tagBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
  {
    id: 3,
    name: "Coorg",
    slug: "coorg",
    location: "Karnataka",
    image: "/images/destinations/dest-coorg.jpg",
    price: "₹4,499",
    duration: "2 Days | 1 Night",
    rating: "4.7",
    tag: "Trending",
    tagBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 4,
    name: "Munnar",
    slug: "munnar",
    location: "Kerala",
    image: "/images/destinations/dest-munnar.jpg",
    price: "₹4,799",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    tag: "Popular",
    tagBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 5,
    name: "Hampi",
    slug: "hampi",
    location: "Karnataka",
    image: "/images/destinations/dest-hampi.jpg",
    price: "₹3,299",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    tag: "Best Seller",
    tagBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
];

export default function FeaturedDestinations() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  // Auto scroll every 6 seconds if not hovered
  useEffect(() => {
    if (isHovered) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 20) {
          scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          scrollRef.current.scrollBy({ left: clientWidth * 0.75, behavior: "smooth" });
        }
      }
    }, 6000);

    return () => clearInterval(interval);
  }, [isHovered]);

  const scrollNext = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      if (scrollLeft + clientWidth >= scrollWidth - 20) {
        scrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        scrollRef.current.scrollBy({ left: clientWidth * 0.75, behavior: "smooth" });
      }
    }
  };

  const scrollPrev = () => {
    if (scrollRef.current) {
      const { clientWidth } = scrollRef.current;
      scrollRef.current.scrollBy({ left: -clientWidth * 0.75, behavior: "smooth" });
    }
  };

  return (
    <section className="py-16 md:py-24 bg-sanchari-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header with Navigation Controls (No Button Overlap) */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-sanchari-gold font-bold text-xs uppercase tracking-widest block mb-1">
              Top Trending Escapes
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E]">
              Popular Destinations
            </h2>
          </motion.div>

          <div className="flex items-center gap-3">
            <button 
              onClick={scrollPrev}
              aria-label="Previous slide"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all cursor-pointer"
            >
              <ChevronLeft size={20} strokeWidth={2.5} />
            </button>
            <button 
              onClick={scrollNext}
              aria-label="Next slide"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all cursor-pointer"
            >
              <ChevronRight size={20} strokeWidth={2.5} />
            </button>

            <motion.a 
              href="/destinations"
              className="ml-2 flex items-center gap-1 text-sm font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors group"
            >
              <span>View All</span>
              <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
            </motion.a>
          </div>
        </div>

        {/* Carousel Container (Production-grade 1 Mobile / 2 Tablet / 4 Desktop) */}
        <div 
          className="relative"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div 
            ref={scrollRef}
            className="flex items-stretch gap-6 overflow-x-auto pb-6 hide-scrollbar snap-x snap-mandatory scroll-smooth"
          >
            {destinations.map((dest) => (
              <motion.div 
                key={dest.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] shrink-0 snap-start bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100 group"
              >
                <Link href={`/destinations/${dest.slug}`} className="flex flex-col justify-between h-full block">
                  {/* Image Container */}
                  <div className="relative h-60 w-full overflow-hidden rounded-t-3xl">
                    <Image 
                      src={dest.image}
                      alt={dest.name}
                      fill
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                    {/* Dark Bottom Gradient for Text Legibility */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent group-hover:from-black/90 transition-all duration-300" />

                    {/* Top Left Tag Badge */}
                    {dest.tag && (
                      <div className={`absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${dest.tagBg} shadow-sm transform group-hover:scale-105 transition-transform`}>
                        {dest.tag}
                      </div>
                    )}

                    {/* Top Right Rating Badge */}
                    <motion.div 
                      whileHover={{ scale: 1.1 }}
                      className="absolute top-3.5 right-3.5 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow-sm"
                    >
                      <Star size={12} fill="#D4AF37" className="text-sanchari-gold animate-pulse" />
                      <span>{dest.rating}</span>
                    </motion.div>

                    {/* Overlay Title & Location with Slide-Up Hover Effect */}
                    <div className="absolute bottom-3.5 left-4 right-4 transform group-hover:-translate-y-1 transition-transform duration-300">
                      <h3 className="text-xl font-serif font-bold text-white tracking-wide leading-tight">
                        {dest.name}
                      </h3>
                      <p className="text-white/80 text-xs font-medium uppercase tracking-wider">
                        {dest.location}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer Details */}
                  <div className="p-4 bg-white flex items-center justify-between border-t border-gray-50">
                    <div className="flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                      <Calendar size={14} className="text-gray-400" />
                      <span>{dest.duration}</span>
                    </div>

                    <div className="text-right">
                      <span className="text-base font-black text-[#0F3D2E] group-hover:text-sanchari-gold transition-colors">{dest.price}</span>
                      <span className="text-[10px] text-gray-400 font-medium block -mt-1">/person</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
}
