"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Star, ChevronRight, ChevronLeft, Heart, Calendar, Users, Flame } from "lucide-react";

const oneDayTrips = [
  {
    id: 1,
    name: "Skandagiri Sunrise Trek",
    location: "Chikkaballapur",
    image: "/images/hero/hero-sunrise.jpg",
    price: "₹1,299",
    duration: "1 Day",
    rating: "4.9",
    seatsLeft: "6 seats left",
    badge: "Weekend Special",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
  {
    id: 2,
    name: "Nandi Hills Dawn Escape",
    location: "Bangalore Rural",
    image: "/images/destinations/dest-gokarna.jpg",
    price: "₹999",
    duration: "1 Day",
    rating: "4.8",
    seatsLeft: "12 seats left",
    badge: "Popular This Week",
    badgeBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 3,
    name: "Hogenakkal Waterfalls Tour",
    location: "Tamil Nadu Border",
    image: "/images/gallery/gallery-waterfall.jpg",
    price: "₹1,599",
    duration: "1 Day",
    rating: "4.8",
    seatsLeft: "4 seats left",
    badge: "Trending",
    badgeBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 4,
    name: "Adiyogi Isha Yoga Retreat",
    location: "Chikkaballapur",
    image: "/images/destinations/dest-hampi.jpg",
    price: "₹1,199",
    duration: "1 Day",
    rating: "4.9",
    seatsLeft: "10 seats left",
    badge: "New Arrival",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
  {
    id: 5,
    name: "Shivanasamudra Falls & Talakadu",
    location: "Mandya",
    image: "/images/gallery/gallery-waterfall.jpg",
    price: "₹1,499",
    duration: "1 Day",
    rating: "4.7",
    seatsLeft: "8 seats left",
    badge: "Weekend Special",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
  {
    id: 6,
    name: "Anthargange Cave Trek & Rappelling",
    location: "Kolar",
    image: "/images/gallery/gallery-trek.jpg",
    price: "₹1,399",
    duration: "1 Day",
    rating: "4.8",
    seatsLeft: "5 seats left",
    badge: "Adventure",
    badgeBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 7,
    name: "Savandurga Monolith Climb",
    location: "Ramanagara",
    image: "/images/destinations/dest-coorg.jpg",
    price: "₹1,249",
    duration: "1 Day",
    rating: "4.8",
    seatsLeft: "14 seats left",
    badge: "Popular",
    badgeBg: "bg-[#0F3D2E] text-white",
  },
  {
    id: 8,
    name: "Mysore Heritage & Palace Tour",
    location: "Mysore",
    image: "/images/destinations/dest-munnar.jpg",
    price: "₹1,699",
    duration: "1 Day",
    rating: "4.9",
    seatsLeft: "9 seats left",
    badge: "Culture",
    badgeBg: "bg-[#D4AF37] text-[#0F3D2E]",
  },
];

export default function FeaturedOneDayTrips() {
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
    <section className="py-16 md:py-24 bg-sanchari-bg relative overflow-hidden border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Title & Subtitle */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-sanchari-gold font-bold text-xs uppercase tracking-widest block mb-1">
              Quick & Refreshing Escapes
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E]">
              Featured One Day Trips
            </h2>
          </motion.div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => scroll("left")}
              aria-label="Previous One Day Trips"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => scroll("right")}
              aria-label="Next One Day Trips"
              className="w-10 h-10 rounded-full bg-white text-[#0F3D2E] shadow-sm border border-gray-100 flex items-center justify-center hover:bg-sanchari-gold hover:text-white transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* Carousel */}
        <div
          ref={scrollRef}
          className="flex items-stretch gap-6 overflow-x-auto pb-6 hide-scrollbar snap-x snap-mandatory scroll-smooth cursor-grab active:cursor-grabbing"
        >
          {oneDayTrips.map((trip) => {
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
                {/* Image */}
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

                  {/* Wishlist Button */}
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
                    <span className="flex items-center gap-1 text-amber-600 font-semibold">
                      <Flame size={13} />
                      {trip.seatsLeft}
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
