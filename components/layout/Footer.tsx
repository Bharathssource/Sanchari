"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Footer({
  logoSrc,
  logoHref,
}: {
  logoSrc?: string;
  logoHref?: string;
} = {}) {
  const [contactInfo, setContactInfo] = useState({
    phoneDisplay: siteConfig.contact.phone.display,
    email: siteConfig.contact.email.general,
  });

  const [dynamicLogo, setDynamicLogo] = useState<string | null>(null);
  const [activePreviewQuery, setActivePreviewQuery] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const paramLogo = params.get("preview_logo");
      if (paramLogo && ["1", "2", "3"].includes(paramLogo)) {
        setActivePreviewQuery(paramLogo);
      }
    }
  }, []);

  useEffect(() => {
    fetch("/api/v1/site-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.contactPhone) {
          setContactInfo({
            phoneDisplay: data.contactPhone,
            email: data.contactEmail || siteConfig.contact.email.general,
          });
        }
        if (data?.siteLogo) {
          setDynamicLogo(data.siteLogo);
        }
      })
      .catch(() => {});
  }, []);

  const previewQueryLogo = useMemo(() => {
    if (activePreviewQuery === "1") return "/logo-preview/logo-option-1.png";
    if (activePreviewQuery === "2") return "/logo-preview/logo-option-2.png";
    if (activePreviewQuery === "3") return "/logo-preview/logo-option-3.png";
    return null;
  }, [activePreviewQuery]);

  const brandLinkHref = logoHref || (activePreviewQuery ? `/?preview_logo=${activePreviewQuery}` : "/");
  const effectiveLogo = previewQueryLogo || logoSrc || dynamicLogo || mediaConfig.logos.official || "/logo-preview/logo-option-3.png";
  const isLogo3 = Boolean(
    effectiveLogo && (
      effectiveLogo.includes("logo-option-3") ||
      effectiveLogo.includes("logo-3") ||
      effectiveLogo.includes("option-3")
    )
  );
  return (
    <footer className="bg-white pt-20 pb-8 overflow-hidden border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-12 xl:gap-8 mb-16"
        >
          
          {/* Brand & Newsletter */}
          <motion.div variants={fadeUp} className="xl:col-span-2">
            <Link href={brandLinkHref} className="flex flex-col items-start group mb-6 inline-block">
              <div className="flex items-center gap-3.5">
                <div className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-2xl p-2 shadow-sm shrink-0">
                  <div className="relative w-11 h-11 md:w-13 md:h-13">
                    <Image 
                      src={effectiveLogo} 
                      alt={`${siteConfig.brand.name} Official Logo`} 
                      fill 
                      sizes="(max-width: 768px) 44px, 52px"
                      className={`object-contain ${isLogo3 ? "scale-[1.18]" : ""}`} 
                      style={isLogo3 ? { transform: "scale(1.18)" } : undefined}
                    />
                  </div>
                </div>
                <span className="text-2xl md:text-3xl font-serif font-black tracking-tight text-[#0F3D2E]">
                  {siteConfig.brand.name}
                </span>
              </div>
              <span className="text-[10px] md:text-[11px] tracking-[0.2em] font-semibold uppercase mt-1 text-sanchari-gold">
                {siteConfig.brand.tagline}
              </span>
            </Link>
            
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed max-w-sm mb-6 font-medium">
              {siteConfig.brand.footerDescription}
            </p>

            {/* Newsletter */}
            <div>
              <h4 className="text-xs font-bold text-[#0F3D2E] uppercase tracking-widest mb-3">Join our Newsletter</h4>
              <div className="flex items-center w-full max-w-sm relative">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs md:text-sm rounded-full pl-5 pr-14 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold transition-all"
                />
                <motion.button 
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  aria-label="Subscribe" 
                  className="absolute right-1.5 top-1.5 bottom-1.5 bg-[#0F3D2E] text-white rounded-full w-9 flex items-center justify-center hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors font-bold text-base shadow-sm"
                >
                  &rarr;
                </motion.button>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-serif font-bold text-[#0F3D2E] mb-5 text-base">Quick Links</h4>
            <ul className="space-y-3">
              {[
                { label: "Upcoming Departures", href: "/upcoming" },
                { label: "One Day Trips", href: "/one-day-trips" },
                { label: "Spiritual One Day Trips", href: "/spiritual-one-day-trips" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-xs md:text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors inline-block hover:translate-x-1 transform duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Popular Trips */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-serif font-bold text-[#0F3D2E] mb-5 text-base">Popular Trips</h4>
            <ul className="space-y-3">
              {[
                { label: "Gokarna Beach", href: "/destinations/gokarna" },
                { label: "Munnar Retreat", href: "/destinations/munnar" },
                { label: "Hampi Heritage", href: "/destinations/hampi" },
                { label: "Sunrise Treks", href: "/sunrise-treks" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-xs md:text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors inline-block hover:translate-x-1 transform duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-serif font-bold text-[#0F3D2E] mb-5 text-base">Support</h4>
            <ul className="space-y-3">
              {[
                { label: "Cancellation & Refund", href: "/cancellation-refund" },
                { label: "Privacy Policy", href: "/privacy-policy" },
                { label: "Terms & Conditions", href: "/terms-and-conditions" },
              ].map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-xs md:text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors inline-block hover:translate-x-1 transform duration-200">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-serif font-bold text-[#0F3D2E] mb-5 text-base">Contact Us</h4>
            <ul className="space-y-2 mb-6">
              <li className="text-xs md:text-sm font-medium text-gray-500">{contactInfo.email}</li>
              <li className="text-xs md:text-sm font-medium text-gray-500">{contactInfo.phoneDisplay}</li>
            </ul>
            <div className="flex flex-wrap items-center gap-2.5">
              {siteConfig.socialLinks.map((soc) => (
                <motion.div key={soc.name} whileHover={{ y: -2, scale: 1.05 }}>
                  <a 
                    href={soc.url} 
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.ariaLabel}
                    className="px-3.5 py-1.5 rounded-full bg-[#F6F5F0] flex items-center justify-center text-[#0F3D2E] hover:bg-[#0F3D2E] hover:text-sanchari-gold transition-all duration-300 font-bold text-xs shadow-sm block whitespace-nowrap"
                  >
                    {soc.name}
                  </a>
                </motion.div>
              ))}
            </div>
          </motion.div>

        </motion.div>

        {/* Copyright */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="pt-6 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-3 text-center md:text-left"
        >
          <p className="text-xs font-medium text-gray-400">
            &copy; {new Date().getFullYear()} Sanchari. All rights reserved.
          </p>
          <p className="text-xs font-medium text-gray-400 flex items-center justify-center gap-1">
            Designed for <span className="text-sanchari-gold font-bold">Explorers</span>.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}