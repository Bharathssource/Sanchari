"use client";

import { useState } from "react";
import Link from "next/link";
import { Sparkles, ArrowRight, X } from "lucide-react";
import { PromotionalBanner } from "@/lib/admin-cms";

export default function PromotionalNoticeBar({
  banners,
}: {
  banners: PromotionalBanner[];
}) {
  const [isDismissed, setIsDismissed] = useState(false);

  const activeBanners = banners.filter((b) => b.isActive);
  if (isDismissed || activeBanners.length === 0) {
    return null;
  }

  const current = activeBanners[0];

  return (
    <aside aria-label="Promotional Notice" className="relative z-50 bg-[#0F3D2E] text-white border-b border-[#D4AF37]/30 py-2.5 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 text-xs sm:text-sm">
        <div className="flex items-center gap-2.5 min-w-0 flex-1 justify-center text-center">
          <span className="shrink-0 text-[#D4AF37] flex items-center">
            <Sparkles size={14} />
          </span>
          <span className="font-bold truncate text-white">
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
              className="inline-flex items-center gap-1 font-bold text-[#D4AF37] hover:text-white underline underline-offset-4 ml-2 shrink-0 transition-colors"
            >
              <span>{current.buttonText || "Explore Now"}</span>
              <ArrowRight size={13} />
            </Link>
          )}
        </div>

        <button
          type="button"
          onClick={() => setIsDismissed(true)}
          aria-label="Dismiss banner"
          className="p-1 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition-colors shrink-0"
        >
          <X size={14} />
        </button>
      </div>
    </aside>
  );
}
