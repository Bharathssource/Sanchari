"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Play, Navigation } from "lucide-react";
import Image from "next/image";
import VideoModal from "@/components/ui/VideoModal";

export default function Hero() {
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 15; // Max 15px movement
      const y = (e.clientY / innerHeight - 0.5) * 15;
      setMouseOffset({ x, y });
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  return (
    <>
      <section className="relative pt-28 md:pt-36 pb-20 lg:pb-32 w-full bg-sanchari-bg overflow-hidden min-h-[85vh] lg:min-h-[90vh] flex items-center">
        
        {/* Background Image Container with Ken Burns & Mouse Parallax */}
        <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
          <motion.div 
            animate={{ 
              scale: [1, 1.08, 1],
              x: mouseOffset.x,
              y: mouseOffset.y,
            }}
            transition={{ 
              scale: { duration: 20, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" },
              x: { type: "spring", stiffness: 50, damping: 20 },
              y: { type: "spring", stiffness: 50, damping: 20 },
            }}
            className="relative w-full h-full"
          >
            <Image 
              src="/images/hero/hero-expedition-8k.jpg" 
              alt="8K Expedition Hikers Wilderness Trek" 
              fill
              priority
              sizes="100vw"
              className="object-cover object-right md:object-center"
            />

            {/* Animated Morning Mist Layer (Opacity 10%) */}
            <motion.div 
              animate={{ x: [0, 40, 0], opacity: [0.08, 0.12, 0.08] }}
              transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 bg-gradient-to-r from-white/30 via-white/10 to-transparent pointer-events-none"
            />

            {/* Soft Sunlight Glow Highlight */}
            <div className="absolute top-1/4 right-1/3 w-96 h-96 bg-sanchari-gold/20 rounded-full blur-3xl pointer-events-none" />

            {/* Dark overlay for text legibility (20-25%) */}
            <div className="absolute inset-0 bg-black/20 md:bg-gradient-to-r md:from-[#F6F5F0]/90 md:via-[#F6F5F0]/60 md:to-transparent" />
          </motion.div>
        </div>

        {/* Hero Text Content - Sequenced Entrance */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="inline-flex items-center gap-2 bg-[#F3EED9] text-[#0F3D2E] text-xs md:text-sm font-semibold px-4 py-1.5 rounded-full mb-6 shadow-sm border border-[#E6DDBA]"
            >
              <Navigation size={14} className="text-sanchari-gold fill-sanchari-gold" />
              <span>Discover. Explore. Experience.</span>
            </motion.div>

            {/* Heading */}
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-serif font-black tracking-tight leading-[1.05] text-[#0F3D2E] mb-6"
            >
              Count Memories,<br />
              <span className="text-[#D4AF37]">Not Years</span>
            </motion.h1>

            {/* Description */}
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="text-base sm:text-lg text-gray-700 font-medium leading-relaxed mb-8 max-w-xl"
            >
              Curated travel experiences across Karnataka, Kerala and beyond. Handpicked trips for every explorer.
            </motion.p>

            {/* Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              className="flex flex-wrap items-center gap-5"
            >
              {/* Primary Button with Ripple, Glow & Arrow Slide */}
              <motion.div whileHover={{ scale: 1.04, boxShadow: "0 10px 25px rgba(15,61,46,0.25)" }} whileTap={{ scale: 0.96 }}>
                <a 
                  href="/search"
                  className="bg-[#0F3D2E] text-white hover:bg-sanchari-gold hover:text-[#0F3D2E] px-8 py-4 rounded-full font-bold text-sm md:text-base flex items-center gap-3 transition-all duration-300 shadow-lg shadow-[#0F3D2E]/20 group inline-flex"
                >
                  <span>Explore Trips</span>
                  <ArrowRight size={18} strokeWidth={2.5} className="transform group-hover:translate-x-1.5 transition-transform duration-300" />
                </a>
              </motion.div>
              
              {/* Secondary Video Button with Pulse Ring & Glow */}
              <motion.button 
                onClick={() => setIsVideoOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-3 text-[#0F3D2E] font-bold text-sm md:text-base group hover:text-sanchari-gold transition-colors py-2 px-3"
              >
                <div className="relative w-11 h-11 rounded-full bg-[#EAE5D4] text-[#0F3D2E] flex items-center justify-center group-hover:bg-sanchari-gold group-hover:text-white transition-all shadow-sm">
                  <Play size={16} fill="currentColor" className="ml-0.5" />
                  <span className="absolute inset-0 rounded-full border border-sanchari-gold/60 animate-ping opacity-60 pointer-events-none" />
                </div>
                <span>Watch Video</span>
              </motion.button>
            </motion.div>

          </div>
        </div>

      </section>

      {/* Video Modal Trigger */}
      <VideoModal isOpen={isVideoOpen} onClose={() => setIsVideoOpen(false)} />
    </>
  );
}
