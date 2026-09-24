"use client";

import { useState, useEffect } from "react";
import {
  Trash2,
  RotateCcw,
  Check,
  AlertTriangle,
  Loader2,
  Compass,
  Sparkles,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface TrashItem {
  id: string;
  originalId: string;
  title: string;
  type: string;
  deletedAt: string;
  deletedBy?: string;
}

export default function TrashManagementClient() {
  const [trashItems, setTrashItems] = useState<TrashItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  const fetchTrash = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/trash");
      const data = await res.json();
      if (data.trash || data.items) {
        setTrashItems(data.trash || data.items);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load trash items.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrash();
  }, []);

  const handleRestore = async (item: TrashItem) => {
    setActionLoadingId(item.id);
    try {
      const res = await csrfFetch("/api/v1/admin/trash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "restore", trashId: item.id }),
      });

      if (res.ok) {
        setTrashItems((prev) => prev.filter((t) => t.id !== item.id));
        showToast(`🎉 "${item.title}" was restored back to your trips!`, "success");
      } else {
        showToast("Failed to restore item.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handlePermanentDelete = async (item: TrashItem) => {
    const confirmDelete = confirm(
      `⚠️ Permanently delete "${item.title}"?\n\nThis cannot be undone.`
    );
    if (!confirmDelete) return;

    setActionLoadingId(item.id);
    try {
      const res = await csrfFetch("/api/v1/admin/trash", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "permanent_delete", trashId: item.id }),
      });

      if (res.ok) {
        setTrashItems((prev) => prev.filter((t) => t.id !== item.id));
        showToast(`Permanently deleted "${item.title}".`, "info");
      } else {
        showToast("Failed to permanently delete item.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Recycle & Safety
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              {trashItems.length} Trashed Items
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Trash Bin
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Did you delete a trip by mistake? You can restore it anytime with 1 tap.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading trash bin...</p>
        </div>
      ) : trashItems.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
            <Check size={32} />
          </div>
          <h3 className="text-base font-bold text-[#0F3D2E]">Your Trash Bin is clean</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            No deleted trips or items found. When you remove a trip from your catalogue, it stays here safely until you restore it.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {trashItems.map((item) => {
            const isActing = actionLoadingId === item.id;

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-white border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all ${
                  isActing ? "opacity-60 pointer-events-none" : ""
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
                    <Trash2 size={18} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm sm:text-base font-bold text-[#0F3D2E] truncate">
                      {item.title}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Type: {item.type} &bull; Deleted on{" "}
                      {new Date(item.deletedAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleRestore(item)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors"
                  >
                    <RotateCcw size={14} />
                    <span>Restore to Website</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePermanentDelete(item)}
                    className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Delete Forever"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
