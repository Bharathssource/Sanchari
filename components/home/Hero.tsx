"use client";

import Image from "next/image";
import Link from "next/link";
import { mediaConfig } from "@/data/media-config";
import ScrollReveal from "@/components/reactbits/ScrollReveal";
import GlareHover from "@/components/reactbits/GlareHover";

export default function Hero() {
  return (
    <section className="relative w-full pt-16 sm:pt-20 md:pt-24 pb-10 sm:pb-12 md:pb-16 bg-sanchari-bg overflow-hidden border-t border-gray-200/50">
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

        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <Link
            href="/upcoming"
            aria-label="Solo, Couple or Friends - Every Journey, Perfectly Yours - Sanchari Count Memories Not Years. Explore Trips."
            className="group relative block w-full overflow-hidden rounded-2xl md:rounded-3xl border border-sanchari-gold/25 shadow-lg transition-all duration-500 hover:shadow-2xl hover:border-sanchari-gold focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 cursor-pointer"
          >
            <GlareHover glareColor="rgba(255, 255, 255, 0.1)" maxOpacity={0.12}>
              <div 
                className="relative w-full overflow-hidden bg-[#0A261D]"
                style={{ aspectRatio: "1600 / 677" }}
              >
                <Image
                  src={mediaConfig.hero.banner}
                  alt="Solo, Couple or Friends - Every Journey, Perfectly Yours - Sanchari Count Memories Not Years"
                  width={1600}
                  height={677}
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 96vw, (max-width: 1720px) 94vw, 1720px"
                  className="w-full h-auto block object-contain transition-transform duration-700 ease-out group-hover:scale-[1.01]"
                />
                <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/5 pointer-events-none" />
              </div>
            </GlareHover>
          </Link>
        </ScrollReveal>
      </div>
    </section>
  );
}


