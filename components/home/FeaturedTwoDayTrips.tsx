"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Star, ChevronRight, ChevronLeft, Heart, Calendar, Flame, Sun } from "lucide-react";

const twoDayTrips = [
  {
    id: 1,
    name: "Coorg Coffee Estate & Camping",
    location: "Karnataka",
    image: "/images/destinations/dest-coorg.jpg",
    price: "₹3,999",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    seatsLeft: "4 seats left",
    badge: "Best Seller",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
    bestSeason: "Best: Oct-Mar",
  },
  {
    id: 2,
    name: "Chikkamagaluru Peak Trek",
    location: "Karnataka",
    image: "/images/destinations/dest-gokarna.jpg",
    price: "₹3,799",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    seatsLeft: "8 seats left",
    badge: "Popular This Week",
    badgeBg: "bg-[#0F3D2E] text-white",
    bestSeason: "Best: Sep-Feb",
  },
  {
    id: 3,
    name: "Munnar Tea Hills Retreat",
    location: "Kerala",
    image: "/images/destinations/dest-munnar.jpg",
    price: "₹4,799",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    seatsLeft: "3 seats left",
    badge: "Luxury Getaway",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
    bestSeason: "Best: Sep-May",
  },
  {
    id: 4,
    name: "Hampi Boulder & Heritage Escape",
    location: "Karnataka",
    image: "/images/destinations/dest-hampi.jpg",
    price: "₹3,299",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    seatsLeft: "10 seats left",
    badge: "Heritage",
    badgeBg: "bg-[#0F3D2E] text-white",
    bestSeason: "Best: Oct-Feb",
  },
  {
    id: 5,
    name: "Sakleshpur Waterfall & Railway Trek",
    location: "Karnataka",
    image: "/images/gallery/gallery-waterfall.jpg",
    price: "₹3,599",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    seatsLeft: "6 seats left",
    badge: "Trending",
    badgeBg: "bg-[#0F3D2E] text-white",
    bestSeason: "Best: Aug-Feb",
  },
  {
    id: 6,
    name: "Wayanad Rainforest & Cave Safari",
    location: "Kerala",
    image: "/images/gallery/gallery-[#0F3D2E].jpg",
    price: "₹4,299",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    seatsLeft: "5 seats left",
    badge: "Nature Special",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
    bestSeason: "Best: Oct-May",
  },
  {
    id: 7,
    name: "Ooty Misty Nilgiri Retreat",
    location: "Tamil Nadu",
    image: "/images/hero/hero-sunrise.jpg",
    price: "₹4,499",
    duration: "2 Days | 1 Night",
    rating: "4.8",
    seatsLeft: "7 seats left",
    badge: "Weekend Special",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
    bestSeason: "Best: Oct-Jun",
  },
  {
    id: 8,
    name: "Kodaikanal Lake & Pine Forest",
    location: "Tamil Nadu",
    image: "/images/gallery/gallery-campfire.jpg",
    price: "₹4,699",
    duration: "2 Days | 1 Night",
    rating: "4.9",
    seatsLeft: "2 seats left",
    badge: "Best Seller",
    badgeBg: "bg-[#0F3D2E] text-white",
    bestSeason: "Best: Sep-May",
  },
];

export default function FeaturedTwoDayTrips() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [wishlisted, setWishlisted] = useState<number[]>([]);

  const toggleWishlist = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setWishlisted((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === "left" ? -320 : 320,
        behavior: "smooth",
      });
    }
  };

  return (
    <section className="py-16 md:py-24 bg-white relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-sanchari-gold font-bold text-xs uppercase tracking-widest block mb-1">
              Immersive Weekend Retreats
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E]">
              Featured Two Day Trips
            </h2>
          </motion.div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scroll("left")}
              aria-label="Previous Two Day Trips"
              className="w-10 h-10 rounded-full bg-sanchari-bg text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll("right")}
              aria-label="Next Two Day Trips"
              className="w-10 h-10 rounded-full bg-sanchari-bg text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Carousel Container */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-6 hide-scrollbar snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing"
        >
          {twoDayTrips.map((trip) => {
            const isLiked = wishlisted.includes(trip.id);
            return (
              <motion.div
                key={trip.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -8, scale: 1.01 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                className="min-w-[280px] sm:min-w-[310px] max-w-[310px] snap-start bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer border border-gray-100 group"
              >
                {/* Image Container */}
                <div className="relative h-56 w-full overflow-hidden rounded-t-3xl">
                  <Image
                    src={trip.image}
                    alt={trip.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                    sizes="310px"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Badge */}
                  <div className={`absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full ${trip.badgeBg} shadow-sm`}>
                    {trip.badge}
                  </div>

                  {/* Wishlist Heart */}
                  <button
                    onClick={(e) => toggleWishlist(trip.id, e)}
                    className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-white hover:text-red-500 transition-colors"
                  >
                    <Heart size={16} fill={isLiked ? "#EF4444" : "none"} className={isLiked ? "text-red-500" : ""} />
                  </button>

                  {/* Rating Badge */}
                  <div className="absolute bottom-3.5 right-3.5 bg-black/60 backdrop-blur-md text-white text-xs font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Star size={12} fill="#D4AF37" className="text-sanchari-gold" />
                    <span>{trip.rating}</span>
                  </div>

                  {/* Title & Location */}
                  <div className="absolute bottom-3.5 left-4 right-16">
                    <h3 className="text-lg font-serif font-bold text-white leading-tight">
                      {trip.name}
                    </h3>
                    <p className="text-white/80 text-[11px] font-medium uppercase tracking-wider">
                      {trip.location}
                    </p>
                  </div>
                </div>

                {/* Details */}
                <div className="p-4 bg-white flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 font-medium">
                    <span className="flex items-center gap-1">
                      <Calendar size={13} className="text-gray-400" />
                      {trip.duration}
                    </span>
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                      <Sun size={13} />
                      {trip.bestSeason}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <div>
                      <span className="text-lg font-black text-[#0F3D2E]">{trip.price}</span>
                      <span className="text-[10px] text-gray-400 font-medium block -mt-1">/person</span>
                    </div>

                    <button className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-4 py-2 rounded-full transition-all duration-300">
                      Book Now
                    </button>
                  </div>
                </div>

              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
