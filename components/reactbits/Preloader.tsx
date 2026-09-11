"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { mediaConfig } from "@/data/media-config";
import { siteConfig } from "@/data/site-config";

export default function Preloader() {
  const [isLoading, setIsLoading] = useState(true);
  const [stage, setStage] = useState(0); // 0: initial, 1: emblem, 2: tagline, 3: done
  const [mounted, setMounted] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    setMounted(true);
    try {
      const hasPlayed = sessionStorage.getItem("sanchari_intro_played");
      if (hasPlayed || shouldReduceMotion) {
        setIsLoading(false);
        return;
      }

      // Timed cinematic sequence (~1.15s total)
      const t1 = setTimeout(() => setStage(1), 100);  // Emblem fade & subtle scale
      const t2 = setTimeout(() => setStage(2), 350);  // Tagline reveal
      const t3 = setTimeout(() => {
        setIsLoading(false);
        try {
          sessionStorage.setItem("sanchari_intro_played", "true");
        } catch {
          // Ignore storage write errors in restricted environments
        }
      }, 1150); // Total deliberate duration ~1.15s

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } catch {
      // In case sessionStorage is blocked/restricted, dismiss immediately
      setIsLoading(false);
    }
  }, [shouldReduceMotion]);

  // Prevent hydration mismatch: only skip rendering after client mount if reduced motion is preferred
  if (mounted && shouldReduceMotion) {
    return null;
  }

  return (
    <AnimatePresence>
      {isLoading && (
        <motion.div
          key="luxury-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] bg-[#0F3D2E] text-white flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden"
        >
          {/* Subtle Ambient Vignette */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/40 pointer-events-none" />

          {/* Centered Luxury Brand Mark & Identity */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            
            {/* Sanchari Official Emblem - Refined Fade & Micro-Scale */}
            <AnimatePresence>
              {stage >= 1 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="bg-[#F6F5F0] border border-[#D4AF37]/40 rounded-2xl p-3 sm:p-3.5 shadow-[0_10px_35px_rgba(0,0,0,0.3)] mb-4"
                >
                  <div className="relative w-14 h-14 sm:w-16 sm:h-16">
                    <Image
                      src={mediaConfig.logos.official}
                      alt="Sanchari Emblem"
                      fill
                      sizes="64px"
                      className="object-contain"
                      priority
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Brand Title & Editorial Tagline */}
            <AnimatePresence>
              {stage >= 2 && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-col items-center"
                >
                  <h1 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white mb-2">
                    {siteConfig.brand.name}
                  </h1>

                  {/* Brushed Gold Divider Line */}
                  <div className="w-12 h-[1px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent mb-2.5 opacity-80" />

                  {/* Official Tagline */}
                  <p className="text-[10px] sm:text-[11px] font-semibold tracking-[0.3em] text-[#D4AF37] uppercase">
                    {siteConfig.brand.tagline}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
