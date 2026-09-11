"use client";

import { useState, useEffect } from "react";
import {
  Settings,
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Globe,
  Share2,
  Video,
  Check,
  Loader2,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";

export default function SettingsManagementClient() {
  const { showToast } = useAdminToast();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [settings, setSettings] = useState({
    siteName: "SANCHARI",
    siteTagline: "Curated Weekend Treks & Scenic Getaways Across South India",
    contactPhone: "+91 98765 43210",
    contactWhatsapp: "+91 98765 43210",
    contactEmail: "hello@sanchari.in",
    officeAddress: "Indiranagar, Bangalore, Karnataka 560038",
    instagramUrl: "https://instagram.com/sanchari.treks",
    youtubeUrl: "https://youtube.com/@sancharitreks",
    facebookUrl: "https://facebook.com/sancharitreks",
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
            Update your phone, WhatsApp, office address, and social handles across the website.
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
                    placeholder="hello@sanchari.in"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Office / City Address
                </label>
                <div className="relative">
                  <MapPin
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={settings.officeAddress}
                    onChange={(e) =>
                      setSettings({ ...settings, officeAddress: e.target.value })
                    }
                    placeholder="Bangalore, Karnataka"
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
                    placeholder="https://instagram.com/sanchari.treks"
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
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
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
                    className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 disabled:opacity-50 cursor-pointer"
            >
              {isSaving ? (
                <>
                  <Loader2 size={18} className="animate-spin text-[#D4AF37]" />
                  <span>Saving Changes...</span>
                </>
              ) : (
                <>
                  <Check size={18} className="text-[#D4AF37]" strokeWidth={3} />
                  <span>Save Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
