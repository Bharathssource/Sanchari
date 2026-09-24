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
  Power,
  AlertTriangle,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";
import { csrfFetch } from "@/lib/csrf-client";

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
    // Logo Presentation Settings
    logoSizePreset: "standard",
    logoDesktopSize: "28",
    logoMobileSize: "24",
    logoEmblemScale: "1.18",
    logoEmblemWordmarkGap: "1.5",
    logoFooterSize: "24",
  });

  const [maintenance, setMaintenance] = useState({
    enabled: false,
    heading: "Scheduled Experience Upgrades in Progress",
    message:
      "Sanchari is undergoing routine platform enhancement to bring you an even better travel booking experience. We will be back online shortly.",
    expectedReturn: "",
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
        if (data.maintenance) {
          setMaintenance((prev) => ({ ...prev, ...data.maintenance }));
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
      const res = await csrfFetch("/api/v1/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings, maintenance }),
      });

      if (res.ok) {
        showToast("Settings & Maintenance status updated successfully! ✅", "success");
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
          {/* Website Status & Maintenance Mode Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                    maintenance.enabled ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800"
                  }`}
                >
                  <Power size={16} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F3D2E]">
                    Website Availability & Maintenance Mode
                  </h2>
                  <p className="text-xs text-gray-500">
                    Control public availability while making updates or scheduled enhancements.
                  </p>
                </div>
              </div>

              {/* Status Indicator & Switch */}
              <div className="flex items-center gap-3">
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full border ${
                    maintenance.enabled
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-emerald-50 text-emerald-800 border-emerald-300"
                  }`}
                >
                  {maintenance.enabled ? "● Maintenance Mode (Public Offline)" : "● Website Live"}
                </span>

                <button
                  type="button"
                  onClick={() => setMaintenance({ ...maintenance, enabled: !maintenance.enabled })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                    maintenance.enabled ? "bg-amber-500" : "bg-gray-300"
                  }`}
                  aria-label="Toggle Maintenance Mode"
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
                      maintenance.enabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            </div>

            {maintenance.enabled ? (
              <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4">
                <div className="flex items-start gap-2.5 text-xs text-amber-900 font-medium">
                  <AlertTriangle size={16} className="text-amber-700 shrink-0 mt-0.5" />
                  <div>
                    <strong>Maintenance is Active:</strong> General public visitors will see your custom holding notice. Authenticated administrators can still navigate the entire website.
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                      Maintenance Screen Heading
                    </label>
                    <input
                      type="text"
                      value={maintenance.heading}
                      onChange={(e) => setMaintenance({ ...maintenance, heading: e.target.value })}
                      placeholder="Scheduled Experience Upgrades in Progress"
                      className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                      Maintenance Notice Message
                    </label>
                    <textarea
                      rows={3}
                      value={maintenance.message}
                      onChange={(e) => setMaintenance({ ...maintenance, message: e.target.value })}
                      placeholder="Sanchari is undergoing routine platform enhancement..."
                      className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                      Expected Return Time (Optional)
                    </label>
                    <input
                      type="text"
                      value={maintenance.expectedReturn || ""}
                      onChange={(e) => setMaintenance({ ...maintenance, expectedReturn: e.target.value })}
                      placeholder="e.g. Today at 6:00 PM IST or Tomorrow Morning"
                      className="w-full px-4 py-2.5 bg-white border border-amber-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-gray-500">
                The public website is online and accepting visitor bookings normally. Switch on Maintenance Mode when performing updates or structural changes.
              </p>
            )}
          </div>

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

            {/* Production Logo Selector */}
            <div className="space-y-3 pt-1 pb-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Select Production Logo
                </label>
                <span className="text-[11px] text-[#D4AF37] font-semibold">
                  Saves persistently to website &amp; components
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    id: "logo-1",
                    label: "Logo 1",
                    badge: "Official Live",
                    path: "/logo/official-logo.png",
                  },
                  {
                    id: "logo-2",
                    label: "Logo 2",
                    badge: "Candidate A",
                    path: "/logo-preview/logo-option-2.png",
                  },
                  {
                    id: "logo-3",
                    label: "Logo 3",
                    badge: "Candidate B",
                    path: "/logo-preview/logo-option-3.png",
                  },
                ].map((opt) => {
                  const isSelected =
                    opt.id === "logo-1"
                      ? settings.siteLogo === "/logo/official-logo.png" ||
                        settings.siteLogo?.includes("logo-1") ||
                        settings.siteLogo?.includes("logo-option-1") ||
                        !settings.siteLogo
                      : opt.id === "logo-2"
                      ? settings.siteLogo?.includes("logo-2") || settings.siteLogo?.includes("logo-option-2")
                      : settings.siteLogo?.includes("logo-3") || settings.siteLogo?.includes("logo-option-3");

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSettings({ ...settings, siteLogo: opt.path })}
                      className={`text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5 ${
                        isSelected
                          ? "bg-white border-[#D4AF37] shadow-md ring-2 ring-[#D4AF37]/30"
                          : "bg-gray-50/70 hover:bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-serif font-black text-[#0F3D2E]">
                          {opt.label}
                        </span>
                        {isSelected ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F3D2E] text-[#D4AF37]">
                            <Check size={10} />
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-gray-400">
                            {opt.badge}
                          </span>
                        )}
                      </div>

                      {/* White / Ivory Frame Container */}
                      <div className="bg-[#0F3D2E] p-2.5 rounded-xl flex items-center justify-center">
                        <div className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-lg p-1.5 shadow-xs flex items-center justify-center">
                          <div className="relative w-10 h-10 flex items-center justify-center">
                            <Image
                              src={opt.path}
                              alt={opt.label}
                              fill
                              sizes="40px"
                              className={`object-contain ${opt.id === "logo-3" ? "scale-[1.18]" : ""}`}
                              style={opt.id === "logo-3" ? { transform: "scale(1.18)" } : undefined}
                            />
                          </div>
                        </div>
                      </div>

                      <code className="text-[9.5px] font-mono text-gray-500 truncate block">
                        {opt.path}
                      </code>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Logo Preview & Input */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Active Logo Asset Path *
                </label>
                <div className="flex items-center gap-3 mb-2">
                  <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-[#F6F5F0] border border-[#D4AF37]/30 p-1 shrink-0 flex items-center justify-center">
                    <Image
                      src={settings.siteLogo || "/logo/official-logo.png"}
                      alt="SANCHARI Official Logo"
                      fill
                      className={`object-contain ${
                        settings.siteLogo?.includes("logo-3") || settings.siteLogo?.includes("logo-option-3")
                          ? "scale-[1.18]"
                          : ""
                      }`}
                      style={
                        settings.siteLogo?.includes("logo-3") || settings.siteLogo?.includes("logo-option-3")
                          ? { transform: "scale(1.18)" }
                          : undefined
                      }
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F3D2E] truncate">
                      Current Logo Selection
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
                  Default: <code className="font-semibold">/logo/official-logo.png</code>. Select a preset above or enter custom path.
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
 
          {/* Logo Presentation Settings Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                <SlidersHorizontal size={16} />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#0F3D2E]">
                  Logo Presentation Settings
                </h2>
                <p className="text-xs text-gray-500">
                  Control how the logo appears across desktop, mobile, and footer. Changes apply site-wide.
                </p>
              </div>
            </div>
 
            {/* Logo Size Presets */}
            <div className="space-y-3 pt-1 pb-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Size Preset
                </label>
                <span className="text-[11px] text-[#D4AF37] font-semibold">
                  Quick presets for common layouts
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: "compact", label: "Compact", badge: "Tight navbar" },
                  { id: "standard", label: "Standard", badge: "Balanced" },
                  { id: "large", label: "Large", badge: "Prominent" },
                ].map((preset) => {
                  const isSelected = settings.logoSizePreset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        if (preset.id === "compact") {
                          setSettings({
                            ...settings,
                            logoSizePreset: "compact",
                            logoDesktopSize: "24",
                            logoMobileSize: "20",
                            logoEmblemScale: "1.10",
                            logoEmblemWordmarkGap: "1.0",
                            logoFooterSize: "20",
                          });
                        } else if (preset.id === "standard") {
                          setSettings({
                            ...settings,
                            logoSizePreset: "standard",
                            logoDesktopSize: "28",
                            logoMobileSize: "24",
                            logoEmblemScale: "1.18",
                            logoEmblemWordmarkGap: "1.5",
                            logoFooterSize: "24",
                          });
                        } else if (preset.id === "large") {
                          setSettings({
                            ...settings,
                            logoSizePreset: "large",
                            logoDesktopSize: "36",
                            logoMobileSize: "28",
                            logoEmblemScale: "1.20",
                            logoEmblemWordmarkGap: "2.0",
                            logoFooterSize: "28",
                          });
                        }
                      }}
                      className={`text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-2.5 ${
                        settings.logoSizePreset === preset.id
                          ? "bg-white border-[#D4AF37] shadow-md ring-2 ring-[#D4AF37]/30"
                          : "bg-gray-50/70 hover:bg-white border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-serif font-black text-[#0F3D2E]">
                          {preset.label}
                        </span>
                        {settings.logoSizePreset === preset.id ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F3D2E] text-[#D4AF37]">
                            <Check size={10} />
                            Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-gray-400">
                            {preset.badge}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-gray-500">
                          Desktop: {preset.id === "compact" ? "24px" : preset.id === "standard" ? "28px" : "36px"}
                        </span>
                        <span className="text-[10px] text-gray-500">
                          Mobile: {preset.id === "compact" ? "20px" : preset.id === "standard" ? "24px" : "28px"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
 
            {/* Advanced Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Desktop Emblem Size (px)
                </label>
                <input
                  type="number"
                  min="16"
                  max="64"
                  value={settings.logoDesktopSize}
                  onChange={(e) => setSettings({ ...settings, logoDesktopSize: e.target.value, logoSizePreset: "custom" })}
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Emblem container size on desktop navbar. Default: 28px
                </p>
              </div>
 
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Mobile Emblem Size (px)
                </label>
                <input
                  type="number"
                  min="16"
                  max="48"
                  value={settings.logoMobileSize}
                  onChange={(e) => setSettings({ ...settings, logoMobileSize: e.target.value, logoSizePreset: "custom" })}
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Emblem container size on mobile navbar/drawer. Default: 24px
                </p>
              </div>
 
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Footer Logo Size (px)
                </label>
                <input
                  type="number"
                  min="16"
                  max="56"
                  value={settings.logoFooterSize}
                  onChange={(e) => setSettings({ ...settings, logoFooterSize: e.target.value, logoSizePreset: "custom" })}
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Logo size in footer. Default: 24px
                </p>
              </div>
 
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Emblem Scale
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.8"
                  max="1.5"
                  value={settings.logoEmblemScale}
                  onChange={(e) => setSettings({ ...settings, logoEmblemScale: e.target.value, logoSizePreset: "custom" })}
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Internal scale for emblem within container. Default: 1.15
                </p>
              </div>
 
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Emblem–Wordmark Gap
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.5"
                  max="3.0"
                  value={settings.logoEmblemWordmarkGap}
                  onChange={(e) => setSettings({ ...settings, logoEmblemWordmarkGap: e.target.value, logoSizePreset: "custom" })}
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Gap between emblem and wordmark (Tailwind units). Default: 1.5
                </p>
              </div>
 
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    setSettings({
                      ...settings,
                      logoSizePreset: "standard",
                      logoDesktopSize: "28",
                      logoMobileSize: "24",
                      logoEmblemScale: "1.18",
                      logoEmblemWordmarkGap: "1.5",
                      logoFooterSize: "24",
                    });
                  }}
                  className="w-full px-4 py-2.5 bg-gray-100 hover:bg-gray-200 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 transition-colors"
                >
                  <RotateCcw size={12} className="inline mr-1" />
                  Reset to Recommended
                </button>
              </div>
            </div>
 
            {/* Live Preview */}
            <div className="p-4 rounded-2xl bg-[#F6F5F0]/50 border border-[#D4AF37]/20 space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Live Preview
                </span>
                <span className="text-[10px] text-[#D4AF37] font-semibold">
                  Updates instantly as you change settings
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="relative w-10 h-10 bg-[#0F3D2E] p-2 rounded-xl flex items-center justify-center">
                  <div className="relative w-8 h-8 bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-lg p-1 flex items-center justify-center">
                    <Image
                      src={settings.siteLogo || "/logo/official-logo.png"}
                      alt="SANCHARI Logo Preview"
                      fill
                      sizes="32px"
                      className={`object-contain ${
                        settings.siteLogo?.includes("logo-3") || settings.siteLogo?.includes("logo-option-3")
                          ? "scale-[1.15]"
                          : ""
                      }`}
                      style={
                        settings.siteLogo?.includes("logo-3") || settings.siteLogo?.includes("logo-option-3")
                          ? { transform: "scale(1.15)" }
                          : undefined
                      }
                    />
                  </div>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xl font-serif font-black text-white leading-none">
                    {settings.siteName || siteConfig.brand.name}
                  </span>
                  <span className="text-[8px] font-semibold tracking-[0.1em] uppercase text-sanchari-gold">
                    {settings.siteTagline || siteConfig.brand.tagline}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[10px] text-gray-500">
                <span>Desktop: {settings.logoDesktopSize}px</span>
                <span className="mx-1">|</span>
                <span>Mobile: {settings.logoMobileSize}px</span>
                <span className="mx-1">|</span>
                <span>Scale: {settings.logoEmblemScale}</span>
                <span className="mx-1">|</span>
                <span>Gap: {settings.logoEmblemWordmarkGap}</span>
                <span className="mx-1">|</span>
                <span>Footer: {settings.logoFooterSize}px</span>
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
