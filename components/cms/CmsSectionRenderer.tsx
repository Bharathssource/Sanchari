"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight, Sparkles, MessageCircle, Phone } from "lucide-react";
import { Trip } from "@/types/trip";
import TripCard from "@/components/ui/TripCard";
import { CmsSection } from "@/lib/admin-cms";
import Hero from "@/components/home/Hero";
import HomepageVideo from "@/components/home/HomepageVideo";
import CategoryCards from "@/components/home/CategoryCards";
import FeaturedUpcomingDepartures from "@/components/home/FeaturedUpcomingDepartures";
import FeaturedSpiritualTrips from "@/components/home/FeaturedSpiritualTrips";
import FeaturedSunriseTreks from "@/components/home/FeaturedSunriseTreks";
import FeaturedOneDayTrips from "@/components/home/FeaturedOneDayTrips";
import FeaturedTwoDayTrips from "@/components/home/FeaturedTwoDayTrips";
import FeaturedThreeDayTrips from "@/components/home/FeaturedThreeDayTrips";
import CustomizedTripsSection from "@/components/home/CustomizedTripsSection";
import CtaBanner from "@/components/home/CtaBanner";
import { BannerSlide } from "@/data/media-config";
import { siteConfig } from "@/data/site-config";

interface CmsSectionRendererProps {
  section: CmsSection;
  resolvedTrips?: Trip[];
  heroSlides?: BannerSlide[];
  autoSlideInterval?: number;
}

export default function CmsSectionRenderer({
  section,
  resolvedTrips = [],
  heroSlides = [],
  autoSlideInterval = 5000,
}: CmsSectionRendererProps) {
  if (!section.isVisible) return null;

  // 1. Built-in legacy homepage sections
  switch (section.type) {
    case "hero_slider":
      return (
        <div key={section.id} id={section.id}>
          <HomepageVideo />
          <Hero slides={heroSlides} autoSlideInterval={autoSlideInterval} />
        </div>
      );

    case "category_cards":
      return (
        <div key={section.id} id={section.id}>
          <CategoryCards />
        </div>
      );

    case "upcoming_departures":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedUpcomingDepartures trips={resolvedTrips} />
        </div>
      );

    case "spiritual_trips":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedSpiritualTrips trips={resolvedTrips} />
        </div>
      );

    case "sunrise_treks":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedSunriseTreks trips={resolvedTrips} />
        </div>
      );

    case "one_day_trips":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedOneDayTrips trips={resolvedTrips} />
        </div>
      );

    case "two_day_trips":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedTwoDayTrips trips={resolvedTrips} />
        </div>
      );

    case "three_day_trips":
      return (
        <div key={section.id} id={section.id}>
          <FeaturedThreeDayTrips trips={resolvedTrips} />
        </div>
      );

    case "promotional_banner":
      return (
        <div key={section.id} id={section.id}>
          <CustomizedTripsSection />
          <CtaBanner />
        </div>
      );

    // 2. Generic Package Section (Collection, Grid, or Carousel)
    case "package_collection":
    case "package_grid":
    case "package_carousel": {
      const isCarousel = section.layout === "carousel" || section.type === "package_carousel";

      return (
        <section
          key={section.id}
          id={section.id}
          className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-12 gap-4">
            <div className="space-y-2">
              {section.badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#0F3D2E] text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={12} className="text-[#D4AF37]" />
                  <span>{section.badge}</span>
                </div>
              )}
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E] tracking-tight">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-gray-600 text-sm sm:text-base max-w-2xl leading-relaxed">
                  {section.description}
                </p>
              )}
            </div>

            {section.buttonLink && section.buttonText && (
              <Link
                href={section.buttonLink}
                className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F3D2E] hover:text-[#16513d] group transition-colors self-start md:self-auto"
              >
                <span>{section.buttonText}</span>
                <ChevronRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1 text-[#D4AF37]"
                />
              </Link>
            )}
          </div>

          {/* Package Grid or Carousel */}
          {resolvedTrips.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 sm:p-12 text-center border border-[#0F3D2E]/10 shadow-xs">
              <p className="text-gray-500 text-sm">
                No active trips currently assigned to this section.
              </p>
            </div>
          ) : isCarousel ? (
            <div className="flex gap-6 overflow-x-auto pb-4 pt-1 snap-x snap-mandatory scrollbar-thin scrollbar-thumb-[#0F3D2E]/20 scrollbar-track-transparent">
              {resolvedTrips.map((trip) => (
                <div
                  key={trip.id}
                  className="min-w-[300px] sm:min-w-[340px] md:min-w-[380px] max-w-[400px] shrink-0 snap-start"
                >
                  <TripCard trip={trip} />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {resolvedTrips.map((trip) => (
                <TripCard key={trip.id} trip={trip} />
              ))}
            </div>
          )}
        </section>
      );
    }

    // 3. Image + Text Split Section
    case "image_text": {
      const isImageLeft = section.imagePosition === "left";

      return (
        <section
          key={section.id}
          id={section.id}
          className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center ${
              isImageLeft ? "" : "lg:flex-row-reverse"
            }`}
          >
            {/* Image Column */}
            <div
              className={`lg:col-span-6 relative aspect-4/3 sm:aspect-16/10 rounded-3xl overflow-hidden border border-[#0F3D2E]/10 shadow-md ${
                isImageLeft ? "lg:order-1" : "lg:order-2"
              }`}
            >
              <Image
                src={section.imageUrl || "/images/hero/hero-sunrise.jpg"}
                alt={section.imageAlt || section.title}
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </div>

            {/* Text Column */}
            <div
              className={`lg:col-span-6 space-y-6 ${
                isImageLeft ? "lg:order-2" : "lg:order-1"
              }`}
            >
              {section.badge && (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 text-[#0F3D2E] text-xs font-bold uppercase tracking-wider">
                  <Sparkles size={12} className="text-[#D4AF37]" />
                  <span>{section.badge}</span>
                </div>
              )}
              <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E] tracking-tight leading-tight">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                  {section.description}
                </p>
              )}
              {section.content && (
                <div className="text-gray-700 text-sm sm:text-base leading-relaxed whitespace-pre-line prose prose-emerald max-w-none">
                  {section.content}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {section.buttonText && section.buttonLink && (
                  <Link
                    href={section.buttonLink}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98"
                  >
                    <span>{section.buttonText}</span>
                    <ArrowRight size={16} className="text-[#D4AF37]" />
                  </Link>
                )}
                {section.secondaryButtonText && section.secondaryButtonLink && (
                  <Link
                    href={section.secondaryButtonLink}
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-gray-50 text-[#0F3D2E] border border-gray-200 text-xs sm:text-sm font-bold shadow-xs transition-colors"
                  >
                    <span>{section.secondaryButtonText}</span>
                  </Link>
                )}
              </div>
            </div>
          </div>
        </section>
      );
    }

    // 4. Full-Width Image / Video Hero Banner
    case "image_banner":
    case "video_banner": {
      return (
        <section
          key={section.id}
          id={section.id}
          className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 overflow-hidden my-8"
        >
          {/* Background Image / Overlay */}
          <div className="absolute inset-0 z-0">
            <Image
              src={section.imageUrl || "/images/banners/banner1.jpeg"}
              alt={section.title}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/40" />
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-4xl mx-auto text-center space-y-4 text-white">
            {section.badge && (
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-bold uppercase tracking-widest">
                {section.badge}
              </span>
            )}
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black tracking-tight leading-tight">
              {section.title}
            </h2>
            {section.description && (
              <p className="text-gray-200 text-sm sm:text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                {section.description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {section.buttonText && section.buttonLink && (
                <Link
                  href={section.buttonLink}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2e] text-[#0F3D2E] text-xs sm:text-sm font-extrabold shadow-lg transition-all hover:scale-105 active:scale-98"
                >
                  <span>{section.buttonText}</span>
                  <ArrowRight size={16} />
                </Link>
              )}
              {section.secondaryButtonText && section.secondaryButtonLink && (
                <Link
                  href={section.secondaryButtonLink}
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xs border border-white/30 text-white text-xs sm:text-sm font-bold transition-colors"
                >
                  <span>{section.secondaryButtonText}</span>
                </Link>
              )}
            </div>
          </div>
        </section>
      );
    }

    // 5. Custom Editorial Text / Content
    case "custom_text": {
      return (
        <section
          key={section.id}
          id={section.id}
          className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto"
        >
          <div className="bg-white rounded-3xl p-8 sm:p-12 md:p-16 border border-[#0F3D2E]/10 shadow-sm space-y-6">
            {section.badge && (
              <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                {section.badge}
              </span>
            )}
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E] tracking-tight">
              {section.title}
            </h2>
            {section.description && (
              <p className="text-base sm:text-lg text-gray-700 font-medium leading-relaxed">
                {section.description}
              </p>
            )}
            {section.content && (
              <div className="text-sm sm:text-base text-gray-600 leading-relaxed whitespace-pre-line font-sans prose prose-emerald max-w-none">
                {section.content}
              </div>
            )}
            {section.buttonText && section.buttonLink && (
              <div className="pt-4">
                <Link
                  href={section.buttonLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98"
                >
                  <span>{section.buttonText}</span>
                  <ArrowRight size={16} className="text-[#D4AF37]" />
                </Link>
              </div>
            )}
          </div>
        </section>
      );
    }

    // 6. Call-to-Action (CTA) Box
    case "cta_banner": {
      const whatsappUrl = `https://wa.me/${siteConfig.contact.whatsapp}?text=${encodeURIComponent(
        `Hello Sanchari, I would like to inquire about ${section.title}.`
      )}`;

      return (
        <section
          key={section.id}
          id={section.id}
          className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="bg-gradient-to-br from-[#0F3D2E] via-[#16513d] to-[#0A291F] rounded-3xl p-8 sm:p-12 text-white shadow-xl border border-white/10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-3 text-center md:text-left max-w-2xl">
              {section.badge && (
                <span className="inline-block px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#D4AF37] text-xs font-bold uppercase tracking-wider">
                  {section.badge}
                </span>
              )}
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-serif font-black tracking-tight">
                {section.title}
              </h2>
              {section.description && (
                <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                  {section.description}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs sm:text-sm font-extrabold shadow-md transition-all hover:scale-105 active:scale-98"
              >
                <MessageCircle size={17} />
                <span>WhatsApp Us</span>
              </a>

              {section.buttonText && section.buttonLink && (
                <Link
                  href={section.buttonLink}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-[#0F3D2E] hover:bg-[#F6F5F0] text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98"
                >
                  <span>{section.buttonText}</span>
                  <ArrowRight size={15} className="text-[#D4AF37]" />
                </Link>
              )}
            </div>
          </div>
        </section>
      );
    }

    // Default Fallback Container
    default:
      return (
        <section
          key={section.id}
          id={section.id}
          className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
        >
          <div className="bg-white rounded-3xl p-8 sm:p-12 border border-[#0F3D2E]/10 shadow-xs text-center space-y-3">
            {section.badge && (
              <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37]">
                {section.badge}
              </span>
            )}
            <h2 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
              {section.title}
            </h2>
            {section.description && (
              <p className="text-sm text-gray-600 max-w-xl mx-auto">
                {section.description}
              </p>
            )}
          </div>
        </section>
      );
  }
}
