"use client";

import { useState, useEffect } from "react";
import {
  Sparkles,
  Plus,
  Trash2,
  Check,
  Loader2,
  X,
  ExternalLink,
  Eye,
  EyeOff,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";

interface BannerItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl?: string;
  linkUrl: string;
  buttonText: string;
  isActive: boolean;
  order: number;
}

export default function BannersManagementClient() {
  const [banners, setBanners] = useState<BannerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const [newBanner, setNewBanner] = useState({
    title: "",
    subtitle: "",
    linkUrl: "/explore",
    buttonText: "Explore Now",
    isActive: true,
  });

  const fetchBanners = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/banners");
      const data = await res.json();
      if (data.banners) {
        setBanners(data.banners);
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

  const toggleBanner = async (banner: BannerItem) => {
    const updated = banners.map((b) =>
      b.id === banner.id ? { ...b, isActive: !b.isActive } : b
    );
    setBanners(updated);

    try {
      await fetch("/api/v1/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners: updated }),
      });
      showToast(
        !banner.isActive ? "Banner turned ON! 🟢" : "Banner turned OFF. ⚪",
        "success"
      );
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const deleteBanner = async (id: string) => {
    if (!confirm("Are you sure you want to delete this banner?")) return;
    const updated = banners.filter((b) => b.id !== id);
    setBanners(updated);

    try {
      await fetch("/api/v1/admin/banners", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ banners: updated }),
      });
      showToast("Banner deleted.", "info");
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const handleAddBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBanner.title.trim()) {
      showToast("Please enter banner announcement text.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/v1/admin/banners", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBanner),
      });

      if (res.ok) {
        showToast("New banner created! 🎉", "success");
        setIsModalOpen(false);
        setNewBanner({
          title: "",
          subtitle: "",
          linkUrl: "/explore",
          buttonText: "Explore Now",
          isActive: true,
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

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Announcements & Offers
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Promotional Notice Banners
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Display urgent notices, seasonal discounts, or festival greetings at the top of your website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus size={18} className="text-[#D4AF37]" strokeWidth={3} />
          <span>Add Notice Banner</span>
        </button>
      </div>

      {/* Banners List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading banners...</p>
        </div>
      ) : banners.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Sparkles size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No banners currently active</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Create an announcement banner to inform visitors about upcoming seasonal treks or festival discount codes.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F3D2E] text-white hover:bg-[#16513d]"
          >
            + Create Notice Banner
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {banners.map((b) => (
            <div
              key={b.id}
              className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                b.isActive
                  ? "bg-gradient-to-r from-emerald-50 to-white border-emerald-200"
                  : "bg-gray-50 border-gray-200 opacity-60"
              }`}
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      b.isActive
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-400 text-white"
                    }`}
                  >
                    {b.isActive ? "Live Notice" : "Off"}
                  </span>
                  <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                    {b.title}
                  </h3>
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
                  onClick={() => toggleBanner(b)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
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
                  onClick={() => deleteBanner(b.id)}
                  className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="Delete Banner"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Banner Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                    Create Notice Banner
                  </h2>
                  <p className="text-xs text-gray-500">
                    Add an offer or announcement on the website
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleAddBanner} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Main Announcement Text *
                </label>
                <input
                  type="text"
                  value={newBanner.title}
                  onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                  placeholder="e.g. 🎉 Dussehra Special Offer: Flat 10% OFF on all treks!"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Subtitle / Promo Code Details
                </label>
                <input
                  type="text"
                  value={newBanner.subtitle}
                  onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                  placeholder="e.g. Use coupon FESTIVE10 at checkout. Valid till Sunday."
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Button Text
                  </label>
                  <input
                    type="text"
                    value={newBanner.buttonText}
                    onChange={(e) => setNewBanner({ ...newBanner, buttonText: e.target.value })}
                    placeholder="e.g. Book Now"
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Button Destination Link
                  </label>
                  <input
                    type="text"
                    value={newBanner.linkUrl}
                    onChange={(e) => setNewBanner({ ...newBanner, linkUrl: e.target.value })}
                    placeholder="e.g. /explore or /package/munnar"
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                      <span>Publish Banner</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
