"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp, MessageCircle } from "lucide-react";
import { siteConfig } from "@/data/site-config";

export default function FloatingWidgets() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [whatsappUrl, setWhatsappUrl] = useState(siteConfig.contact.whatsapp.url);
  const progressCircleRef = useRef<SVGPathElement>(null);
  const pathname = usePathname();

  const isDetailPage = /^\/(one-day-trips|two-day-trips|three-day-trips|sunrise-treks)\/[^/]+$/.test(pathname);

  useEffect(() => {
    fetch("/api/v1/site-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.contactWhatsappUrl) {
          setWhatsappUrl(data.contactWhatsappUrl);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0 && progressCircleRef.current) {
            const currentProgress = Math.min(100, Math.max(0, (window.scrollY / totalHeight) * 100));
            progressCircleRef.current.style.strokeDashoffset = `${100 - currentProgress}`;
          }
          const shouldShow = window.scrollY > 300;
          setShowBackToTop((prev) => (prev !== shouldShow ? shouldShow : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const bottomPosition = isDetailPage ? "bottom-20 lg:bottom-6" : "bottom-4 sm:bottom-6";

  return (
    <div className={`fixed ${bottomPosition} z-40 inset-x-4 sm:inset-x-6 flex items-center justify-between pointer-events-none transition-all duration-300`}>
      
      {/* Bottom Left: Floating WhatsApp Button */}
      <motion.a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Chat on WhatsApp"
        className="pointer-events-auto flex items-center gap-2.5 bg-[#25D366] text-white font-bold text-xs md:text-sm p-3 sm:px-4 sm:py-3 rounded-full shadow-lg hover:shadow-emerald-500/30 transition-all duration-300 group"
      >
        <div className="relative">
          <MessageCircle size={20} fill="currentColor" />
          <span className="absolute inset-0 rounded-full border border-white/60 animate-ping opacity-75 pointer-events-none" />
        </div>
        <span className="hidden sm:inline">Chat on WhatsApp</span>
      </motion.a>

      {/* Bottom Right: Back To Top with Circular Scroll Indicator */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            aria-label="Back to top"
            className="pointer-events-auto relative w-12 h-12 rounded-full bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shadow-lg border border-sanchari-gold/30 hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors group"
          >
            {/* SVG Scroll Progress Circle */}
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 36 36">
              <path
                className="text-white/10"
                strokeWidth="2.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                ref={progressCircleRef}
                className="text-sanchari-gold"
                strokeDasharray="100, 100"
                strokeDashoffset="100"
                strokeWidth="2.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <ArrowUp size={20} strokeWidth={2.5} className="group-hover:-translate-y-0.5 transition-transform" />
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
