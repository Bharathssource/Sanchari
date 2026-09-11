"use client";

import { useState, useEffect } from "react";
import {
  Layers,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  Loader2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useAdminToast } from "./AdminToast";

interface HomepageSection {
  id: string;
  title: string;
  type: string;
  isVisible: boolean;
  order: number;
  description?: string;
}

export default function HomepageManagementClient() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const fetchSections = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/homepage");
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections.sort((a: any, b: any) => a.order - b.order));
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load homepage sections.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    // update order indices
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  const moveDown = (index: number) => {
    if (index === sections.length - 1) return;
    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    // update order indices
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  const toggleVisibility = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isVisible: !s.isVisible } : s))
    );
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/v1/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections }),
      });

      if (res.ok) {
        showToast("Homepage layout updated live on website! 🚀", "success");
      } else {
        showToast("Failed to update homepage.", "error");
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
              Visual Builder
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Homepage Sections & Layout
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Turn sections on/off or reorder them. Changes show up immediately on your live website.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink size={13} />
          </Link>

          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                <span>Save Layout</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sections List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading homepage sections...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sections.map((section, idx) => (
            <div
              key={section.id}
              className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                section.isVisible
                  ? "border-gray-200 hover:border-[#0F3D2E]/30"
                  : "border-dashed border-gray-300 bg-gray-50/60 opacity-70"
              }`}
            >
              {/* Order Number & Title */}
              <div className="flex items-center gap-3.5">
                <span className="w-8 h-8 rounded-xl bg-[#0F3D2E]/5 font-black text-xs text-[#0F3D2E] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E]">
                      {section.title}
                    </h3>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        section.isVisible
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {section.isVisible ? "Showing" : "Hidden"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {section.description || `Controls the ${section.type} block on the homepage.`}
                  </p>
                </div>
              </div>

              {/* Controls: Move Up, Move Down, Toggle On/Off */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  title="Move Up"
                >
                  <ArrowUp size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => moveDown(idx)}
                  disabled={idx === sections.length - 1}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  title="Move Down"
                >
                  <ArrowDown size={16} />
                </button>

                <button
                  type="button"
                  onClick={() => toggleVisibility(section.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                    section.isVisible
                      ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {section.isVisible ? (
                    <>
                      <Eye size={14} />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff size={14} />
                      <span>Hidden</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
