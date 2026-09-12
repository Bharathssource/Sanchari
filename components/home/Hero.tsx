"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { mediaConfig, BannerSlide } from "@/data/media-config";
import ScrollReveal from "@/components/reactbits/ScrollReveal";

interface HeroProps {
  slides?: BannerSlide[];
  autoSlideInterval?: number;
}

export default function Hero({
  slides: customSlides,
  autoSlideInterval = 5000,
}: HeroProps) {
  // Use provided custom slides or default mediaConfig slides (Banner 1 & Banner 3)
  const availableSlides = (customSlides && customSlides.length > 0
    ? customSlides
    : mediaConfig.banners.slides
  ).filter((s) => s.isActive !== false);

  // Guarantee fallback if empty
  const activeSlides: BannerSlide[] =
    availableSlides.length > 0
      ? availableSlides
      : [
          {
            id: "banner-1",
            src: "/images/banners/banner1.jpeg",
            alt: "Journeys That Stay With You Forever - Sanchari Wander. Discover. Connect.",
            href: "/upcoming",
            width: 1365,
            height: 768,
            isActive: true,
            order: 1,
          },
          {
            id: "banner-3",
            src: "/images/banners/banner3.png",
            alt: "Sanchari Expeditions — Explore Unseen Trails & Scenic Escapes",
            href: "/upcoming",
            width: 1920,
            height: 819,
            isActive: true,
            order: 2,
          },
        ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);
  const touchEndXRef = useRef<number | null>(null);

  const totalSlides = activeSlides.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Automatic sliding timer (continuous loop Banner 1 -> Banner 3 -> Banner 1)
  useEffect(() => {
    if (totalSlides <= 1 || isPaused) return;

    const timer = setInterval(() => {
      nextSlide();
    }, autoSlideInterval);

    return () => clearInterval(timer);
  }, [totalSlides, isPaused, autoSlideInterval, nextSlide]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
    touchEndXRef.current = null;
    setIsPaused(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = () => {
    setIsPaused(false);
    if (touchStartXRef.current === null || touchEndXRef.current === null) return;

    const distance = touchStartXRef.current - touchEndXRef.current;
    const minSwipeDistance = 45;

    if (distance > minSwipeDistance) {
      // Swiped left -> next
      nextSlide();
    } else if (distance < -minSwipeDistance) {
      // Swiped right -> prev
      prevSlide();
    }

    touchStartXRef.current = null;
    touchEndXRef.current = null;
  };

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      nextSlide();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevSlide();
    }
  };

  return (
    <section
      className="relative w-full pt-16 sm:pt-20 md:pt-24 pb-10 sm:pb-12 md:pb-16 bg-sanchari-bg overflow-hidden border-t border-gray-200/50"
      aria-label="Featured Homepage Expeditions"
    >
      <div className="w-full max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Subtle Editorial Bridge */}
        <ScrollReveal direction="up" distance={15} duration={0.6}>
          <div className="max-w-3xl mx-auto text-center mb-8 sm:mb-12">
            <span className="text-sanchari-gold font-bold text-xs uppercase tracking-[0.28em] block mb-2 font-serif">
              THE SANCHARI PHILOSOPHY
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black text-[#0F3D2E] tracking-tight mb-3">
              Journeys Crafted for the Curious Soul
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 max-w-lg mx-auto leading-relaxed">
              We curate real connections, secluded trails, and immersive travel moments that stay etched in memory long after you return.
            </p>
          </div>
        </ScrollReveal>

        {/* Automatic Banner Slider Container */}
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div
            className="group relative w-full overflow-hidden rounded-2xl md:rounded-3xl border border-sanchari-gold/25 shadow-lg transition-all duration-500 hover:shadow-2xl hover:border-sanchari-gold focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocus={() => setIsPaused(true)}
            onBlur={() => setIsPaused(false)}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            onKeyDown={handleKeyDown}
            tabIndex={0}
            role="region"
            aria-roledescription="carousel"
            aria-label="Homepage Featured Banners Slider"
          >
            {/* Stable Aspect Ratio Wrapper (Zero Layout Shift) */}
            <div className="relative w-full overflow-hidden bg-[#0A261D] aspect-[16/9] sm:aspect-[18/9] lg:aspect-[2.1/1]">
              {activeSlides.map((slide, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <div
                    key={slide.id || `slide-${idx}`}
                    className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
                      isActive
                        ? "opacity-100 z-10 pointer-events-auto"
                        : "opacity-0 z-0 pointer-events-none"
                    }`}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={`Slide ${idx + 1} of ${totalSlides}: ${slide.alt}`}
                    aria-hidden={!isActive}
                  >
                    <Link
                      href={slide.href || "/upcoming"}
                      aria-label={`${slide.alt} - View Upcoming Departures`}
                      className="block w-full h-full relative cursor-pointer focus:outline-none"
                      tabIndex={isActive ? 0 : -1}
                    >
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 96vw, (max-width: 1720px) 94vw, 1720px"
                        priority={idx === 0}
                        loading={idx === 0 ? "eager" : "lazy"}
                        className="object-contain w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.01]"
                      />
                      <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5 pointer-events-none" />
                    </Link>
                  </div>
                );
              })}

              {/* Slider Navigation Arrows (Subtle, Premium, Accessible) */}
              {totalSlides > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      prevSlide();
                    }}
                    aria-label="Previous Banner Slide"
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#0F3D2E]/80 hover:bg-[#0F3D2E] text-white border border-white/20 hover:border-sanchari-gold/60 flex items-center justify-center shadow-lg transition-all duration-300 opacity-80 group-hover:opacity-100 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-sanchari-gold"
                  >
                    <ChevronLeft size={20} strokeWidth={2.4} className="text-[#D4AF37]" />
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      nextSlide();
                    }}
                    aria-label="Next Banner Slide"
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#0F3D2E]/80 hover:bg-[#0F3D2E] text-white border border-white/20 hover:border-sanchari-gold/60 flex items-center justify-center shadow-lg transition-all duration-300 opacity-80 group-hover:opacity-100 hover:scale-105 cursor-pointer focus:outline-none focus:ring-2 focus:ring-sanchari-gold"
                  >
                    <ChevronRight size={20} strokeWidth={2.4} className="text-[#D4AF37]" />
                  </button>
                </>
              )}

              {/* Slider Indicator Dots (Clickable & Accessible) */}
              {totalSlides > 1 && (
                <div
                  className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2 bg-black/40 backdrop-blur-xs px-3 py-1.5 rounded-full border border-white/10"
                  role="tablist"
                  aria-label="Banner slide indicators"
                >
                  {activeSlides.map((_, idx) => (
                    <button
                      key={`dot-${idx}`}
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        goToSlide(idx);
                      }}
                      role="tab"
                      aria-selected={currentIndex === idx}
                      aria-label={`Go to slide ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 cursor-pointer focus:outline-none ${
                        currentIndex === idx
                          ? "w-6 sm:w-7 bg-sanchari-gold shadow-xs"
                          : "w-2 bg-white/50 hover:bg-white/90"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
