"use client";

import { MapPin, Compass, CalendarDays, Users, Search } from "lucide-react";
import { motion } from "framer-motion";

export default function SearchBar() {
  return (
    <div className="w-full max-w-5xl mx-auto px-6 mt-[-60px] relative z-40">
      <motion.div 
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.8, type: "spring", stiffness: 80 }}
        className="bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.1)] p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 border border-gray-100"
      >
        
        {/* Destination */}
        <div className="w-full md:w-1/4 flex items-center gap-4 px-4 py-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer border-b md:border-b-0 md:border-r border-gray-100 last:border-0 pb-4 md:pb-2">
          <MapPin className="text-sanchari-gold" size={24} strokeWidth={1.5} />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Destination</span>
            <input 
              type="text" 
              placeholder="Where to?" 
              className="bg-transparent border-none outline-none text-sanchari-text font-serif font-bold text-lg placeholder:text-gray-300 w-full p-0 focus:ring-0"
            />
          </div>
        </div>

        {/* Trip Type */}
        <div className="w-full md:w-1/4 flex items-center gap-4 px-4 py-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer border-b md:border-b-0 md:border-r border-gray-100 last:border-0 pb-4 md:pb-2">
          <Compass className="text-sanchari-gold" size={24} strokeWidth={1.5} />
          <div className="flex flex-col w-full">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Trip Type</span>
            <select className="bg-transparent border-none outline-none text-sanchari-text font-serif font-bold text-lg w-full p-0 focus:ring-0 cursor-pointer appearance-none">
              <option>All Trips</option>
              <option>Weekend</option>
              <option>Trekking</option>
              <option>Luxury</option>
            </select>
          </div>
        </div>

        {/* Date */}
        <div className="w-full md:w-1/4 flex items-center gap-4 px-4 py-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer border-b md:border-b-0 md:border-r border-gray-100 last:border-0 pb-4 md:pb-2">
          <CalendarDays className="text-sanchari-gold" size={24} strokeWidth={1.5} />
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Date</span>
            <input 
              type="text" 
              placeholder="When?" 
              className="bg-transparent border-none outline-none text-sanchari-text font-serif font-bold text-lg placeholder:text-gray-300 w-full p-0 focus:ring-0"
              onFocus={(e) => e.target.type = 'date'}
              onBlur={(e) => { if (!e.target.value) e.target.type = 'text'; }}
            />
          </div>
        </div>

        {/* Travelers */}
        <div className="w-full md:w-1/4 flex items-center gap-4 px-4 py-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer pb-4 md:pb-2">
          <Users className="text-sanchari-gold" size={24} strokeWidth={1.5} />
          <div className="flex flex-col w-full">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-400">Travelers</span>
            <select className="bg-transparent border-none outline-none text-sanchari-text font-serif font-bold text-lg w-full p-0 focus:ring-0 cursor-pointer appearance-none">
              <option>2 Guests</option>
              <option>1 Guest</option>
              <option>3 Guests</option>
              <option>4+ Guests</option>
            </select>
          </div>
        </div>

        {/* Search Button */}
        <div className="w-full md:w-auto mt-2 md:mt-0 px-2">
          <button 
            className="w-full md:w-16 h-16 bg-sanchari-green text-white rounded-xl flex items-center justify-center hover:bg-sanchari-gold transition-colors duration-300 shadow-md hover:shadow-lg"
            aria-label="Search trips"
          >
            <Search size={24} strokeWidth={2.5} />
          </button>
        </div>

      </motion.div>
    </div>
  );
}
