"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, X } from "lucide-react";
import { PromotionalBanner } from "@/lib/admin-cms";

export default function PromotionalNoticeBar({
  banners,
  onDismiss,
}: {
  banners: PromotionalBanner[];
  onDismiss?: () => void;
}) {
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    try {
      if (sessionStorage.getItem("sanchari_notice_dismissed") === "true") {
        setIsDismissed(true);
      }
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, []);

  const activeBanners = banners.filter((b) => b.isActive);
  if (isDismissed || activeBanners.length === 0) {
    return null;
  }

  const current = activeBanners[0];

  const handleDismiss = () => {
    setIsDismissed(true);
    try {
      sessionStorage.setItem("sanchari_notice_dismissed", "true");
    } catch {
      // Ignore storage errors
    }
    onDismiss?.();
  };

  return (
    <aside
      aria-label="Promotional Announcement"
      className="w-full bg-[#0F3D2E] text-white border-b border-[#D4AF37]/30 py-2 sm:py-2.5 px-2.5 sm:px-6 shadow-sm"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4 text-[11px] sm:text-xs md:text-sm">
        <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 justify-center text-center">
          <span className="shrink-0 text-[#D4AF37] flex items-center">
            <Sparkles size={13} className="sm:w-3.5 sm:h-3.5" />
          </span>
          <span className="font-bold truncate text-white max-w-[180px] xs:max-w-[260px] sm:max-w-none">
            {current.title}
          </span>
          {current.subtitle && (
            <span className="hidden md:inline text-white/75 text-xs truncate">
              — {current.subtitle}
            </span>
          )}
          {current.linkUrl && (
            <Link
              href={current.linkUrl}
              className="inline-flex items-center gap-0.5 sm:gap-1 font-bold text-[#D4AF37] hover:text-white underline underline-offset-4 ml-1 sm:ml-2 shrink-0 transition-colors"
            >
              <span>{current.buttonText || "Explore Now"}</span>
              <ArrowRight size={12} className="sm:w-3.5 sm:h-3.5" />
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Dismiss announcement banner"
          className="p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#D4AF37]"
        >
          <X size={14} />
        </button>
      </div>
    </aside>
  );
}
