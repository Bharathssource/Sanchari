"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  ExternalLink,
  Smartphone,
  Monitor,
  Sparkles,
  Layers,
  ArrowRight,
  Info,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

interface LogoOption {
  id: "logo-1" | "logo-2" | "logo-3";
  title: string;
  subtitle: string;
  badgeLabel: string;
  badgeType: "current" | "candidate";
  src: string;
  fallbackSrc?: string;
  filePath: string;
  description: string;
  isCurrent: boolean;
}

const LOGO_OPTIONS: LogoOption[] = [
  {
    id: "logo-1",
    title: "Logo Option 1",
    subtitle: "Current Official Brand Logo",
    badgeLabel: "Current Production Logo",
    badgeType: "current",
    src: "/logo-preview/logo-option-1.png",
    fallbackSrc: mediaConfig.logos.official,
    filePath: "public/logo/official-logo.png",
    description: "The active Sanchari brand emblem currently live across desktop navbar, mobile header, drawer, footer, and favicon.",
    isCurrent: true,
  },
  {
    id: "logo-2",
    title: "Logo Option 2",
    subtitle: "Candidate Logo Alternative A",
    badgeLabel: "Candidate Direction A",
    badgeType: "candidate",
    src: "/logo-preview/logo-option-2.png",
    fallbackSrc: "/logo-preview/logo-2.png",
    filePath: "public/logo-preview/logo-option-2.png",
    description: "New logo design direction for client visual evaluation against live website backgrounds and components.",
    isCurrent: false,
  },
  {
    id: "logo-3",
    title: "Logo Option 3",
    subtitle: "Candidate Logo Alternative B",
    badgeLabel: "Candidate Direction B",
    badgeType: "candidate",
    src: "/logo-preview/logo-option-3.png",
    fallbackSrc: "/logo-preview/logo-3.png",
    filePath: "public/logo-preview/logo-option-3.png",
    description: "Second new logo design direction for client visual evaluation against live website backgrounds and components.",
    isCurrent: false,
  },
];

export default function LogoPreviewPage() {
  const [selectedLogoId, setSelectedLogoId] = useState<"logo-1" | "logo-2" | "logo-3">("logo-1");
  const [activeTab, setActiveTab] = useState<"matrix" | "context" | "specs">("matrix");
  const [sizeScale, setSizeScale] = useState<number>(54);
  const [missingImages, setMissingImages] = useState<Record<string, boolean>>({});

  const handleImageError = (id: string) => {
    setMissingImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleImageLoad = (id: string) => {
    setMissingImages((prev) => ({ ...prev, [id]: false }));
  };

  const selectedOption = LOGO_OPTIONS.find((o) => o.id === selectedLogoId) || LOGO_OPTIONS[0];

  return (
    <div className="min-h-screen bg-[#FDFCF7] text-[#0F3D2E] font-sans antialiased selection:bg-[#D4AF37] selection:text-[#0F3D2E]">
      {/* Top Advisory Banner */}
      <div className="bg-[#0F3D2E] text-white border-b border-[#D4AF37]/30 py-2.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#D4AF37] text-[#0F3D2E] uppercase tracking-wider">
              Client Review Suite
            </span>
            <span className="text-white/85">
              Visual Logo Comparison &amp; Multi-Context Evaluation Tool
            </span>
          </div>
          <div className="flex items-center gap-4 text-white/70">
            <span className="flex items-center gap-1.5 text-[11px]">
              <ShieldCheck size={14} className="text-[#D4AF37]" />
              Production Logo Unaltered (Option 1 remains live)
            </span>
            <Link
              href="/"
              className="text-[#D4AF37] hover:underline font-medium inline-flex items-center gap-1"
            >
              <span>Back to Homepage</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Hero Header */}
      <header className="bg-gradient-to-b from-[#F6F5F0] to-[#FDFCF7] border-b border-gray-200/70 pt-10 pb-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="max-w-3xl">
              <span className="text-[#D4AF37] font-bold text-xs uppercase tracking-[0.25em] block mb-2 font-serif">
                SANCHARI BRAND IDENTITY
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-black text-[#0F3D2E] tracking-tight mb-3">
                Logo Comparison &amp; Decision Suite
              </h1>
              <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                Compare the existing SANCHARI emblem alongside 2 candidate logo alternatives across real website viewports, brand colors, navbar containers, and footer placements before finalizing.
              </p>
            </div>

            {/* Quick Action Navigation */}
            <div className="flex items-center gap-2 shrink-0 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-xs">
              <button
                onClick={() => setActiveTab("matrix")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "matrix"
                    ? "bg-[#0F3D2E] text-white shadow-xs"
                    : "text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-100"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Layers size={14} />
                  Side-by-Side Matrix
                </span>
              </button>
              <button
                onClick={() => setActiveTab("context")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "context"
                    ? "bg-[#0F3D2E] text-white shadow-xs"
                    : "text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-100"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Monitor size={14} />
                  Live Website Context
                </span>
              </button>
              <button
                onClick={() => setActiveTab("specs")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  activeTab === "specs"
                    ? "bg-[#0F3D2E] text-white shadow-xs"
                    : "text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-100"
                }`}
              >
                <span className="flex items-center gap-1.5">
                  <Info size={14} />
                  File Locations &amp; Specs
                </span>
              </button>
            </div>
          </div>

          {/* Option Selector Pill Bar */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-8">
            {LOGO_OPTIONS.map((opt) => {
              const isSelected = selectedLogoId === opt.id;
              const isMissing = missingImages[opt.id];

              return (
                <button
                  key={opt.id}
                  onClick={() => setSelectedLogoId(opt.id)}
                  className={`text-left p-4 rounded-2xl border transition-all duration-300 relative flex flex-col justify-between ${
                    isSelected
                      ? "bg-white border-[#D4AF37] shadow-md ring-2 ring-[#D4AF37]/30"
                      : "bg-white/70 hover:bg-white border-gray-200 hover:border-gray-300 shadow-xs"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${isSelected ? "bg-[#D4AF37]" : "bg-gray-300"}`} />
                      <span className="font-serif font-bold text-base text-[#0F3D2E]">
                        {opt.title}
                      </span>
                    </div>

                    {opt.isCurrent ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F3D2E] text-[#D4AF37]">
                        Active Live
                      </span>
                    ) : isMissing ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                        Awaiting File
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                        Ready
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-gray-500 mb-3">{opt.subtitle}</p>

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-[11px] text-gray-400">
                    <code className="font-mono text-[10px] text-gray-600 truncate max-w-[200px]">
                      {opt.filePath}
                    </code>
                    {isSelected && (
                      <span className="text-[#D4AF37] font-semibold text-[11px] shrink-0">Selected</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        {/* ========================================================= */}
        {/* TAB 1: SIDE-BY-SIDE MULTI-BACKGROUND MATRIX               */}
        {/* ========================================================= */}
        {activeTab === "matrix" && (
          <section className="space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
                  Multi-Background Visual Matrix
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Evaluate contrast, edge transparency, legibility, and brand presence across every color space used on Sanchari.
                </p>
              </div>

              {/* Size Preset Selector */}
              <div className="flex items-center gap-2 text-xs bg-white p-1 rounded-xl border border-gray-200">
                <span className="text-gray-400 font-medium px-2">Size:</span>
                {[
                  { label: "32px (Mobile)", val: 32 },
                  { label: "44px (Footer)", val: 44 },
                  { label: "54px (Desktop)", val: 54 },
                  { label: "96px (Medium)", val: 96 },
                ].map((s) => (
                  <button
                    key={s.val}
                    onClick={() => setSizeScale(s.val)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                      sizeScale === s.val
                        ? "bg-[#0F3D2E] text-[#D4AF37] font-bold"
                        : "text-gray-600 hover:text-black hover:bg-gray-100"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3-Column Comparison Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {LOGO_OPTIONS.map((opt) => {
                const isMissing = missingImages[opt.id];

                return (
                  <div
                    key={opt.id}
                    className="bg-white rounded-3xl border border-gray-200/80 shadow-sm overflow-hidden flex flex-col"
                  >
                    {/* Card Header */}
                    <div className="p-5 border-b border-gray-100 bg-[#FDFCF7]">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-serif font-black text-lg text-[#0F3D2E]">
                          {opt.title}
                        </span>
                        {opt.isCurrent ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#0F3D2E] text-[#D4AF37]">
                            Current Active
                          </span>
                        ) : isMissing ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            Awaiting File
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            Candidate
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{opt.subtitle}</p>
                    </div>

                    {/* Background Showcase Layers */}
                    <div className="p-5 space-y-4 flex-1">
                      {/* Layer 1: Sanchari Signature Ivory Badge (Real Navbar Container) */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-1.5">
                          <span>1. Signature Ivory Badge Container</span>
                          <span className="text-gray-400 font-mono text-[10px]">#F6F5F0 + Gold Border</span>
                        </div>
                        <div className="bg-[#0F3D2E] p-4 rounded-2xl flex items-center justify-center">
                          <div className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-2xl p-2.5 shadow-sm flex items-center justify-center">
                            <div
                              style={{ width: sizeScale, height: sizeScale }}
                              className="relative flex items-center justify-center"
                            >
                              {!isMissing ? (
                                <Image
                                  src={opt.src}
                                  alt={opt.title}
                                  fill
                                  sizes={`${sizeScale}px`}
                                  className={`object-contain ${opt.id === "logo-3" ? "scale-[1.18]" : ""}`}
                                  style={opt.id === "logo-3" ? { transform: "scale(1.18)" } : undefined}
                                  onError={() => handleImageError(opt.id)}
                                  onLoad={() => handleImageLoad(opt.id)}
                                />
                              ) : (
                                <div className="text-center text-[10px] text-gray-400 leading-tight">
                                  Place file
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Layer 2: Forest Green Background (Navbar / Mobile Drawer) */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-1.5">
                          <span>2. Brand Forest Green Background</span>
                          <span className="text-gray-400 font-mono text-[10px]">#0F3D2E</span>
                        </div>
                        <div className="bg-[#0F3D2E] p-4 rounded-2xl flex items-center justify-center">
                          <div
                            style={{ width: sizeScale, height: sizeScale }}
                            className="relative flex items-center justify-center"
                          >
                            {!isMissing ? (
                              <Image
                                src={opt.src}
                                alt={opt.title}
                                fill
                                sizes={`${sizeScale}px`}
                                className="object-contain"
                                onError={() => handleImageError(opt.id)}
                                onLoad={() => handleImageLoad(opt.id)}
                              />
                            ) : (
                              <div className="text-center text-[10px] text-white/50 leading-tight">
                                Awaiting file
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Layer 3: Deep Midnight Green Background (Cinematic Opening Hero) */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-1.5">
                          <span>3. Midnight Green Hero Background</span>
                          <span className="text-gray-400 font-mono text-[10px]">#09261D</span>
                        </div>
                        <div className="bg-[#09261D] p-4 rounded-2xl flex items-center justify-center">
                          <div
                            style={{ width: sizeScale, height: sizeScale }}
                            className="relative flex items-center justify-center"
                          >
                            {!isMissing ? (
                              <Image
                                src={opt.src}
                                alt={opt.title}
                                fill
                                sizes={`${sizeScale}px`}
                                className="object-contain"
                                onError={() => handleImageError(opt.id)}
                                onLoad={() => handleImageLoad(opt.id)}
                              />
                            ) : (
                              <div className="text-center text-[10px] text-white/50 leading-tight">
                                Awaiting file
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Layer 4: Pure White Canvas (Light Theme / Forms) */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-1.5">
                          <span>4. Pure White Canvas</span>
                          <span className="text-gray-400 font-mono text-[10px]">#FFFFFF</span>
                        </div>
                        <div className="bg-white border border-gray-200 p-4 rounded-2xl flex items-center justify-center">
                          <div
                            style={{ width: sizeScale, height: sizeScale }}
                            className="relative flex items-center justify-center"
                          >
                            {!isMissing ? (
                              <Image
                                src={opt.src}
                                alt={opt.title}
                                fill
                                sizes={`${sizeScale}px`}
                                className="object-contain"
                                onError={() => handleImageError(opt.id)}
                                onLoad={() => handleImageLoad(opt.id)}
                              />
                            ) : (
                              <div className="text-center text-[10px] text-gray-400 leading-tight">
                                Awaiting file
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Layer 5: Checkerboard Transparency Grid */}
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-gray-500 mb-1.5">
                          <span>5. Alpha Channel / Transparency Check</span>
                          <span className="text-gray-400 text-[10px]">Edge halo &amp; cut-out test</span>
                        </div>
                        <div
                          className="p-4 rounded-2xl flex items-center justify-center border border-gray-200"
                          style={{
                            backgroundImage:
                              "linear-gradient(45deg, #e5e5e5 25%, transparent 25%), linear-gradient(-45deg, #e5e5e5 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #e5e5e5 75%), linear-gradient(-45deg, transparent 75%, #e5e5e5 75%)",
                            backgroundSize: "16px 16px",
                            backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
                          }}
                        >
                          <div
                            style={{ width: sizeScale, height: sizeScale }}
                            className="relative flex items-center justify-center"
                          >
                            {!isMissing ? (
                              <Image
                                src={opt.src}
                                alt={opt.title}
                                fill
                                sizes={`${sizeScale}px`}
                                className="object-contain"
                                onError={() => handleImageError(opt.id)}
                                onLoad={() => handleImageLoad(opt.id)}
                              />
                            ) : (
                              <div className="text-center text-[10px] text-gray-500 bg-white/80 p-1 rounded">
                                Awaiting file
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-xs">
                      <button
                        onClick={() => {
                          setSelectedLogoId(opt.id);
                          setActiveTab("context");
                        }}
                        className="text-[#0F3D2E] hover:text-[#D4AF37] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <span>Preview in Website Context</span>
                        <ChevronRight size={14} />
                      </button>

                      <Link
                        href={`/?preview_logo=${opt.id.replace("logo-", "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-500 hover:text-[#0F3D2E] inline-flex items-center gap-1 text-[11px]"
                      >
                        <span>Test on Homepage</span>
                        <ExternalLink size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* TAB 2: LIVE WEBSITE CONTEXT SIMULATION                    */}
        {/* ========================================================= */}
        {activeTab === "context" && (
          <section className="space-y-12">
            {/* Header with Option Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-200">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
                  Live Website Context Simulation
                </h2>
                <p className="text-xs sm:text-sm text-gray-500">
                  Preview how <span className="font-bold text-[#0F3D2E]">{selectedOption.title}</span> integrates natively into the desktop header, mobile viewport, and full site footer.
                </p>
              </div>

              {/* Active Option Switcher */}
              <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-gray-200">
                {LOGO_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setSelectedLogoId(opt.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      selectedLogoId === opt.id
                        ? "bg-[#0F3D2E] text-[#D4AF37]"
                        : "text-gray-600 hover:text-black hover:bg-gray-100"
                    }`}
                  >
                    {opt.title.replace("Logo ", "")}
                  </button>
                ))}
              </div>
            </div>

            {/* Context 1: Desktop Navbar Preview */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-serif font-bold uppercase tracking-wider text-[#0F3D2E]">
                  <Monitor size={16} className="text-[#D4AF37]" />
                  A. Live Desktop Navbar Integration (1440px / 1920px Canvas)
                </span>
                <Link
                  href={`/?preview_logo=${selectedOption.id.replace("logo-", "")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#D4AF37] hover:underline inline-flex items-center gap-1"
                >
                  <span>Open Full Homepage with this logo</span>
                  <ExternalLink size={12} />
                </Link>
              </div>

              {/* Mock Browser Frame */}
              <div className="rounded-3xl border border-gray-300/80 shadow-lg overflow-hidden bg-white">
                {/* Browser Top Bar */}
                <div className="bg-gray-100 border-b border-gray-200 px-4 py-2.5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-red-400" />
                    <span className="w-3 h-3 rounded-full bg-yellow-400" />
                    <span className="w-3 h-3 rounded-full bg-green-400" />
                  </div>
                  <div className="bg-white px-6 py-1 rounded-full text-[11px] font-mono text-gray-500 border border-gray-200">
                    https://sanchari.com/ ({selectedOption.title})
                  </div>
                  <div className="w-12" />
                </div>

                {/* Navbar Mounted */}
                <div className="relative bg-[#09261D]">
                  <Navbar
                    logoSrc={selectedOption.src}
                    logoHref={`/?preview_logo=${selectedOption.id.replace("logo-", "")}`}
                  />
                  {/* Subtle simulated hero slice below navbar */}
                  <div className="pt-24 pb-16 px-8 text-center text-white bg-gradient-to-b from-[#0F3D2E] to-[#09261D]">
                    <span className="text-[11px] text-[#D4AF37] uppercase tracking-[0.25em] font-serif">
                      Previewing Active Component Layout
                    </span>
                    <h3 className="text-2xl font-serif font-bold mt-1 text-[#F6F5F0]">
                      {siteConfig.brand.name} • {selectedOption.title}
                    </h3>
                  </div>
                </div>
              </div>
            </div>

            {/* Context 2 & 3: Mobile Viewport & Footer */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Mobile Viewport Simulation (393px width) */}
              <div className="lg:col-span-1 space-y-3">
                <span className="flex items-center gap-2 text-xs font-serif font-bold uppercase tracking-wider text-[#0F3D2E]">
                  <Smartphone size={16} className="text-[#D4AF37]" />
                  B. Mobile Device Header Simulation (393px)
                </span>

                {/* Simulated Phone Bezel */}
                <div className="max-w-[393px] mx-auto rounded-[38px] border-4 border-gray-800 p-2 bg-gray-900 shadow-xl">
                  {/* Speaker notch */}
                  <div className="w-24 h-4 bg-gray-800 rounded-full mx-auto mb-2" />

                  {/* Phone Screen Container */}
                  <div className="rounded-[28px] overflow-hidden bg-[#0F3D2E] min-h-[500px] flex flex-col justify-between text-white">
                    {/* Sticky Mobile Header */}
                    <div className="bg-[#0F3D2E] border-b border-white/10 px-4 py-3 flex items-center justify-between">
                      {/* Logo Badge */}
                      <Link
                        href={`/?preview_logo=${selectedOption.id.replace("logo-", "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 group cursor-pointer"
                        title={`Preview ${selectedOption.title} on homepage`}
                      >
                        <div className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-xl p-1.5 shadow-sm group-hover:shadow-md transition-shadow">
                          <div className="relative w-8 h-8">
                            <Image
                              src={selectedOption.src}
                              alt={selectedOption.title}
                              fill
                              sizes="32px"
                              className={`object-contain ${selectedOption.id === "logo-3" ? "scale-[1.18]" : ""}`}
                              style={selectedOption.id === "logo-3" ? { transform: "scale(1.18)" } : undefined}
                              onError={() => handleImageError(selectedOption.id)}
                            />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-lg font-serif font-black text-white leading-none group-hover:text-sanchari-gold transition-colors">
                            {siteConfig.brand.name}
                          </span>
                          <span className="text-[7.5px] font-semibold text-[#D4AF37] uppercase tracking-wider">
                            {siteConfig.brand.tagline}
                          </span>
                        </div>
                      </Link>

                      {/* Hamburger & Icons */}
                      <div className="flex items-center gap-2 text-[#D4AF37]">
                        <span className="text-xs font-bold px-2 py-1 bg-white/10 rounded-lg">
                          Menu
                        </span>
                      </div>
                    </div>

                    {/* Mobile Body Simulation */}
                    <div className="p-6 text-center space-y-3 my-auto">
                      <span className="text-[10px] uppercase tracking-widest text-[#D4AF37]">
                        Mobile Scale Evaluation
                      </span>
                      <h4 className="text-xl font-serif font-bold text-[#F6F5F0]">
                        Clear at 32px Compact Mobile Size
                      </h4>
                      <p className="text-xs text-white/70 leading-relaxed">
                        Evaluates whether fine details, icon shapes, and typography remain sharp and recognizable on mobile devices.
                      </p>
                    </div>

                    {/* Mobile Bottom Clearance */}
                    <div className="w-28 h-1 bg-white/30 rounded-full mx-auto mb-2" />
                  </div>
                </div>
              </div>

              {/* Live Footer Component Preview */}
              <div className="lg:col-span-2 space-y-3">
                <span className="flex items-center gap-2 text-xs font-serif font-bold uppercase tracking-wider text-[#0F3D2E]">
                  <Layers size={16} className="text-[#D4AF37]" />
                  C. Live Footer Component Integration
                </span>

                <div className="rounded-3xl border border-gray-200 overflow-hidden shadow-md bg-white">
                  <Footer
                    logoSrc={selectedOption.src}
                    logoHref={`/?preview_logo=${selectedOption.id.replace("logo-", "")}`}
                  />
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ========================================================= */}
        {/* TAB 3: FILE LOCATIONS, SPECS & CLIENT INSTRUCTIONS        */}
        {/* ========================================================= */}
        {activeTab === "specs" && (
          <section className="space-y-8">
            <div className="pb-4 border-b border-gray-200">
              <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
                File Structure &amp; Client Instructions
              </h2>
              <p className="text-xs sm:text-sm text-gray-500">
                Exact paths and specifications for placing candidate logo files for comparison.
              </p>
            </div>

            {/* Step-by-Step Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Candidate Logo 2 */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0F3D2E] text-[#D4AF37]">
                    Logo Option 2
                  </span>
                  <span className="text-xs text-gray-400 font-mono">Candidate Direction A</span>
                </div>

                <h3 className="text-lg font-serif font-black text-[#0F3D2E]">
                  Where to place Logo 2:
                </h3>

                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 font-mono text-xs text-[#0F3D2E] break-all select-all">
                  public/logo-preview/logo-option-2.png
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  (Alternative accepted filename: <code className="font-mono text-[11px] bg-gray-100 px-1 py-0.5 rounded">public/logo-preview/logo-2.png</code>)
                </p>

                <div className="pt-3 border-t border-gray-100 text-xs space-y-1.5 text-gray-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Format: Transparent PNG or SVG</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Recommended Resolution: 1024×1024 pixels (square)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Background: 100% Transparent Alpha</span>
                  </div>
                </div>
              </div>

              {/* Card 2: Candidate Logo 3 */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#0F3D2E] text-[#D4AF37]">
                    Logo Option 3
                  </span>
                  <span className="text-xs text-gray-400 font-mono">Candidate Direction B</span>
                </div>

                <h3 className="text-lg font-serif font-black text-[#0F3D2E]">
                  Where to place Logo 3:
                </h3>

                <div className="bg-gray-50 p-3.5 rounded-2xl border border-gray-200 font-mono text-xs text-[#0F3D2E] break-all select-all">
                  public/logo-preview/logo-option-3.png
                </div>

                <p className="text-xs text-gray-600 leading-relaxed">
                  (Alternative accepted filename: <code className="font-mono text-[11px] bg-gray-100 px-1 py-0.5 rounded">public/logo-preview/logo-3.png</code>)
                </p>

                <div className="pt-3 border-t border-gray-100 text-xs space-y-1.5 text-gray-500">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Format: Transparent PNG or SVG</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Recommended Resolution: 1024×1024 pixels (square)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={14} className="text-emerald-600" />
                    <span>Background: 100% Transparent Alpha</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Reassurance Notice */}
            <div className="p-5 rounded-3xl bg-amber-50/70 border border-amber-200/80 flex items-start gap-3.5 text-xs text-amber-900 leading-relaxed">
              <AlertCircle size={18} className="shrink-0 text-amber-700 mt-0.5" />
              <div>
                <span className="font-bold block mb-0.5 text-amber-950">Safety &amp; Isolation Guarantee</span>
                Placing files in <code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">public/logo-preview/</code> will <strong>NOT</strong> modify or replace your active production branding. Option 1 (<code className="font-mono bg-amber-100/80 px-1 py-0.5 rounded">public/logo/official-logo.png</code>) remains strictly active for all public website visitors until an explicit decision is made.
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer Note */}
      <footer className="border-t border-gray-200 py-6 px-4 text-center text-xs text-gray-400 bg-white">
        SANCHARI Brand Identity Comparison Suite • Built for high-fidelity client evaluation across real website components
      </footer>
    </div>
  );
}
