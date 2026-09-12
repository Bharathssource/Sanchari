"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { mediaConfig } from "@/data/media-config";
import SearchBar from "@/components/home/SearchBar";

export default function HomepageVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Staged cinematic sequence:
  // Stage 0 (0-2s): Mostly unobstructed client video
  // Stage 1 (2-3.5s): Subtle SANCHARI branding becomes visible
  // Stage 2 (3.5-6s): COUNT MEMORIES NOT YEARS display headline reveal
  // Stage 3 (6s+): Full discovery UI (SearchBar, editorial statement, bottom cues)
  const [stage, setStage] = useState(0);

  const completeSequenceImmediately = useCallback(() => {
    setStage(3);
    try {
      sessionStorage.setItem("sanchari_hero_intro_seen", "true");
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      // Ensure native muted autoplay succeeds unconditionally across all browsers & devices
      video.muted = true;
      video.defaultMuted = true;
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(() => {
          // Handled silently if browser policy delays playback until interaction
        });
      }
    }

    // Check reduced motion or previous session visit
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let hasSeenIntro = false;
    try {
      hasSeenIntro = !!sessionStorage.getItem("sanchari_hero_intro_seen");
    } catch {
      // Ignore storage errors
    }

    if (prefersReducedMotion || hasSeenIntro) {
      setStage(3);
      return;
    }

    // Staged timing:
    // 0-2s: Unobstructed existing client video
    const t1 = setTimeout(() => {
      setStage((prev) => Math.max(prev, 1));
    }, 2000);

    // 2-3.5s: Sanchari brand badge -> 3.5s: Headline reveal
    const t2 = setTimeout(() => {
      setStage((prev) => Math.max(prev, 2));
    }, 3600);

    // 6s+: Discovery UI (SearchBar & full controls)
    const t3 = setTimeout(() => {
      completeSequenceImmediately();
    }, 6000);

    // Early interaction: if the user scrolls, clicks, taps, or types early,
    // IMMEDIATELY unlock and reveal all discovery UI without trapping or waiting.
    const handleEarlyInteraction = () => {
      completeSequenceImmediately();
    };

    window.addEventListener("scroll", handleEarlyInteraction, { passive: true });
    window.addEventListener("pointerdown", handleEarlyInteraction, { passive: true });
    window.addEventListener("keydown", handleEarlyInteraction, { passive: true });

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      window.removeEventListener("scroll", handleEarlyInteraction);
      window.removeEventListener("pointerdown", handleEarlyInteraction);
      window.removeEventListener("keydown", handleEarlyInteraction);
    };
  }, [completeSequenceImmediately]);

  const videoAsset = mediaConfig.videos.homepageVideo;

  return (
    <section 
      className="relative w-full min-h-[100dvh] min-h-[100svh] h-auto flex flex-col justify-between overflow-x-clip bg-[#09261D]"
      aria-label="Sanchari Immersive Opening"
    >
      {/* Background Cinematic Moving Hero (Edge-to-Edge Full Viewport, Single Video Mount, No Player UI) */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <video
          ref={videoRef}
          poster={videoAsset.poster}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          tabIndex={-1}
          aria-hidden="true"
          className="w-full h-full object-cover object-[center_35%] sm:object-center block pointer-events-none"
        >
          {/* Single existing client video asset - no duplicate or mobile-specific files */}
          <source src={videoAsset.src} type="video/mp4" />
        </video>
      </div>

      {/* Dynamic Brand Scrim & Vignette:
          - Starts ultra-soft (0-2s) so the client video is vibrant and unobstructed
          - Deepens subtly as text and search bar reveal to guarantee WCAG AA contrast */}
      <div 
        className={`absolute inset-0 bg-gradient-to-b from-[#09261D]/65 via-[#09261D]/15 to-[#09261D]/80 pointer-events-none z-10 transition-opacity duration-1000 ${
          stage === 0 ? "opacity-35" : "opacity-80"
        }`} 
      />
      <div 
        className={`absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(9,38,29,0.35)_100%)] pointer-events-none z-10 transition-opacity duration-1000 ${
          stage === 0 ? "opacity-25" : "opacity-75"
        }`} 
      />

      {/* Top clearance for Fixed Master Header */}
      <div className="pt-20 sm:pt-24 lg:pt-28 shrink-0 pointer-events-none" />

      {/* Center Editorial Typography & Floating Search Bar */}
      <div className="relative z-30 w-full max-w-5xl mx-auto text-center flex flex-col items-center justify-center my-auto px-4 sm:px-6 lg:px-8 py-2 sm:py-3">
        
        {/* Stage 1+ (2s+): Sanchari Brand Identifier */}
        <div 
          className={`transition-all duration-700 ease-out mb-2 sm:mb-2.5 ${
            stage >= 1 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          <span className="inline-block text-[8.5px] xs:text-[10px] sm:text-xs md:text-sm font-serif font-semibold tracking-[0.12em] xs:tracking-[0.2em] sm:tracking-[0.28em] text-sanchari-gold uppercase drop-shadow-[0_1px_4px_rgba(9,38,29,0.85)]">
            SANCHARI <span className="text-[#F6F5F0]/50 mx-1 sm:mx-1.5">•</span> EXPLORE. CONNECT. DISCOVER.
          </span>
        </div>

        {/* Stage 2+ (3.5s+): Main Editorial Display Headline: COUNT MEMORIES NOT YEARS */}
        <div 
          className={`transition-all duration-800 ease-out mb-2.5 sm:mb-4 ${
            stage >= 2 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <h1 className="font-serif font-black text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl 2xl:text-[78px] leading-[1.08] sm:leading-[1.1] uppercase select-none max-w-5xl mx-auto tracking-tight">
            <span className="block text-[#F6F5F0] drop-shadow-[0_2px_14px_rgba(9,38,29,0.85)]">
              COUNT MEMORIES
            </span>
            <span className="block text-sanchari-gold mt-0.5 sm:mt-1.5 drop-shadow-[0_2px_14px_rgba(9,38,29,0.85)]">
              NOT YEARS
            </span>
          </h1>
        </div>

        {/* Stage 3+ (6s+ or early interaction): Supporting Editorial Copy */}
        <p 
          className={`text-[#F6F5F0]/90 text-xs sm:text-sm md:text-base font-normal max-w-xl mx-auto leading-relaxed text-center drop-shadow-[0_1px_4px_rgba(9,38,29,0.8)] mb-3 sm:mb-4 lg:mb-6 px-2 transition-all duration-700 ease-out ${
            stage >= 3 
              ? "opacity-100 translate-y-0" 
              : "opacity-0 translate-y-3 pointer-events-none"
          }`}
        >
          Thoughtfully curated weekend escapes, sunrise expeditions &amp; intimate journeys crafted to stay with you forever.
        </p>

        {/* Stage 3+ (6s+ or early interaction): Integrated Floating Booking / Search Bar */}
        <div 
          className={`w-full transition-all duration-700 ease-out ${
            stage >= 3 
              ? "opacity-100 translate-y-0 pointer-events-auto" 
              : "opacity-0 translate-y-4 pointer-events-none"
          }`}
        >
          <SearchBar />
        </div>

      </div>

      {/* Bottom Row: Editorial Cues (Stage 3+ or early interaction) */}
      <div 
        className={`relative z-10 w-full max-w-7xl mx-auto flex items-center justify-between pb-4 sm:pb-6 px-4 sm:px-6 lg:px-8 pointer-events-none transition-all duration-700 ease-out ${
          stage >= 3 ? "opacity-100" : "opacity-0"
        }`}
      >
        {/* Left: Scroll to Explore Indicator (Tablet & Desktop, avoiding collision with mobile WhatsApp) */}
        <div className="hidden sm:flex items-center gap-2.5 sm:gap-3">
          <div className="w-5 h-8 rounded-full border border-[#F6F5F0]/30 flex items-start justify-center p-1 backdrop-blur-sm bg-[#09261D]/40">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              className="w-1.5 h-2 bg-sanchari-gold rounded-full"
            />
          </div>
          <span className="text-[10px] sm:text-xs font-serif uppercase tracking-[0.25em] text-[#F6F5F0]/75 hidden sm:inline-block drop-shadow-[0_1px_3px_rgba(9,38,29,0.6)]">
            Scroll to Explore
          </span>
        </div>

        {/* Right: Regional Brand Identifier */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-serif uppercase tracking-[0.22em] text-sanchari-gold/90 font-semibold drop-shadow-[0_1px_3px_rgba(9,38,29,0.6)]">
            KARNATAKA &amp; BEYOND
          </span>
        </div>
      </div>

    </section>
  );
}
