"use client";

import { useState, useEffect } from "react";
import {
  Navigation,
  Plus,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Pencil,
  Trash2,
  Check,
  Loader2,
  X,
  ExternalLink,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { NavigationItem, DEFAULT_NAVIGATION_ITEMS } from "@/lib/admin-cms";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

export default function NavigationManagementClient() {
  const [items, setItems] = useState<NavigationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<NavigationItem | null>(null);

  // Form State
  const [newItem, setNewItem] = useState({
    name: "",
    href: "",
    isExternal: false,
    isVisible: true,
  });

  const { showToast } = useAdminToast();

  const fetchItems = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/navigation");
      const data = await res.json();
      if (data.items) {
        setItems(data.items.sort((a: NavigationItem, b: NavigationItem) => a.order - b.order));
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load navigation items.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const moveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;
    updated.forEach((item, idx) => (item.order = idx + 1));
    setItems(updated);
  };

  const moveDown = (index: number) => {
    if (index === items.length - 1) return;
    const updated = [...items];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;
    updated.forEach((item, idx) => (item.order = idx + 1));
    setItems(updated);
  };

  const toggleVisibility = (id: string) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isVisible: !item.isVisible } : item))
    );
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id).map((item, idx) => ({ ...item, order: idx + 1 })));
    showToast("Item removed from menu.", "info");
  };

  const handleSave = async (updatedItems?: NavigationItem[]) => {
    setIsSaving(true);
    const payload = updatedItems || items;
    try {
      const res = await csrfFetch("/api/v1/admin/navigation", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: payload }),
      });

      if (res.ok) {
        showToast("Navigation bar updated live across the website! 🚀", "success");
      } else {
        showToast("Failed to update navigation.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim() || !newItem.href.trim()) {
      showToast("Label and destination URL are required.", "error");
      return;
    }

    const created: NavigationItem = {
      id: `nav_${Date.now()}`,
      name: newItem.name.trim(),
      href: newItem.href.trim(),
      isExternal: Boolean(newItem.isExternal),
      isVisible: true,
      order: items.length + 1,
    };

    setItems([...items, created]);
    setIsAddModalOpen(false);
    setNewItem({ name: "", href: "", isExternal: false, isVisible: true });
    showToast("Item added! Click 'Save Navigation' to apply live.", "info");
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setItems((prev) =>
      prev.map((item) => (item.id === editingItem.id ? editingItem : item))
    );
    setEditingItem(null);
    showToast("Item updated. Click 'Save Navigation' to apply live.", "info");
  };

  const handleResetDefaults = async () => {
    if (confirm("Reset website navigation menu to default SANCHARI links?")) {
      setItems(DEFAULT_NAVIGATION_ITEMS);
      await handleSave(DEFAULT_NAVIGATION_ITEMS);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Header Menu CMS
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {items.length} Links
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Navigation Menu Manager
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Control the top public navigation bar. Add links to new pages, categories, or packages without writing code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer"
          >
            <Plus size={14} className="text-[#D4AF37]" strokeWidth={3} />
            <span>Add Menu Item</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            title="Reset to default links"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-50 transition-colors cursor-pointer"
          >
            <RotateCcw size={13} />
            <span className="hidden sm:inline">Reset</span>
          </button>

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
                <span>Save Navigation</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Items List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading navigation menu...</p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs ${
                item.isVisible
                  ? "border-gray-200 hover:border-[#0F3D2E]/30"
                  : "border-dashed border-gray-300 bg-gray-50/70 opacity-75"
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#0F3D2E]/5 font-black text-xs text-[#0F3D2E] flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>

                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                      {item.name}
                    </h3>
                    <span className="text-xs font-mono text-gray-400">
                      {item.href}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.isVisible
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {item.isVisible ? "Visible" : "Hidden"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => setEditingItem(item)}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors cursor-pointer"
                  title="Edit Link"
                >
                  <Pencil size={15} />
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
                  disabled={idx === items.length - 1}
                  className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  title="Move Down"
                >
                  <ArrowDown size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => toggleVisibility(item.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    item.isVisible
                      ? "bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200"
                      : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  }`}
                >
                  {item.isVisible ? (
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
                  onClick={() => handleDelete(item.id)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Delete Menu Link"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Add Navigation Link
              </h2>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleAddItem} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Menu Label (e.g. Four Day Trips, Kerala Tours)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Four Day Trips"
                  value={newItem.name}
                  onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Destination URL
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. /four-day-trips or /kerala-tours"
                  value={newItem.href}
                  onChange={(e) => setNewItem({ ...newItem, href: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              {/* Quick Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  Quick Presets:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { label: "One Day", href: "/one-day-trips" },
                    { label: "Two Day", href: "/two-day-trips" },
                    { label: "Three Day", href: "/three-day-trips" },
                    { label: "Four Day", href: "/four-day-trips" },
                    { label: "Sunrise Treks", href: "/sunrise-treks" },
                    { label: "Upcoming", href: "/upcoming" },
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.href}
                      onClick={() =>
                        setNewItem({
                          ...newItem,
                          name: preset.label,
                          href: preset.href,
                        })
                      }
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 text-[11px] font-semibold text-gray-700 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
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
                  Add Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Edit Menu Link
              </h2>
              <button
                onClick={() => setEditingItem(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Menu Label
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.name}
                  onChange={(e) => setEditingItem({ ...editingItem, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Destination URL
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.href}
                  onChange={(e) => setEditingItem({ ...editingItem, href: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
