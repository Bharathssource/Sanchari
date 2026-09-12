"use client";

import { useState, useEffect } from "react";
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  Loader2,
  ExternalLink,
  Plus,
  Pencil,
  Trash2,
  RotateCcw,
  X,
} from "lucide-react";
import Link from "next/link";
import { useAdminToast } from "./AdminToast";

interface HomepageSection {
  id: string;
  title: string;
  type: string;
  isVisible: boolean;
  order: number;
  badge?: string;
  description?: string;
}

const DEFAULT_SECTIONS: HomepageSection[] = [
  {
    id: "hero",
    title: "Cinematic Hero & Banner Slider",
    type: "hero_slider",
    isVisible: true,
    order: 1,
    badge: "Hero Banner",
    description: "Cinematic intro video and dual-banner automatic slider (Banner 1 & Banner 3).",
  },
  {
    id: "categories",
    title: "Explore by Travel Style",
    type: "category_cards",
    isVisible: true,
    order: 2,
    badge: "Travel Styles",
    description: "Visual navigation cards for One Day, Two Day, Three Day, Sunrise, and Upcoming.",
  },
  {
    id: "upcoming",
    title: "Upcoming Departures",
    type: "upcoming_departures",
    isVisible: true,
    order: 3,
    badge: "Live Batches",
    description: "Curated upcoming departure batches with live seat availability.",
  },
  {
    id: "spiritual_one_day",
    title: "Spiritual One Day Trips",
    type: "spiritual_trips",
    isVisible: true,
    order: 4,
    badge: "Sacred Heritage",
    description: "Standalone showcase of 3 sacred temple and spiritual journeys from Bangalore.",
  },
  {
    id: "one_day",
    title: "One Day Trips",
    type: "one_day_trips",
    isVisible: true,
    order: 5,
    badge: "Day Escapes",
    description: "Standard day-long retreats and nature getaways.",
  },
  {
    id: "two_day",
    title: "Two Day Trips",
    type: "two_day_trips",
    isVisible: true,
    order: 6,
    badge: "Weekend Immersions",
    description: "Weekend trekking and beach camping packages (2 Days / 1 Night).",
  },
  {
    id: "three_day",
    title: "Three Day Trips",
    type: "three_day_trips",
    isVisible: true,
    order: 7,
    badge: "Extended Expeditions",
    description: "Comprehensive 3 Days / 2 Nights expeditions.",
  },
  {
    id: "promo_banner",
    title: "Customized Trips & Booking CTA",
    type: "promotional_banner",
    isVisible: true,
    order: 8,
    badge: "Custom Tours",
    description: "Private group and corporate customized tour enquiry section.",
  },
];

export default function HomepageManagementClient() {
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Edit Section Modal state
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);

  // Add Section Modal state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newSection, setNewSection] = useState({
    title: "",
    badge: "",
    description: "",
    type: "custom_content",
  });

  const { showToast } = useAdminToast();

  const fetchSections = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/homepage");
      const data = await res.json();
      if (data.sections) {
        setSections(data.sections.sort((a: HomepageSection, b: HomepageSection) => a.order - b.order));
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
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  const moveDown = (index: number) => {
    if (index === sections.length - 1) return;
    const updated = [...sections];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    updated.forEach((s, idx) => (s.order = idx + 1));
    setSections(updated);
  };

  const toggleVisibility = (id: string) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isVisible: !s.isVisible } : s))
    );
  };

  const handleSave = async (sectionsToSave?: HomepageSection[]) => {
    setIsSaving(true);
    const payload = sectionsToSave || sections;
    try {
      const res = await fetch("/api/v1/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: payload }),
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

  const handleResetDefault = async () => {
    if (confirm("Reset homepage sections to default SANCHARI layout?")) {
      setSections(DEFAULT_SECTIONS);
      await handleSave(DEFAULT_SECTIONS);
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;
    const updated = sections.map((s) =>
      s.id === editingSection.id ? editingSection : s
    );
    setSections(updated);
    setEditingSection(null);
    showToast("Section updated. Click 'Save Layout' to apply changes.", "info");
  };

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSection.title.trim()) {
      showToast("Please provide a section title.", "error");
      return;
    }

    const created: HomepageSection = {
      id: `section_${Date.now()}`,
      title: newSection.title.trim(),
      badge: newSection.badge.trim() || undefined,
      description: newSection.description.trim() || undefined,
      type: newSection.type,
      isVisible: true,
      order: sections.length + 1,
    };

    const updated = [...sections, created];
    setSections(updated);
    setIsAddModalOpen(false);
    setNewSection({ title: "", badge: "", description: "", type: "custom_content" });
    showToast("Section added. Click 'Save Layout' to publish.", "info");
  };

  const handleDeleteSection = (id: string) => {
    const updated = sections
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    setSections(updated);
    showToast("Section removed.", "info");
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
            Turn sections on/off, reorder, or edit titles. Changes show up immediately on your live website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer"
          >
            <Plus size={14} className="text-[#D4AF37]" strokeWidth={3} />
            <span>Add Section</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            title="Reset to default SANCHARI layout"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors"
          >
            <span>View Live</span>
            <ExternalLink size={13} />
          </Link>

          <button
            type="button"
            onClick={() => handleSave()}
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
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#0F3D2E]/5 font-black text-xs text-[#0F3D2E] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                      {section.title}
                    </h3>
                    {section.badge && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[#0F3D2E]">
                        {section.badge}
                      </span>
                    )}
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
                  <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                    {section.description || `Controls the ${section.type} block on the homepage.`}
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setEditingSection(section)}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors"
                  title="Edit Section Details"
                >
                  <Pencil size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => moveUp(idx)}
                  disabled={idx === 0}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  title="Move Up"
                >
                  <ArrowUp size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => moveDown(idx)}
                  disabled={idx === sections.length - 1}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none"
                  title="Move Down"
                >
                  <ArrowDown size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => toggleVisibility(section.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                    section.isVisible
                      ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {section.isVisible ? (
                    <>
                      <Eye size={13} />
                      <span>Visible</span>
                    </>
                  ) : (
                    <>
                      <EyeOff size={13} />
                      <span>Hidden</span>
                    </>
                  )}
                </button>

                {section.id.startsWith("section_") && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(section.id)}
                    className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors"
                    title="Delete Section"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Section Modal */}
      {editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Edit Section
              </h2>
              <button
                onClick={() => setEditingSection(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Section Title
                </label>
                <input
                  type="text"
                  value={editingSection.title}
                  onChange={(e) =>
                    setEditingSection({ ...editingSection, title: e.target.value })
                  }
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Badge / Tagline (Optional)
                </label>
                <input
                  type="text"
                  value={editingSection.badge || ""}
                  onChange={(e) =>
                    setEditingSection({ ...editingSection, badge: e.target.value })
                  }
                  placeholder="e.g. Featured, Special Offer"
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editingSection.description || ""}
                  onChange={(e) =>
                    setEditingSection({ ...editingSection, description: e.target.value })
                  }
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold"
                >
                  Update Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Section Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Add Homepage Section
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSection} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Section Title *
                </label>
                <input
                  type="text"
                  value={newSection.title}
                  onChange={(e) =>
                    setNewSection({ ...newSection, title: e.target.value })
                  }
                  placeholder="e.g. Festival Special Treks"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Badge / Tag (Optional)
                </label>
                <input
                  type="text"
                  value={newSection.badge}
                  onChange={(e) =>
                    setNewSection({ ...newSection, badge: e.target.value })
                  }
                  placeholder="e.g. New Season"
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Short Description
                </label>
                <textarea
                  rows={3}
                  value={newSection.description}
                  onChange={(e) =>
                    setNewSection({ ...newSection, description: e.target.value })
                  }
                  placeholder="Brief description for this section..."
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold"
                >
                  Add Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
