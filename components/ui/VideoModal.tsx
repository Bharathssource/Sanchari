"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { X } from "lucide-react";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VideoModal({ isOpen, onClose }: VideoModalProps) {
  const [phase, setPhase] = useState<"intro" | "video">("intro");

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      requestAnimationFrame(() => setPhase("intro"));
      const timer = setTimeout(() => {
        setPhase("video");
      }, 1500);

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onClose();
        }
      };

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "";
      };
    } else {
      document.body.style.overflow = "";
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        
        {/* Dark Screen Fade */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="absolute inset-0 bg-black/90 backdrop-blur-md"
          onClick={onClose}
        />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 w-12 h-12 rounded-full bg-white/10 text-white flex items-center justify-center hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-all shadow-lg cursor-pointer"
          aria-label="Close modal"
        >
          <X size={24} />
        </button>

        {/* Phase 1: Cinematic Intro */}
        {phase === "intro" ? (
          <motion.div
            key="intro"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 flex flex-col items-center text-center max-w-sm"
          >
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
              className="bg-[#F6F5F0] border border-[#D4AF37]/40 rounded-3xl p-3 shadow-[0_0_25px_rgba(212,175,55,0.4)] mb-5"
            >
              <div className="relative w-16 h-16 md:w-18 md:h-18">
                <Image
                  src={mediaConfig.logos.official}
                  alt={`${siteConfig.brand.name} Official Logo`}
                  fill
                  sizes="(max-width: 768px) 64px, 72px"
                  className="object-contain"
                />
              </div>
            </motion.div>

            <h3 className="text-2xl font-serif font-bold text-white mb-2 tracking-tight">
              {siteConfig.brand.name}
            </h3>
            <p className="text-sanchari-gold text-xs font-semibold uppercase tracking-widest mb-6">
              Preparing Your Adventure...
            </p>

            <div className="w-48 h-0.5 bg-white/20 rounded-full overflow-hidden">
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: "0%" }}
                transition={{ duration: 1.4, ease: "easeInOut" }}
                className="w-full h-full bg-sanchari-gold"
              />
            </div>
          </motion.div>
        ) : (
          /* Phase 2: Video Player Container */
          <motion.div
            key="video"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.4 }}
            className="relative z-10 w-full max-w-4xl aspect-video rounded-3xl overflow-hidden bg-black shadow-2xl border border-white/10"
          >
            {mediaConfig.videos.heroVideo.type === "html5" && mediaConfig.videos.heroVideo.src ? (
              <video
                className="w-full h-full object-contain bg-black"
                src={mediaConfig.videos.heroVideo.src}
                poster={mediaConfig.videos.heroVideo.poster}
                controls
                autoPlay
                playsInline
              />
            ) : (
              <iframe
                className="w-full h-full"
                src={mediaConfig.videos.heroVideo.embedUrl || ""}
                title={mediaConfig.videos.heroVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            )}
          </motion.div>
        )}

      </div>
    </AnimatePresence>
  );
}
