"use client";

import { MapPin, Compass, Calendar, Users, Search, ChevronDown } from "lucide-react";
import { motion } from "framer-motion";

export default function SearchBar() {
  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 -mt-10 md:-mt-14 relative z-30">
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.65, type: "spring", stiffness: 90, damping: 15 }}
        whileHover={{ boxShadow: "0 20px 50px rgba(15, 61, 46, 0.15)" }}
        className="bg-white rounded-2xl md:rounded-full shadow-[0_15px_45px_rgba(15,61,46,0.1)] p-3 md:p-3.5 border border-gray-100/90 flex flex-col md:flex-row items-center justify-between gap-2 transition-all duration-300"
      >
        
        {/* Input Fields Grid */}
        <div className="w-full flex flex-col md:flex-row items-center divide-y md:divide-y-0 md:divide-x divide-gray-100 flex-1">
          
          {/* Destination */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="w-full md:w-1/4 flex items-center justify-between px-4 py-3 md:py-1.5 hover:bg-sanchari-bg/60 rounded-xl transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 rounded-full bg-sanchari-bg text-sanchari-green group-hover:bg-sanchari-gold group-hover:text-white transition-colors">
                <MapPin size={18} strokeWidth={2} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Where to?</span>
                <span className="text-xs md:text-sm font-bold text-sanchari-text truncate">Any Destination</span>
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-400 shrink-0 ml-1 group-hover:translate-y-0.5 transition-transform" />
          </motion.div>

          {/* Trip Type */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="w-full md:w-1/4 flex items-center justify-between px-4 py-3 md:py-1.5 hover:bg-sanchari-bg/60 rounded-xl transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 rounded-full bg-sanchari-bg text-sanchari-green group-hover:bg-sanchari-gold group-hover:text-white transition-colors">
                <Compass size={18} strokeWidth={2} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Trip Type</span>
                <span className="text-xs md:text-sm font-bold text-sanchari-text truncate">All Types</span>
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-400 shrink-0 ml-1 group-hover:translate-y-0.5 transition-transform" />
          </motion.div>

          {/* Date */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="w-full md:w-1/4 flex items-center justify-between px-4 py-3 md:py-1.5 hover:bg-sanchari-bg/60 rounded-xl transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 rounded-full bg-sanchari-bg text-sanchari-green group-hover:bg-sanchari-gold group-hover:text-white transition-colors">
                <Calendar size={18} strokeWidth={2} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Date</span>
                <span className="text-xs md:text-sm font-bold text-sanchari-text truncate">Select Date</span>
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-400 shrink-0 ml-1 group-hover:translate-y-0.5 transition-transform" />
          </motion.div>

          {/* Travelers */}
          <motion.div 
            whileHover={{ scale: 1.01 }}
            className="w-full md:w-1/4 flex items-center justify-between px-4 py-3 md:py-1.5 hover:bg-sanchari-bg/60 rounded-xl transition-colors cursor-pointer group"
          >
            <div className="flex items-center gap-3 w-full">
              <div className="p-2 rounded-full bg-sanchari-bg text-sanchari-green group-hover:bg-sanchari-gold group-hover:text-white transition-colors">
                <Users size={18} strokeWidth={2} />
              </div>
              <div className="flex flex-col text-left">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Travelers</span>
                <span className="text-xs md:text-sm font-bold text-sanchari-text truncate">2 Travelers</span>
              </div>
            </div>
            <ChevronDown size={14} className="text-gray-400 shrink-0 ml-1 group-hover:translate-y-0.5 transition-transform" />
          </motion.div>

        </div>

        {/* Search CTA Button */}
        <div className="w-full md:w-auto shrink-0 pt-2 md:pt-0">
          <motion.button 
            whileHover={{ scale: 1.03, boxShadow: "0 0 20px rgba(212,175,55,0.5)" }}
            whileTap={{ scale: 0.95 }}
            className="w-full md:w-auto bg-[#D4AF37] hover:bg-[#B89628] text-[#0F3D2E] font-bold px-7 py-3.5 rounded-xl md:rounded-full flex items-center justify-center gap-2 text-sm md:text-base transition-all duration-300 shadow-md"
          >
            <Search size={18} strokeWidth={2.5} />
            <span>Search Trips</span>
          </motion.button>
        </div>

      </motion.div>
    </div>
  );
}
