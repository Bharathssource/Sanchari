"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  Phone,
  MessageSquare,
  Mail,
  Globe,
  Share2,
  Video,
  Check,
  Loader2,
  Image as ImageIcon,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

export default function SettingsManagementClient() {
  const { showToast } = useAdminToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [settings, setSettings] = useState({
    siteName: siteConfig.brand.name,
    siteTagline: siteConfig.brand.tagline,
    siteLogo: mediaConfig.logos.official || "/logo/official-logo.png",
    siteFavicon: "/favicon.ico",
    contactPhone: siteConfig.contact.phone.display,
    contactWhatsapp: siteConfig.contact.phone.display,
    contactEmail: siteConfig.contact.email.general,
    instagramUrl:
      siteConfig.socialLinks.find((s) => s.code === "Instagram")?.url ||
      "https://www.instagram.com/sancharix.in/",
    youtubeUrl: "",
    facebookUrl: "",
  });

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/v1/admin/settings");
        const data = await res.json();
        if (data.settings) {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
      } catch (err) {
        console.error(err);
        showToast("Could not load settings.", "error");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });

      if (res.ok) {
        showToast("Settings updated successfully! ✅", "success");
      } else {
        showToast("Failed to save settings.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Business Configuration
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Website & Contact Settings
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Update your logo, branding assets, phone, WhatsApp, email, and social handles across the website.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading settings...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Brand Assets & Media Management Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <ImageIcon size={16} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F3D2E]">
                  Brand Assets & Logo
                </h2>
                <p className="text-xs text-gray-500">
                  Manage the official SANCHARI logo and favicon displayed across all pages.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Logo Preview & Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Official Website Logo *
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#F6F5F0] border border-[#D4AF37]/30 p-1 shrink-0 flex items-center justify-center">
                    <Image
                      src={settings.siteLogo || "/logo/official-logo.png"}
                      alt="SANCHARI Official Logo"
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F3D2E] truncate">
                      Current Logo
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {settings.siteLogo}
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={settings.siteLogo}
                  onChange={(e) => setSettings({ ...settings, siteLogo: e.target.value })}
                  placeholder="/logo/official-logo.png"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Default: <code className="font-semibold">/logo/official-logo.png</code>. Upload new logos via Media Library.
                </p>
              </div>

              {/* Favicon Preview & Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Website Favicon / Browser Icon
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#F6F5F0] border border-gray-200 p-2 shrink-0 flex items-center justify-center">
                    <Image
                      src={settings.siteFavicon || "/favicon.ico"}
                      alt="Favicon"
                      width={32}
                      height={32}
                      className="object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F3D2E] truncate">
                      Browser Tab Icon
                    </p>
                    <p className="text-[11px] text-gray-500 truncate">
                      {settings.siteFavicon}
                    </p>
                  </div>
                </div>
                <input
                  type="text"
                  value={settings.siteFavicon}
                  onChange={(e) => setSettings({ ...settings, siteFavicon: e.target.value })}
                  placeholder="/favicon.ico"
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Default: <code className="font-semibold">/favicon.ico</code>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Brand Name
                </label>
                <input
                  type="text"
                  value={settings.siteName}
                  onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                  placeholder="SANCHARI"
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Brand Tagline
                </label>
                <input
                  type="text"
                  value={settings.siteTagline}
                  onChange={(e) => setSettings({ ...settings, siteTagline: e.target.value })}
                  placeholder="Wander. Discover. Connect."
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                />
              </div>
            </div>
          </div>

          {/* Contact Details Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Phone size={16} />
              </div>
              <h2 className="text-base font-bold text-[#0F3D2E]">
                Contact & Support Channels
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  WhatsApp Support Number *
                </label>
                <div className="relative">
                  <MessageSquare
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-600"
                  />
                  <input
                    type="text"
                    value={settings.contactWhatsapp}
                    onChange={(e) =>
                      setSettings({ ...settings, contactWhatsapp: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Customer WhatsApp inquiries will be routed to this number.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Calling Phone Number *
                </label>
                <div className="relative">
                  <Phone
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={settings.contactPhone}
                    onChange={(e) =>
                      setSettings({ ...settings, contactPhone: e.target.value })
                    }
                    placeholder="+91 98765 43210"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Displayed in header and footer for customer voice calls.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Support Email Address *
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="email"
                    value={settings.contactEmail}
                    onChange={(e) =>
                      setSettings({ ...settings, contactEmail: e.target.value })
                    }
                    placeholder="sancharitrips2.0@gmail.com"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Social Media Channels Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-800 flex items-center justify-center">
                <Globe size={16} />
              </div>
              <h2 className="text-base font-bold text-[#0F3D2E]">
                Social Media Links
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Instagram Profile Link
                </label>
                <div className="relative">
                  <Share2
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-rose-500"
                  />
                  <input
                    type="url"
                    value={settings.instagramUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, instagramUrl: e.target.value })
                    }
                    placeholder="https://www.instagram.com/sancharix.in/"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  YouTube Channel Link
                </label>
                <div className="relative">
                  <Video
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-red-600"
                  />
                  <input
                    type="url"
                    value={settings.youtubeUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, youtubeUrl: e.target.value })
                    }
                    placeholder="https://youtube.com/@sanchari"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Facebook Page Link
                </label>
                <div className="relative">
                  <Globe
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-blue-600"
                  />
                  <input
                    type="url"
                    value={settings.facebookUrl}
                    onChange={(e) =>
                      setSettings({ ...settings, facebookUrl: e.target.value })
                    }
                    placeholder="https://facebook.com/sanchari"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                  <span>Saving Settings...</span>
                </>
              ) : (
                <>
                  <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                  <span>Save All Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
