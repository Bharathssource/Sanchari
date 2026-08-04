"use client";

import { motion } from "framer-motion";
import { ChevronDown, Play } from "lucide-react";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative h-screen w-full flex items-center justify-center overflow-hidden bg-sanchari-green">
      
      {/* Background Image - Scale animation */}
      <motion.div 
        initial={{ scale: 1.1 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="absolute inset-0 w-full h-full"
      >
        <Image 
          src="/images/hero/hero-sunrise.jpg" 
          alt="Mountain Sunrise" 
          fill
          priority
          className="object-cover"
        />
        {/* Dark overlay for text readability & warm sunrise glow */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-sanchari-green/90" />
      </motion.div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 w-full text-center flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <span className="text-sanchari-gold text-xs md:text-sm font-bold tracking-[0.3em] uppercase mb-6 block">
            Count Memories, Not Years
          </span>
        </motion.div>

        <motion.h1 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-5xl md:text-7xl lg:text-8xl font-serif font-black text-white leading-[1.1] tracking-tight mb-8 drop-shadow-lg max-w-5xl"
        >
          Discover The World's <br /> 
          <span className="italic font-light text-white/90">Untold Stories</span>
        </motion.h1>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-6"
        >
          <button className="bg-sanchari-gold text-sanchari-green px-10 py-4 font-bold uppercase tracking-wider text-sm transition-colors hover:bg-white w-full sm:w-auto">
            Explore Trips
          </button>
          
          <button className="group flex items-center gap-3 text-white font-bold uppercase tracking-wider text-sm transition-colors hover:text-sanchari-gold w-full sm:w-auto justify-center">
            <div className="w-12 h-12 rounded-full border border-white/40 flex items-center justify-center group-hover:border-sanchari-gold transition-colors bg-white/10">
              <Play size={16} fill="currentColor" className="ml-1" />
            </div>
            Watch Film
          </button>
        </motion.div>
      </div>

      {/* Animated Scroll Indicator - Light animation */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-32 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] text-white/60 uppercase tracking-widest font-bold">Scroll</span>
        <motion.div 
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
        >
          <ChevronDown className="text-white/80" size={24} />
        </motion.div>
      </motion.div>
    </section>
  );
}
