"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Navigation } from "lucide-react";

export default function LoadingScreen() {
  const [isLoading, setIsLoading] = useState(true);
  const [step, setStep] = useState(1);

  useEffect(() => {
    // Check if session intro has already played
    const hasPlayed = sessionStorage.getItem("sanchari_intro_played");
    if (hasPlayed) {
      requestAnimationFrame(() => setIsLoading(false));
      return;
    }

    // Step 1 -> Step 2 -> Step 3 -> Fade out
    const t1 = setTimeout(() => setStep(2), 800);  // Hikers & trees fade in
    const t2 = setTimeout(() => setStep(3), 1600); // Logo & Tagline appear
    const t3 = setTimeout(() => {
      setIsLoading(false);
      sessionStorage.setItem("sanchari_intro_played", "true");
    }, 2800); // Complete in 2.8s

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, []);

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-black text-white flex flex-col items-center justify-center pointer-events-none overflow-hidden"
        >
          {/* Animated Morning Mist & Rays */}
          <motion.div
            animate={{ opacity: [0.2, 0.4, 0.2], x: [-20, 20, -20] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/40 via-transparent to-black pointer-events-none"
          />

          {/* Background Trees & Hikers Silhouette (Step 2) */}
          <AnimatePresence>
            {step >= 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 1.05 }}
                animate={{ opacity: 0.25, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1 }}
                className="absolute inset-0 z-0 overflow-hidden"
              >
                <Image
                  src="/images/hero/hero-sunrise.jpg"
                  alt="Wilderness Hike"
                  fill
                  sizes="100vw"
                  className="object-cover object-center grayscale contrast-125"
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Content Box (Step 3: Logo, Tagline & Paper Plane) */}
          <div className="relative z-10 flex flex-col items-center text-center px-4">
            
            {/* Sanchari Official Emblem */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="bg-[#F6F5F0] border border-[#D4AF37]/40 rounded-3xl p-3 md:p-4 shadow-[0_0_30px_rgba(212,175,55,0.4)] mb-4"
            >
              <div className="relative w-16 h-16 md:w-20 md:h-20">
                <Image
                  src="/logo/official-logo.png"
                  alt="Sanchari Official Logo"
                  fill
                  sizes="(max-width: 768px) 64px, 80px"
                  className="object-contain"
                  priority
                />
              </div>
            </motion.div>

            {/* Brand Name */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-3xl md:text-4xl font-serif font-black tracking-tight text-white mb-1"
            >
              Sanchari
            </motion.h1>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="text-xs md:text-sm font-semibold tracking-[0.25em] text-sanchari-gold uppercase mb-6"
            >
              COUNT MEMORIES, NOT YEARS
            </motion.p>

            {/* Flying Paper Plane Animation */}
            <motion.div
              initial={{ x: -60, opacity: 0 }}
              animate={{ x: 60, opacity: [0, 1, 0] }}
              transition={{ duration: 1.2, delay: 0.5, ease: "easeInOut" }}
              className="text-sanchari-gold"
            >
              <Navigation size={22} className="transform rotate-45" />
            </motion.div>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
