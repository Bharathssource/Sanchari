"use client";

import { motion } from "framer-motion";
import { ArrowRight, Headset, Navigation } from "lucide-react";
import Link from "next/link";

export default function CtaBanner() {
  return (
    <section className="relative py-14 md:py-20 bg-[#0F3D2E] text-white overflow-hidden">
      
      {/* Animated Drifting Paper Plane Background Graphic */}
      <motion.div 
        animate={{ 
          x: [0, 25, 0], 
          y: [0, -15, 0],
          rotate: [-12, -8, -12] 
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute left-6 bottom-4 opacity-10 pointer-events-none"
      >
        <Navigation size={190} strokeWidth={1} className="text-white" />
      </motion.div>

      {/* Subtle Floating Gold Particles */}
      <div className="absolute top-4 right-1/4 w-2 h-2 rounded-full bg-sanchari-gold/40 animate-ping pointer-events-none" />
      <div className="absolute bottom-6 left-1/3 w-3 h-3 rounded-full bg-sanchari-gold/30 blur-sm pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          
          {/* Headline & Subtitle */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-4 text-center lg:text-left"
          >
            <motion.div 
              whileHover={{ rotate: 45, scale: 1.1 }}
              className="hidden sm:flex w-14 h-14 rounded-full bg-white/10 text-sanchari-gold items-center justify-center shrink-0 shadow-inner"
            >
              <Navigation size={28} className="transform rotate-45" />
            </motion.div>
            <div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight text-white mb-2">
                Ready to Explore?
              </h2>
              <p className="text-white/80 text-sm sm:text-base font-medium">
                Let&apos;s create memories that last a lifetime.
              </p>
            </div>
          </motion.div>

          {/* Center CTA Button with Shimmer & Glow */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="shrink-0"
          >
            <motion.div
              whileHover={{ scale: 1.05, boxShadow: "0 0 30px rgba(212,175,55,0.6)" }}
              whileTap={{ scale: 0.96 }}
            >
              <Link 
                href="/upcoming" 
                className="inline-flex items-center gap-3 bg-[#D4AF37] hover:bg-white text-[#0F3D2E] font-bold px-8 py-4 rounded-full text-base transition-all duration-300 shadow-xl"
              >
                <span>Plan Your Trip Now</span>
                <ArrowRight size={18} strokeWidth={2.5} />
              </Link>
            </motion.div>
          </motion.div>

          {/* Right Phone Contact with Pulse Effect */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 text-center lg:text-right"
          >
            <div className="w-11 h-11 rounded-full bg-white/10 text-sanchari-gold flex items-center justify-center shrink-0 relative">
              <Headset size={22} />
              <span className="absolute inset-0 rounded-full border border-sanchari-gold/50 animate-ping opacity-75" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs text-white/70 font-medium">Call us anytime</span>
              <a href="tel:+919876543210" className="text-base font-bold text-white hover:text-sanchari-gold transition-colors">
                +91 98765 43210
              </a>
            </div>
          </motion.div>

        </div>
      </div>

    </section>
  );
}
