"use client";

import { useState, useEffect } from "react";
import {
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Check,
  Loader2,
  Plus,
  Pencil,
  Trash2,
  Copy,
  LayoutGrid,
  Sliders,
  Image as ImageIcon,
  Video,
  FileText,
  MessageCircle,
  X,
  Search,
  ExternalLink,
  Laptop,
  Smartphone,
} from "lucide-react";
import { CmsSection } from "@/lib/admin-cms";
import { useAdminToast } from "./AdminToast";

function generateSectionId(prefix = "section"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
}

interface CategoryOption {
  id: string;
  title: string;
  slug: string;
}

interface TripOption {
  id: string;
  slug: string;
  title: string;
  heroImage?: string;
  price: number;
  categoryId?: string;
}

interface SectionBuilderProps {
  pageTitle: string;
  pageSlug?: string;
  initialSections: CmsSection[];
  onSave: (sections: CmsSection[]) => Promise<void>;
  isSaving: boolean;
  onResetDefault?: () => void;
  publicUrl?: string;
}

export default function SectionBuilder({
  pageTitle,
  pageSlug = "",
  initialSections,
  onSave,
  isSaving,
  onResetDefault,
  publicUrl = "/",
}: SectionBuilderProps) {
  const [sections, setSections] = useState<CmsSection[]>(initialSections);
  const [editingSection, setEditingSection] = useState<CmsSection | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [trips, setTrips] = useState<TripOption[]>([]);
  const [tripSearch, setTripSearch] = useState("");

  const { showToast } = useAdminToast();

  // Sync initial sections if updated by parent
  useEffect(() => {
    setSections(initialSections);
  }, [initialSections]);

  // Load available categories and trips for selection
  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [catRes, tripRes] = await Promise.all([
          fetch("/api/v1/admin/categories"),
          fetch("/api/v1/admin/trips"),
        ]);
        const catData = await catRes.json();
        const tripData = await tripRes.json();

        if (catData?.categories) setCategories(catData.categories);
        if (tripData?.trips) setTrips(tripData.trips);
      } catch (err) {
        console.warn("Could not load categories or trips for builder:", err);
      }
    };
    loadMetadata();
  }, []);

  // Section Ordering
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

  const duplicateSection = (section: CmsSection) => {
    const clone: CmsSection = {
      ...section,
      id: generateSectionId("section"),
      title: `${section.title} (Copy)`,
      order: sections.length + 1,
    };
    setSections([...sections, clone]);
    showToast(`Duplicated "${section.title}"`, "info");
  };

  const deleteSection = (id: string) => {
    const updated = sections
      .filter((s) => s.id !== id)
      .map((s, idx) => ({ ...s, order: idx + 1 }));
    setSections(updated);
    showToast("Section removed.", "info");
  };

  // Add Section State
  const [newSectionType, setNewSectionType] = useState<string>("package_collection");
  const [newSectionTitle, setNewSectionTitle] = useState("");
  const [newSectionBadge, setNewSectionBadge] = useState("");
  const [newSectionDesc, setNewSectionDesc] = useState("");

  const handleAddSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSectionTitle.trim()) {
      showToast("Please provide a section title.", "error");
      return;
    }

    const created: CmsSection = {
      id: generateSectionId("section"),
      title: newSectionTitle.trim(),
      badge: newSectionBadge.trim() || undefined,
      description: newSectionDesc.trim() || undefined,
      type: newSectionType,
      isVisible: true,
      order: sections.length + 1,
      selectionMode: newSectionType.startsWith("package") ? "category" : undefined,
      layout: "grid",
    };

    setSections([...sections, created]);
    setIsAddModalOpen(false);
    setNewSectionTitle("");
    setNewSectionBadge("");
    setNewSectionDesc("");
    setNewSectionType("package_collection");
    showToast("New section added! Click 'Publish Changes' to apply live.", "success");
  };

  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;

    setSections((prev) =>
      prev.map((s) => (s.id === editingSection.id ? editingSection : s))
    );
    setEditingSection(null);
    showToast("Section updated. Click 'Publish Changes' to save.", "info");
  };

  // Helper for manual package checkbox toggle
  const togglePackageSelection = (tripId: string) => {
    if (!editingSection) return;
    const current = editingSection.packageIds || [];
    const exists = current.includes(tripId);
    const updated = exists ? current.filter((id) => id !== tripId) : [...current, tripId];
    setEditingSection({ ...editingSection, packageIds: updated });
  };

  const movePackageUp = (pkgIndex: number) => {
    if (!editingSection || !editingSection.packageIds || pkgIndex === 0) return;
    const updated = [...editingSection.packageIds];
    const temp = updated[pkgIndex];
    updated[pkgIndex] = updated[pkgIndex - 1];
    updated[pkgIndex - 1] = temp;
    setEditingSection({ ...editingSection, packageIds: updated });
  };

  const movePackageDown = (pkgIndex: number) => {
    if (
      !editingSection ||
      !editingSection.packageIds ||
      pkgIndex === editingSection.packageIds.length - 1
    )
      return;
    const updated = [...editingSection.packageIds];
    const temp = updated[pkgIndex];
    updated[pkgIndex] = updated[pkgIndex + 1];
    updated[pkgIndex + 1] = temp;
    setEditingSection({ ...editingSection, packageIds: updated });
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              No-Code Page Builder
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {sections.length} Sections
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            {pageTitle}
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            {pageSlug ? (
              <span>Path: <code className="font-mono font-bold text-[#0F3D2E]">{pageSlug === "home" ? "/" : `/${pageSlug}`}</code> • </span>
            ) : null}
            Add reusable package sections, custom text, banners, and reorder visually without code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer"
          >
            <Plus size={14} className="text-[#D4AF37]" strokeWidth={3} />
            <span>Add Section</span>
          </button>

          {onResetDefault && (
            <button
              type="button"
              onClick={onResetDefault}
              title="Reset to factory layout"
              className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-50 transition-colors cursor-pointer"
            >
              <span>Reset</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setIsPreviewModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer"
          >
            <Eye size={13} className="text-[#0F3D2E]" />
            <span>Preview</span>
          </button>

          <a
            href={publicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors"
          >
            <span>View Live</span>
            <ExternalLink size={13} />
          </a>

          <button
            type="button"
            onClick={() => onSave(sections)}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {isSaving ? (
              <>
                <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                <span>Publishing...</span>
              </>
            ) : (
              <>
                <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                <span>Publish Changes</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-3">
        {sections.map((section, idx) => (
          <div
            key={section.id}
            className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
              section.isVisible
                ? "border-gray-200 hover:border-[#0F3D2E]/30"
                : "border-dashed border-gray-300 bg-gray-50/70 opacity-75"
            }`}
          >
            {/* Title & Metadata */}
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#0F3D2E]/5 font-black text-xs text-[#0F3D2E] flex items-center justify-center shrink-0">
                {idx + 1}
              </span>

              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                    {section.title}
                  </h3>
                  {section.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[#0F3D2E]">
                      {section.badge}
                    </span>
                  )}
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 uppercase">
                    {section.type.replace(/_/g, " ")}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      section.isVisible
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-600"
                    }`}
                  >
                    {section.isVisible ? "Visible" : "Hidden"}
                  </span>
                </div>

                <p className="text-xs text-gray-500 line-clamp-1">
                  {section.description ||
                    (section.selectionMode === "manual"
                      ? `Manually curated (${section.packageIds?.length || 0} packages)`
                      : section.categoryId
                      ? `Category: ${section.categoryId}`
                      : `Standard block: ${section.type}`)}
                </p>
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setEditingSection(section)}
                className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors cursor-pointer"
                title="Edit Section Details"
              >
                <Pencil size={15} />
              </button>

              <button
                type="button"
                onClick={() => duplicateSection(section)}
                className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors cursor-pointer"
                title="Duplicate Section"
              >
                <Copy size={15} />
              </button>

              <button
                type="button"
                onClick={() => moveUp(idx)}
                disabled={idx === 0}
                className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Move Up"
              >
                <ArrowUp size={15} />
              </button>

              <button
                type="button"
                onClick={() => moveDown(idx)}
                disabled={idx === sections.length - 1}
                className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                title="Move Down"
              >
                <ArrowDown size={15} />
              </button>

              <button
                type="button"
                onClick={() => toggleVisibility(section.id)}
                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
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

              <button
                type="button"
                onClick={() => deleteSection(section.id)}
                className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                title="Delete Section"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add Section Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  New Component
                </span>
                <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                  Add Section Block
                </h2>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddSection} className="space-y-4 mt-5">
              {/* Type Picker */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-2">
                  Select Section Type
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: "package_collection",
                      name: "Package Collection",
                      desc: "Trek grid or carousel",
                      icon: LayoutGrid,
                    },
                    {
                      id: "image_text",
                      name: "Image + Text",
                      desc: "Split feature highlight",
                      icon: ImageIcon,
                    },
                    {
                      id: "image_banner",
                      name: "Full-width Banner",
                      desc: "High-impact visual CTA",
                      icon: Sliders,
                    },
                    {
                      id: "video_banner",
                      name: "Video Banner",
                      desc: "Cinematic video section",
                      icon: Video,
                    },
                    {
                      id: "cta_banner",
                      name: "Conversion CTA",
                      desc: "WhatsApp & Call card",
                      icon: MessageCircle,
                    },
                    {
                      id: "custom_text",
                      name: "Editorial Text",
                      desc: "Longform article / guide",
                      icon: FileText,
                    },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = newSectionType === t.id;
                    return (
                      <button
                        type="button"
                        key={t.id}
                        onClick={() => setNewSectionType(t.id)}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? "border-[#0F3D2E] bg-[#0F3D2E]/5 ring-1 ring-[#0F3D2E]"
                            : "border-gray-200 hover:border-gray-300 bg-white"
                        }`}
                      >
                        <Icon
                          size={18}
                          className={isSelected ? "text-[#0F3D2E]" : "text-gray-400"}
                        />
                        <div className="mt-2 text-xs font-bold text-[#0F3D2E]">
                          {t.name}
                        </div>
                        <div className="text-[10px] text-gray-500 leading-tight">
                          {t.desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Section Title (e.g., Four Day Trips, Monsoon Specials)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Four Day Trips"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              {/* Badge */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Badge Text (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Extended Expeditions"
                  value={newSectionBadge}
                  onChange={(e) => setNewSectionBadge(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Subtitle / Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Brief description to display below the title"
                  value={newSectionDesc}
                  onChange={(e) => setNewSectionDesc(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  Add Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Section Modal */}
      {editingSection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  Section Settings
                </span>
                <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                  Configure &quot;{editingSection.title}&quot;
                </h2>
              </div>
              <button
                onClick={() => setEditingSection(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEditModal} className="space-y-4 mt-5">
              {/* Title & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Section Title
                  </label>
                  <input
                    type="text"
                    required
                    value={editingSection.title}
                    onChange={(e) =>
                      setEditingSection({ ...editingSection, title: e.target.value })
                    }
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Badge Pill
                  </label>
                  <input
                    type="text"
                    value={editingSection.badge || ""}
                    onChange={(e) =>
                      setEditingSection({ ...editingSection, badge: e.target.value })
                    }
                    placeholder="e.g. Bestseller"
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              {/* Subtitle / Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Description / Subtitle
                </label>
                <textarea
                  rows={2}
                  value={editingSection.description || ""}
                  onChange={(e) =>
                    setEditingSection({ ...editingSection, description: e.target.value })
                  }
                  placeholder="Overview of this collection or block"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              {/* Package Collection Configuration */}
              {(editingSection.type === "package_collection" ||
                editingSection.type === "package_grid" ||
                editingSection.type === "package_carousel") && (
                <div className="p-4 rounded-2xl bg-[#F6F5F0]/80 border border-[#0F3D2E]/10 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                      Package Selection & Source
                    </span>
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="selectionMode"
                          checked={editingSection.selectionMode !== "manual"}
                          onChange={() =>
                            setEditingSection({
                              ...editingSection,
                              selectionMode: "category",
                            })
                          }
                          className="accent-[#0F3D2E]"
                        />
                        <span>By Category</span>
                      </label>

                      <label className="text-xs font-semibold text-gray-600 flex items-center gap-1.5 cursor-pointer ml-3">
                        <input
                          type="radio"
                          name="selectionMode"
                          checked={editingSection.selectionMode === "manual"}
                          onChange={() =>
                            setEditingSection({
                              ...editingSection,
                              selectionMode: "manual",
                              packageIds: editingSection.packageIds || [],
                            })
                          }
                          className="accent-[#0F3D2E]"
                        />
                        <span>Manual Package Selection</span>
                      </label>
                    </div>
                  </div>

                  {/* Mode 1: By Category */}
                  {editingSection.selectionMode !== "manual" ? (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Select Category to Display
                      </label>
                      <select
                        value={editingSection.categoryId || ""}
                        onChange={(e) =>
                          setEditingSection({
                            ...editingSection,
                            categoryId: e.target.value,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                      >
                        <option value="">-- Choose Category --</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.slug || c.id}>
                            {c.title} ({c.slug})
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    /* Mode 2: Manual Package Selection */
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#0F3D2E]">
                          Curate Packages ({editingSection.packageIds?.length || 0} Selected)
                        </span>
                        <span className="text-[11px] text-gray-500">
                          Check packages below and use Up/Down to set display order.
                        </span>
                      </div>

                      {/* Selected Ordered List */}
                      {editingSection.packageIds && editingSection.packageIds.length > 0 && (
                        <div className="space-y-1.5 p-3 rounded-xl bg-white border border-gray-200">
                          <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">
                            Selected Packages (Display Sequence):
                          </span>
                          {editingSection.packageIds.map((pkgId, pIdx) => {
                            const found = trips.find((t) => t.id === pkgId || t.slug === pkgId);
                            return (
                              <div
                                key={pkgId}
                                className="flex items-center justify-between py-1 px-2 rounded-lg bg-gray-50 text-xs text-[#0F3D2E]"
                              >
                                <span className="font-semibold">
                                  {pIdx + 1}. {found?.title || pkgId}
                                </span>
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => movePackageUp(pIdx)}
                                    disabled={pIdx === 0}
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                  >
                                    <ArrowUp size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => movePackageDown(pIdx)}
                                    disabled={
                                      pIdx === (editingSection.packageIds?.length || 0) - 1
                                    }
                                    className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                                  >
                                    <ArrowDown size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => togglePackageSelection(pkgId)}
                                    className="p-1 hover:bg-red-100 text-red-500 rounded"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* Search & Checkbox List */}
                      <div className="relative">
                        <Search
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          placeholder="Filter available packages..."
                          value={tripSearch}
                          onChange={(e) => setTripSearch(e.target.value)}
                          className="w-full pl-8 pr-4 py-1.5 rounded-lg border border-gray-200 text-xs bg-white focus:outline-none"
                        />
                      </div>

                      <div className="max-h-44 overflow-y-auto space-y-1 p-2 bg-white rounded-xl border border-gray-200">
                        {trips
                          .filter((t) =>
                            t.title.toLowerCase().includes(tripSearch.toLowerCase())
                          )
                          .map((t) => {
                            const isChecked = editingSection.packageIds?.includes(t.id) || editingSection.packageIds?.includes(t.slug);
                            return (
                              <label
                                key={t.id}
                                className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-50 cursor-pointer text-xs text-[#0F3D2E]"
                              >
                                <input
                                  type="checkbox"
                                  checked={Boolean(isChecked)}
                                  onChange={() => togglePackageSelection(t.id)}
                                  className="accent-[#0F3D2E]"
                                />
                                <span className="font-medium truncate">{t.title}</span>
                                <span className="text-[10px] text-gray-400 ml-auto shrink-0">
                                  ₹{t.price}
                                </span>
                              </label>
                            );
                          })}
                      </div>
                    </div>
                  )}

                  {/* Layout Option: Grid vs Carousel */}
                  <div className="flex items-center gap-4 pt-2">
                    <span className="text-xs font-bold text-gray-700">Display Layout:</span>
                    <label className="text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="layout"
                        checked={editingSection.layout !== "carousel"}
                        onChange={() =>
                          setEditingSection({ ...editingSection, layout: "grid" })
                        }
                        className="accent-[#0F3D2E]"
                      />
                      <span>3-Column Grid</span>
                    </label>
                    <label className="text-xs font-medium flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="layout"
                        checked={editingSection.layout === "carousel"}
                        onChange={() =>
                          setEditingSection({ ...editingSection, layout: "carousel" })
                        }
                        className="accent-[#0F3D2E]"
                      />
                      <span>Horizontal Carousel</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Media / Content Settings */}
              {(editingSection.type === "image_text" ||
                editingSection.type === "image_banner" ||
                editingSection.type === "video_banner" ||
                editingSection.type === "custom_text" ||
                editingSection.type === "cta_banner") && (
                <div className="space-y-4 p-4 rounded-2xl bg-[#F6F5F0]/80 border border-[#0F3D2E]/10">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                    Content & Media Settings
                  </span>

                  {(editingSection.type === "image_text" ||
                    editingSection.type === "image_banner") && (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Image URL
                      </label>
                      <input
                        type="text"
                        value={editingSection.imageUrl || ""}
                        onChange={(e) =>
                          setEditingSection({ ...editingSection, imageUrl: e.target.value })
                        }
                        placeholder="/images/hero/hero-sunrise.jpg or /uploads/..."
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                      />
                    </div>
                  )}

                  {editingSection.type === "video_banner" && (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Video URL (.mp4 or .webm)
                      </label>
                      <input
                        type="text"
                        value={editingSection.videoUrl || ""}
                        onChange={(e) =>
                          setEditingSection({ ...editingSection, videoUrl: e.target.value })
                        }
                        placeholder="/videos/homepage-video.mp4"
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                      />
                    </div>
                  )}

                  {(editingSection.type === "image_text" ||
                    editingSection.type === "custom_text") && (
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Detailed Text / Paragraph Content
                      </label>
                      <textarea
                        rows={3}
                        value={editingSection.content || ""}
                        onChange={(e) =>
                          setEditingSection({ ...editingSection, content: e.target.value })
                        }
                        placeholder="Detailed body text..."
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 bg-white text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                      />
                    </div>
                  )}

                  {/* Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Primary Button Label
                      </label>
                      <input
                        type="text"
                        value={editingSection.buttonText || ""}
                        onChange={(e) =>
                          setEditingSection({ ...editingSection, buttonText: e.target.value })
                        }
                        placeholder="e.g. Explore Treks"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-[#0F3D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-700 mb-1">
                        Primary Button Link
                      </label>
                      <input
                        type="text"
                        value={editingSection.buttonLink || ""}
                        onChange={(e) =>
                          setEditingSection({ ...editingSection, buttonLink: e.target.value })
                        }
                        placeholder="e.g. /two-day-trips"
                        className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white text-xs text-[#0F3D2E]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingSection(null)}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  Save Section
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Preview Modal */}
      {isPreviewModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/80 backdrop-blur-md animate-in fade-in duration-150 p-3 sm:p-6">
          <div className="flex items-center justify-between pb-3 text-white max-w-6xl w-full mx-auto">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
                Preview Mode
              </span>
              <span className="text-sm font-bold text-white">
                {pageTitle}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewDevice("desktop")}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  previewDevice === "desktop" ? "bg-[#D4AF37] text-[#0F3D2E]" : "text-gray-300 hover:bg-white/10"
                }`}
                title="Desktop View"
              >
                <Laptop size={18} />
              </button>
              <button
                type="button"
                onClick={() => setPreviewDevice("mobile")}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  previewDevice === "mobile" ? "bg-[#D4AF37] text-[#0F3D2E]" : "text-gray-300 hover:bg-white/10"
                }`}
                title="Mobile View"
              >
                <Smartphone size={18} />
              </button>
              <button
                type="button"
                onClick={() => setIsPreviewModalOpen(false)}
                className="p-2 rounded-lg text-gray-300 hover:bg-white/10 ml-2 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
          </div>

          <div className="flex-1 flex justify-center items-center overflow-hidden w-full">
            <div
              className={`h-full bg-[#F6F5F0] overflow-y-auto rounded-2xl shadow-2xl transition-all duration-300 ${
                previewDevice === "mobile" ? "w-[390px] border-8 border-gray-800" : "w-full max-w-6xl border border-gray-700"
              }`}
            >
              <div className="p-6 text-center border-b border-gray-200 bg-white">
                <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-widest">
                  Live Preview Simulator
                </span>
                <h2 className="text-2xl font-serif font-black text-[#0F3D2E]">
                  {pageTitle}
                </h2>
                <p className="text-xs text-gray-500 mt-1">
                  Viewing {sections.filter((s) => s.isVisible).length} active sections
                </p>
              </div>

              <div className="divide-y divide-gray-100">
                {sections
                  .filter((s) => s.isVisible)
                  .map((sec) => (
                    <div key={sec.id} className="p-6">
                      <div className="text-center space-y-2 py-4">
                        {sec.badge && (
                          <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] bg-[#D4AF37]/10 px-2.5 py-0.5 rounded-full">
                            {sec.badge}
                          </span>
                        )}
                        <h3 className="text-xl font-serif font-bold text-[#0F3D2E]">
                          {sec.title}
                        </h3>
                        {sec.description && (
                          <p className="text-xs text-gray-600 max-w-md mx-auto">
                            {sec.description}
                          </p>
                        )}
                        <div className="text-[11px] text-gray-400">
                          Block type: <span className="font-semibold">{sec.type}</span> | Layout: <span className="font-semibold">{sec.layout || "default"}</span>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
