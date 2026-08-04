"use client";

import { motion, Variants } from "framer-motion";
import Image from "next/image";
import { ArrowRight, Star } from "lucide-react";

const destinations = [
  { id: 1, name: "Gokarna", location: "Karnataka", image: "/images/destinations/dest-gokarna.jpg", price: "₹3,499", duration: "2 Days | 1 Night", rating: "4.8", tag: "Popular" },
  { id: 2, name: "Coorg", location: "Karnataka", image: "/images/destinations/dest-coorg.jpg", price: "₹3,999", duration: "2 Days | 1 Night", rating: "4.9", tag: "Best Seller" },
  { id: 3, name: "Munnar", location: "Kerala", image: "/images/destinations/dest-munnar.jpg", price: "₹4,799", duration: "2 Days | 1 Night", rating: "4.8", tag: "Trending" },
  { id: 4, name: "Hampi", location: "Karnataka", image: "/images/destinations/dest-hampi.jpg", price: "₹3,299", duration: "2 Days | 1 Night", rating: "4.9", tag: "" },
  { id: 5, name: "Chikmagalur", location: "Karnataka", image: "/images/destinations/dest-coorg.jpg", price: "₹3,999", duration: "2 Days | 1 Night", rating: "4.7", tag: "" }, // Reusing coorg image
  { id: 6, name: "Kudremukh", location: "Karnataka", image: "/images/destinations/dest-hampi.jpg", price: "₹3,499", duration: "2 Days | 1 Night", rating: "4.8", tag: "" }, // Reusing hampi image
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const cardVariants: Variants = {
  hidden: { y: 50, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  },
};

export default function FeaturedDestinations() {
  return (
    <section className="py-24 bg-white relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl md:text-5xl font-serif font-black text-sanchari-text mb-4">Popular Destinations</h2>
            <p className="text-gray-500 font-medium max-w-xl">Explore our most loved handcrafted journeys, promising unforgettable memories and seamless experiences.</p>
          </motion.div>
          <motion.button 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-2 font-bold text-sanchari-text hover:text-sanchari-gold transition-colors group"
          >
            View All 
            <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </div>

        {/* Horizontal scroll / Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="flex overflow-x-auto pb-12 -mx-6 px-6 md:mx-0 md:px-0 md:grid md:grid-cols-2 lg:grid-cols-3 gap-8 snap-x snap-mandatory hide-scrollbar"
        >
          {destinations.map((dest) => (
            <motion.div 
              key={dest.id}
              variants={cardVariants}
              whileHover="hover"
              className="min-w-[300px] md:min-w-0 snap-center group cursor-pointer bg-white rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.12)] transition-shadow duration-500 relative flex flex-col"
            >
              {/* Image Container */}
              <div className="relative h-64 w-full overflow-hidden">
                <Image 
                  src={dest.image}
                  alt={dest.name}
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity duration-500" />
                
                {/* Tags */}
                {dest.tag && (
                  <div className="absolute top-4 left-4 bg-sanchari-green/90 backdrop-blur-sm text-sanchari-gold text-[10px] font-bold uppercase tracking-widest px-3 py-1.5 rounded-full">
                    {dest.tag}
                  </div>
                )}

                {/* Rating */}
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-sanchari-text text-xs font-bold px-2.5 py-1.5 rounded-full flex items-center gap-1">
                  <Star size={12} fill="#D4AF37" className="text-sanchari-gold" />
                  {dest.rating}
                </div>

                {/* Destination Text inside Image */}
                <div className="absolute bottom-4 left-5 right-5 flex justify-between items-end">
                  <div className="overflow-hidden">
                    <motion.h3 
                      variants={{ hover: { y: -4 } }}
                      className="text-2xl font-serif font-bold text-white tracking-wide"
                    >
                      {dest.name}
                    </motion.h3>
                    <p className="text-white/80 text-xs font-medium uppercase tracking-wider">{dest.location}</p>
                  </div>
                </div>
              </div>

              {/* Card Footer Details */}
              <div className="p-5 bg-white relative z-10 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-500">
                    <CalendarClock size={16} />
                    <span className="text-xs font-semibold uppercase tracking-wide">{dest.duration}</span>
                  </div>
                  <div className="text-right overflow-hidden">
                    <motion.div variants={{ hover: { y: -2, scale: 1.05 } }} className="transition-transform">
                      <span className="text-lg font-black text-sanchari-text">{dest.price}</span>
                      <span className="text-xs text-gray-400 font-medium ml-1">/person</span>
                    </motion.div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                  <button className="flex-1 bg-sanchari-green text-white text-xs font-bold uppercase tracking-wider py-2.5 rounded-full hover:bg-sanchari-gold transition-colors">
                    Book Now
                  </button>
                  <button className="flex-1 bg-sanchari-bg text-sanchari-text text-xs font-bold uppercase tracking-wider py-2.5 rounded-full hover:bg-gray-100 transition-colors">
                    View Details
                  </button>
                </div>
              </div>

            </motion.div>
          ))}
        </motion.div>
      </div>

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}

function CalendarClock(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
      <path d="M16 2v4" />
      <path d="M8 2v4" />
      <path d="M3 10h5" />
      <path d="M17.5 17.5 16 16.25V14" />
      <path d="M22 16a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z" />
    </svg>
  )
}
