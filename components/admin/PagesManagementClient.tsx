"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Plus,
  Trash2,
  Check,
  Loader2,
  X,
  ExternalLink,
} from "lucide-react";
import Link from "next/link";
import { useAdminToast } from "./AdminToast";

interface CustomPage {
  id: string;
  title: string;
  slug: string;
  content: string;
  isPublished: boolean;
  updatedAt: string;
}

export default function PagesManagementClient() {
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const [newPage, setNewPage] = useState({
    title: "",
    slug: "",
    content: "",
    isPublished: true,
  });

  const fetchPages = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/pages");
      const data = await res.json();
      if (data.pages) {
        setPages(data.pages);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load pages.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPages();
  }, []);

  const handleCreatePage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPage.title.trim()) {
      showToast("Please enter a page title.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/v1/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPage),
      });

      if (res.ok) {
        showToast("New page created successfully! 📄", "success");
        setIsModalOpen(false);
        setNewPage({ title: "", slug: "", content: "", isPublished: true });
        fetchPages();
      } else {
        showToast("Failed to create page.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePage = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete the page "${title}"?`)) return;
    try {
      const res = await fetch(`/api/v1/admin/pages?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Page deleted successfully.", "info");
        fetchPages();
      } else {
        showToast("Failed to delete page.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Content Pages
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {pages.length} Pages
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Informational & Policy Pages
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Create and edit legal, policy, and information pages for your website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus size={18} className="text-[#D4AF37]" strokeWidth={3} />
          <span>Create New Page</span>
        </button>
      </div>

      {/* Pages List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading pages...</p>
        </div>
      ) : pages.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <FileText size={32} />
          </div>
          <h3 className="text-base font-bold text-[#0F3D2E]">No custom pages created yet</h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Create pages like &ldquo;Trek Safety Guidelines&rdquo;, &ldquo;Cancellation Policy&rdquo;, or &ldquo;Our Story&rdquo;.
          </p>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F3D2E] text-white hover:bg-[#16513d]"
          >
            + Create First Page
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {pages.map((p) => (
            <div
              key={p.id}
              className="p-5 rounded-2xl bg-white border border-gray-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#0F3D2E]">
                    {p.title}
                  </h3>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Live
                  </span>
                </div>
                <p className="text-xs text-gray-400 font-mono">
                  /{p.slug}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  href={`/${p.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold transition-colors"
                >
                  <span>View Live</span>
                  <ExternalLink size={13} />
                </Link>

                <button
                  type="button"
                  onClick={() => handleDeletePage(p.id, p.title)}
                  className="p-2 rounded-xl text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                  title="Delete Page"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Page Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center">
                  <FileText size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                    Create Website Page
                  </h2>
                  <p className="text-xs text-gray-500">
                    Add a new policy or informational page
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

            <form onSubmit={handleCreatePage} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Page Title *
                </label>
                <input
                  type="text"
                  value={newPage.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const slug = title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, "-")
                      .replace(/(^-|-$)+/g, "");
                    setNewPage({ ...newPage, title, slug });
                  }}
                  placeholder="e.g. Cancellation and Refund Policy"
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Page Content
                </label>
                <textarea
                  rows={6}
                  value={newPage.content}
                  onChange={(e) => setNewPage({ ...newPage, content: e.target.value })}
                  placeholder="Type the page content here..."
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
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
                      <span>Publish Page</span>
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
