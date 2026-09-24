"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Sparkles,
  Plus,
  Trash2,
  Check,
  Loader2,
  X,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Clock,
  RotateCcw,
  Edit,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { BannerSlide } from "@/data/media-config";
import { csrfFetch } from "@/lib/csrf-client";

export interface ExtendedBannerSlide extends BannerSlide {
  startDate?: string;
  endDate?: string;
}

interface NoticeBannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  linkUrl: string;
  buttonText: string;
  isActive: boolean;
  order: number;
  startDate?: string;
  endDate?: string;
}

function getScheduleStatus(item: { isActive: boolean; startDate?: string; endDate?: string }) {
  if (!item.isActive) return { label: "Off", color: "bg-gray-400 text-white" };
  const now = Date.now();
  if (item.startDate) {
    const start = new Date(item.startDate).getTime();
    if (!isNaN(start) && now < start) {
      return { label: `Scheduled (${item.startDate})`, color: "bg-amber-500 text-white" };
    }
  }
  if (item.endDate) {
    const end = new Date(item.endDate).getTime();
    if (!isNaN(end) && now > end) {
      return { label: `Expired (${item.endDate})`, color: "bg-rose-500 text-white" };
    }
  }
  return { label: "Live Now", color: "bg-emerald-600 text-white" };
}

export default function BannersManagementClient() {
  const [activeTab, setActiveTab] = useState<"hero_slider" | "notice_bar">("hero_slider");

  // Hero Slider state
  const [heroSlides, setHeroSlides] = useState<ExtendedBannerSlide[]>([]);
  const [autoSlideInterval, setAutoSlideInterval] = useState<number>(5000);
  const [previewSlideIndex, setPreviewSlideIndex] = useState<number>(0);
  const [isEditingHeroSlide, setIsEditingHeroSlide] = useState<ExtendedBannerSlide | null>(null);
  const [isAddHeroModalOpen, setIsAddHeroModalOpen] = useState(false);
  const [newHeroSlide, setNewHeroSlide] = useState<ExtendedBannerSlide>({
    id: "",
    src: "/images/banners/banner1.jpeg",
    alt: "",
    href: "/upcoming",
    width: 1365,
    height: 768,
    isActive: true,
    startDate: "",
    endDate: "",
  });

  // Notice Bar state
  const [noticeBanners, setNoticeBanners] = useState<NoticeBannerItem[]>([]);
  const [isNoticeModalOpen, setIsNoticeModalOpen] = useState(false);
  const [newNoticeBanner, setNewNoticeBanner] = useState({
    title: "",
    subtitle: "",
    linkUrl: "/explore",
    buttonText: "Explore Now",
    isActive: true,
    startDate: "",
    endDate: "",
  });

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const fetchBanners = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/banners");
      const data = await res.json();
      if (data.banners) {
        setNoticeBanners(data.banners);
      }
      if (data.heroBanners) {
        setHeroSlides(data.heroBanners);
      }
      if (data.autoSlideInterval) {
        setAutoSlideInterval(data.autoSlideInterval);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load banners.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanners();
  }, []);

  // Preview interval timer
  useEffect(() => {
    const activePreviewSlides = heroSlides.filter((s) => s.isActive !== false);
    if (activePreviewSlides.length <= 1) return;

    const timer = setInterval(() => {
      setPreviewSlideIndex((prev) => (prev + 1) % activePreviewSlides.length);
    }, 4000);

    return () => clearInterval(timer);
  }, [heroSlides]);

  // --- HERO SLIDER HANDLERS ---

  const handleSaveHeroSlider = async (slidesToSave?: BannerSlide[], interval?: number) => {
    setIsSaving(true);
    const slides = slidesToSave || heroSlides;
    const timing = interval !== undefined ? interval : autoSlideInterval;

    try {
      const res = await csrfFetch("/api/v1/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          heroBanners: slides,
          autoSlideInterval: timing,
        }),
      });

      if (res.ok) {
        showToast("Homepage Hero Banner slider updated live! 🚀", "success");
      } else {
        showToast("Failed to save hero slider changes.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleHeroSlide = (id: string) => {
    const updated = heroSlides.map((s) =>
      s.id === id ? { ...s, isActive: !s.isActive } : s
    );
    setHeroSlides(updated);
    handleSaveHeroSlider(updated);
  };

  const moveHeroSlideUp = (index: number) => {
    if (index === 0) return;
    const updated = [...heroSlides];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    updated.forEach((s, idx) => (s.order = idx + 1));
    setHeroSlides(updated);
    handleSaveHeroSlider(updated);
  };

  const moveHeroSlideDown = (index: number) => {
    if (index === heroSlides.length - 1) return;
    const updated = [...heroSlides];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    updated.forEach((s, idx) => (s.order = idx + 1));
    setHeroSlides(updated);
    handleSaveHeroSlider(updated);
  };

  const handleResetHeroToClientStandard = async () => {
    if (
      confirm(
        "Reset Homepage Banners to Client Specification?\n\n- Banner 1: Active (Slide #1)\n- Banner 3: Active (Slide #2)\n- Banner 2: Disabled/Inactive"
      )
    ) {
      const standard: BannerSlide[] = [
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
        {
          id: "banner-2",
          src: "/images/banners/banner2.jpeg",
          alt: "Solo, Couple or Friends - Every Journey, Perfectly Yours - Sanchari Count Memories Not Years",
          href: "/upcoming",
          width: 1600,
          height: 677,
          isActive: false,
          order: 3,
        },
      ];
      setHeroSlides(standard);
      await handleSaveHeroSlider(standard, 5000);
      setAutoSlideInterval(5000);
    }
  };

  const handleAddHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHeroSlide.src.trim()) {
      showToast("Please enter an image path.", "error");
      return;
    }

    const newSlide: BannerSlide = {
      id: `banner-${Date.now()}`,
      src: newHeroSlide.src.trim(),
      alt: newHeroSlide.alt.trim() || "Sanchari Featured Banner",
      href: newHeroSlide.href.trim() || "/upcoming",
      width: newHeroSlide.width || 1920,
      height: newHeroSlide.height || 819,
      isActive: newHeroSlide.isActive,
      order: heroSlides.length + 1,
    };

    const updated = [...heroSlides, newSlide];
    setHeroSlides(updated);
    setIsAddHeroModalOpen(false);
    await handleSaveHeroSlider(updated);
  };

  const handleSaveEditHeroSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingHeroSlide) return;

    const updated = heroSlides.map((s) =>
      s.id === isEditingHeroSlide.id ? isEditingHeroSlide : s
    );
    setHeroSlides(updated);
    setIsEditingHeroSlide(null);
    await handleSaveHeroSlider(updated);
  };

  // --- NOTICE BANNER HANDLERS ---

  const toggleNoticeBanner = async (banner: NoticeBannerItem) => {
    const updated = noticeBanners.map((b) =>
      b.id === banner.id ? { ...b, isActive: !b.isActive } : b
    );
    setNoticeBanners(updated);

    try {
      await csrfFetch("/api/v1/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners: updated }),
      });
      showToast(
        !banner.isActive ? "Notice banner turned ON! 🟢" : "Notice banner turned OFF. ⚪",
        "success"
      );
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const deleteNoticeBanner = async (id: string) => {
    if (!confirm("Are you sure you want to delete this notice banner?")) return;
    const updated = noticeBanners.filter((b) => b.id !== id);
    setNoticeBanners(updated);

    try {
      await csrfFetch("/api/v1/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners: updated }),
      });
      showToast("Notice banner deleted.", "info");
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const handleAddNoticeBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoticeBanner.title.trim()) {
      showToast("Please enter announcement text.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newNoticeBanner),
      });

      if (res.ok) {
        showToast("New notice banner created! 🎉", "success");
        setIsNoticeModalOpen(false);
        setNewNoticeBanner({
          title: "",
          subtitle: "",
          linkUrl: "/explore",
          buttonText: "Explore Now",
          isActive: true,
          startDate: "",
          endDate: "",
        });
        fetchBanners();
      } else {
        showToast("Failed to create banner.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const activeHeroCount = heroSlides.filter((s) => s.isActive !== false).length;
  const activeSlidesForPreview = heroSlides.filter((s) => s.isActive !== false);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              CMS Media Management
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Banner & Slider Management
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Control the homepage dual-banner slider and header announcement banners.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-[#0F3D2E]/10 p-1.5 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("hero_slider")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "hero_slider"
                ? "bg-[#0F3D2E] text-white shadow-sm"
                : "text-[#0F3D2E] hover:bg-white/50"
            }`}
          >
            Homepage Hero Slider
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("notice_bar")}
            className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "notice_bar"
                ? "bg-[#0F3D2E] text-white shadow-sm"
                : "text-[#0F3D2E] hover:bg-white/50"
            }`}
          >
            Notice Bar Banners
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading banner configuration...</p>
        </div>
      ) : activeTab === "hero_slider" ? (
        /* TAB 1: HOMEPAGE HERO BANNER SLIDER */
        <div className="space-y-6">
          {/* Status & Timing Settings Bar */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0F3D2E]/10 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                    Live Slider Status
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    {activeHeroCount} Active Slides (Banner 1 & Banner 3)
                  </span>
                </div>
                <h2 className="text-lg font-serif font-black text-[#0F3D2E]">
                  Homepage Banner Automatic Sequence
                </h2>
                <p className="text-xs text-gray-500">
                  Continuous sequence: <strong>Banner 1 &rarr; Banner 3 &rarr; Banner 1 &rarr; Banner 3</strong>. Banner 2 is disabled.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                {/* Slide Interval Selector */}
                <div className="flex items-center gap-2 bg-[#F6F5F0] px-3.5 py-2 rounded-xl border border-gray-200">
                  <Clock size={16} className="text-[#0F3D2E]" />
                  <span className="text-xs font-bold text-[#0F3D2E]">Interval:</span>
                  <select
                    value={autoSlideInterval}
                    onChange={(e) => {
                      const newInt = Number(e.target.value);
                      setAutoSlideInterval(newInt);
                      handleSaveHeroSlider(heroSlides, newInt);
                    }}
                    className="bg-transparent text-xs font-bold text-[#0F3D2E] focus:outline-none cursor-pointer"
                  >
                    <option value={3000}>3 Seconds</option>
                    <option value={5000}>5 Seconds (Recommended)</option>
                    <option value={7000}>7 Seconds</option>
                    <option value={10000}>10 Seconds</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={handleResetHeroToClientStandard}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 text-xs font-bold text-gray-700 transition-colors cursor-pointer"
                  title="Reset to Banner 1 & Banner 3 (Banner 2 Disabled)"
                >
                  <RotateCcw size={14} />
                  <span>Reset to Standard</span>
                </button>
              </div>
            </div>

            {/* Live Interactive Mini-Preview */}
            {activeSlidesForPreview.length > 0 && (
              <div className="pt-3 border-t border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
                    Live Front-End Preview ({activeSlidesForPreview[previewSlideIndex]?.id})
                  </span>
                  <span className="text-[11px] text-gray-400">
                    Slide {previewSlideIndex + 1} of {activeSlidesForPreview.length}
                  </span>
                </div>
                <div className="relative w-full rounded-2xl overflow-hidden bg-[#0A261D] aspect-[21/9] border border-[#0F3D2E]/20 shadow-inner">
                  {activeSlidesForPreview.map((slide, idx) => (
                    <div
                      key={slide.id}
                      className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                        idx === previewSlideIndex ? "opacity-100" : "opacity-0 pointer-events-none"
                      }`}
                    >
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        className="object-contain"
                        sizes="(max-width: 1024px) 100vw, 800px"
                      />
                    </div>
                  ))}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex gap-1.5 bg-black/40 px-2 py-1 rounded-full">
                    {activeSlidesForPreview.map((_, idx) => (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all ${
                          idx === previewSlideIndex ? "w-5 bg-[#D4AF37]" : "w-1.5 bg-white/50"
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Banner Slides List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-serif font-black text-[#0F3D2E]">
                Configured Banners ({heroSlides.length} Total)
              </h3>
              <button
                type="button"
                onClick={() => setIsAddHeroModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-xs font-bold hover:bg-[#16513d] transition-all cursor-pointer shadow-xs"
              >
                <Plus size={16} className="text-[#D4AF37]" />
                <span>Add Banner Slide</span>
              </button>
            </div>

            {heroSlides.map((slide, index) => {
              const isActive = slide.isActive !== false;
              const isBanner1 = slide.src.includes("banner1") || slide.id === "banner-1";
              const isBanner2 = slide.src.includes("banner2") || slide.id === "banner-2";
              const isBanner3 = slide.src.includes("banner3") || slide.id === "banner-3";

              return (
                <div
                  key={slide.id || index}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs ${
                    isActive
                      ? "bg-white border-emerald-300"
                      : "bg-gray-50 border-gray-200 opacity-60"
                  }`}
                >
                  {/* Left: Thumbnail & Details */}
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="relative w-28 sm:w-36 h-16 sm:h-20 rounded-xl overflow-hidden bg-[#0A261D] shrink-0 border border-gray-200">
                      <Image
                        src={slide.src}
                        alt={slide.alt}
                        fill
                        className="object-contain"
                        sizes="150px"
                      />
                    </div>

                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        {(() => {
                          const sched = getScheduleStatus({
                            isActive,
                            startDate: slide.startDate,
                            endDate: slide.endDate,
                          });
                          return (
                            <span
                              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${sched.color}`}
                            >
                              {sched.label}
                            </span>
                          );
                        })()}

                        {isBanner1 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            Client Banner 1 (1365×768)
                          </span>
                        )}
                        {isBanner3 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Client Banner 3 (1920×819)
                          </span>
                        )}
                        {isBanner2 && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                            Client Banner 2 (Reserved for Customized Trips)
                          </span>
                        )}
                      </div>

                      <h4 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                        {slide.alt || slide.id}
                      </h4>
                      <p className="text-xs text-gray-500 truncate">
                        File: <code className="text-[#0F3D2E] font-semibold">{slide.src}</code> &rarr; Link: {slide.href}
                      </p>
                    </div>
                  </div>

                  {/* Right: Controls */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    {/* Order Move Buttons */}
                    <button
                      type="button"
                      disabled={index === 0}
                      onClick={() => moveHeroSlideUp(index)}
                      className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                      title="Move slide earlier in rotation"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      disabled={index === heroSlides.length - 1}
                      onClick={() => moveHeroSlideDown(index)}
                      className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 disabled:opacity-30 cursor-pointer"
                      title="Move slide later in rotation"
                    >
                      <ArrowDown size={16} />
                    </button>

                    {/* 1-Tap Toggle Live / Off */}
                    <button
                      type="button"
                      onClick={() => toggleHeroSlide(slide.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Eye size={14} />
                          <span>Live</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>

                    {/* Edit Details Button */}
                    <button
                      type="button"
                      onClick={() => setIsEditingHeroSlide(slide)}
                      className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-100 cursor-pointer"
                      title="Edit slide link or alt text"
                    >
                      <Edit size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Save Button Bar */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSaveHeroSlider()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                  <span>Publishing Changes...</span>
                </>
              ) : (
                <>
                  <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                  <span>Publish Banner Slider Changes</span>
                </>
              )}
            </button>
          </div>
        </div>
      ) : (
        /* TAB 2: PROMOTIONAL NOTICE BAR BANNERS */
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-serif font-black text-[#0F3D2E]">
                Header Notice Announcements
              </h2>
              <p className="text-xs text-gray-500">
                Top notification banner above the navbar for urgent offers or announcements.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsNoticeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-xs font-bold hover:bg-[#16513d] cursor-pointer shadow-xs"
            >
              <Plus size={16} className="text-[#D4AF37]" />
              <span>Add Notice Banner</span>
            </button>
          </div>

          {noticeBanners.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
                <Sparkles size={32} />
              </div>
              <p className="text-xs text-gray-500">No notice banners currently active.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {noticeBanners.map((b) => (
                <div
                  key={b.id}
                  className={`p-4 sm:p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                    b.isActive
                      ? "bg-white border-emerald-200"
                      : "bg-gray-50 border-gray-200 opacity-60"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {(() => {
                        const sched = getScheduleStatus({
                          isActive: b.isActive,
                          startDate: b.startDate,
                          endDate: b.endDate,
                        });
                        return (
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${sched.color}`}
                          >
                            {sched.label}
                          </span>
                        );
                      })()}
                      <h4 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                        {b.title}
                      </h4>
                    </div>
                    {b.subtitle && (
                      <p className="text-xs text-gray-600 truncate">{b.subtitle}</p>
                    )}
                    <p className="text-[11px] text-gray-400">
                      Button: &ldquo;{b.buttonText}&rdquo; &rarr; {b.linkUrl}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleNoticeBanner(b)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        b.isActive
                          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {b.isActive ? (
                        <>
                          <Eye size={14} />
                          <span>Live</span>
                        </>
                      ) : (
                        <>
                          <EyeOff size={14} />
                          <span>Disabled</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteNoticeBanner(b.id)}
                      className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Notice"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Edit Hero Slide Modal */}
      {isEditingHeroSlide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-serif font-black text-[#0F3D2E]">
                Edit Banner Slide Details
              </h3>
              <button
                onClick={() => setIsEditingHeroSlide(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEditHeroSlide} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Image URL / Path *
                </label>
                <input
                  type="text"
                  value={isEditingHeroSlide.src}
                  onChange={(e) =>
                    setIsEditingHeroSlide({ ...isEditingHeroSlide, src: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Descriptive Alt Text (Accessibility & SEO) *
                </label>
                <input
                  type="text"
                  value={isEditingHeroSlide.alt}
                  onChange={(e) =>
                    setIsEditingHeroSlide({ ...isEditingHeroSlide, alt: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Click Destination Link *
                </label>
                <input
                  type="text"
                  value={isEditingHeroSlide.href}
                  onChange={(e) =>
                    setIsEditingHeroSlide({ ...isEditingHeroSlide, href: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={isEditingHeroSlide.startDate || ""}
                    onChange={(e) =>
                      setIsEditingHeroSlide({ ...isEditingHeroSlide, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    End Date / Expiry (Optional)
                  </label>
                  <input
                    type="date"
                    value={isEditingHeroSlide.endDate || ""}
                    onChange={(e) =>
                      setIsEditingHeroSlide({ ...isEditingHeroSlide, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingHeroSlide(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Save Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Hero Slide Modal */}
      {isAddHeroModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-serif font-black text-[#0F3D2E]">
                Add Homepage Banner Slide
              </h3>
              <button
                onClick={() => setIsAddHeroModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddHeroSlide} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Image Path / URL *
                </label>
                <input
                  type="text"
                  value={newHeroSlide.src}
                  onChange={(e) => setNewHeroSlide({ ...newHeroSlide, src: e.target.value })}
                  placeholder="e.g. /images/banners/banner1.jpeg or /images/banners/banner3.png"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Descriptive Alt Text *
                </label>
                <input
                  type="text"
                  value={newHeroSlide.alt}
                  onChange={(e) => setNewHeroSlide({ ...newHeroSlide, alt: e.target.value })}
                  placeholder="e.g. Sanchari Expeditions - Wander. Discover. Connect."
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Destination Link
                </label>
                <input
                  type="text"
                  value={newHeroSlide.href}
                  onChange={(e) => setNewHeroSlide({ ...newHeroSlide, href: e.target.value })}
                  placeholder="/upcoming"
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newHeroSlide.startDate || ""}
                    onChange={(e) =>
                      setNewHeroSlide({ ...newHeroSlide, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    End Date / Expiry (Optional)
                  </label>
                  <input
                    type="date"
                    value={newHeroSlide.endDate || ""}
                    onChange={(e) =>
                      setNewHeroSlide({ ...newHeroSlide, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddHeroModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md cursor-pointer"
                >
                  Add Banner Slide
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Notice Modal */}
      {isNoticeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h3 className="text-lg font-serif font-black text-[#0F3D2E]">
                Create Notice Announcement
              </h3>
              <button
                onClick={() => setIsNoticeModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddNoticeBanner} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Main Announcement Text *
                </label>
                <input
                  type="text"
                  value={newNoticeBanner.title}
                  onChange={(e) =>
                    setNewNoticeBanner({ ...newNoticeBanner, title: e.target.value })
                  }
                  placeholder="e.g. 🎉 Monsoon Special: Flat 10% OFF on all treks!"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Subtitle / Promo Code Details
                </label>
                <input
                  type="text"
                  value={newNoticeBanner.subtitle}
                  onChange={(e) =>
                    setNewNoticeBanner({ ...newNoticeBanner, subtitle: e.target.value })
                  }
                  placeholder="e.g. Use coupon MONSOON10 at checkout. Valid this weekend."
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={newNoticeBanner.buttonText}
                    onChange={(e) =>
                      setNewNoticeBanner({ ...newNoticeBanner, buttonText: e.target.value })
                    }
                    placeholder="Book Now"
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Button Link
                  </label>
                  <input
                    type="text"
                    value={newNoticeBanner.linkUrl}
                    onChange={(e) =>
                      setNewNoticeBanner({ ...newNoticeBanner, linkUrl: e.target.value })
                    }
                    placeholder="/explore"
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Start Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={newNoticeBanner.startDate || ""}
                    onChange={(e) =>
                      setNewNoticeBanner({ ...newNoticeBanner, startDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    End Date / Expiry (Optional)
                  </label>
                  <input
                    type="date"
                    value={newNoticeBanner.endDate || ""}
                    onChange={(e) =>
                      setNewNoticeBanner({ ...newNoticeBanner, endDate: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsNoticeModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md cursor-pointer disabled:opacity-50"
                >
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
