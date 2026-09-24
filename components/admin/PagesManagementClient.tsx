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
  Pencil,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import SectionBuilder from "./SectionBuilder";
import { CustomPage, CmsSection } from "@/lib/admin-cms";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

export default function PagesManagementClient() {
  const [pages, setPages] = useState<CustomPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Section Builder Mode for a specific page
  const [activeBuilderPage, setActiveBuilderPage] = useState<CustomPage | null>(null);

  const { showToast } = useAdminToast();

  const [newPage, setNewPage] = useState({
    title: "",
    slug: "",
    seoTitle: "",
    metaDescription: "",
    ogImage: "",
    isPublished: true,
  });

  const [editingPage, setEditingPage] = useState<CustomPage | null>(null);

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
      const res = await csrfFetch("/api/v1/admin/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newPage),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(`Page "${data.page.title}" created successfully! 📄`, "success");
        setIsModalOpen(false);
        setNewPage({
          title: "",
          slug: "",
          seoTitle: "",
          metaDescription: "",
          ogImage: "",
          isPublished: true,
        });
        await fetchPages();
        // Immediately open builder for the new page
        setActiveBuilderPage(data.page);
      } else {
        showToast(data.error || "Failed to create page.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSavePageSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPage) return;

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: editingPage }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Page settings & SEO saved! ✅", "success");
        setIsEditModalOpen(false);
        setEditingPage(null);
        fetchPages();
      } else {
        showToast(data.error || "Failed to save page settings.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTogglePublish = async (page: CustomPage) => {
    const updated: CustomPage = { ...page, isPublished: !page.isPublished };
    try {
      const res = await csrfFetch("/api/v1/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: updated }),
      });

      if (res.ok) {
        setPages((prev) => prev.map((p) => (p.id === page.id ? updated : p)));
        showToast(
          updated.isPublished
            ? `Page "${page.title}" is now LIVE! 🚀`
            : `Page "${page.title}" moved to Draft.`,
          "info"
        );
      } else {
        showToast("Failed to update status.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const handleDeletePage = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to move the page "${title}" to the Trash Bin?`)) return;
    try {
      const res = await csrfFetch(`/api/v1/admin/pages?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        showToast("Page moved to Trash Bin. It can be restored anytime.", "info");
        fetchPages();
      } else {
        showToast("Failed to delete page.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  const handleSaveBuilderSections = async (updatedSections: CmsSection[]) => {
    if (!activeBuilderPage) return;
    setIsSaving(true);
    try {
      const updated: CustomPage = {
        ...activeBuilderPage,
        sections: updatedSections,
      };

      const res = await csrfFetch("/api/v1/admin/pages", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ page: updated }),
      });

      if (res.ok) {
        setActiveBuilderPage(updated);
        setPages((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        showToast(`Sections for "${updated.title}" published live! 🚀`, "success");
      } else {
        showToast("Failed to save sections.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  // If in active Section Builder mode for a page
  if (activeBuilderPage) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => {
            setActiveBuilderPage(null);
            fetchPages();
          }}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0F3D2E] hover:underline cursor-pointer"
        >
          <span>← Back to Pages Catalogue</span>
        </button>

        <SectionBuilder
          pageTitle={activeBuilderPage.title}
          pageSlug={activeBuilderPage.slug}
          initialSections={activeBuilderPage.sections || []}
          onSave={handleSaveBuilderSections}
          isSaving={isSaving}
          publicUrl={`/${activeBuilderPage.slug}`}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              No-Code Pages
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {pages.length} Pages
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Website Pages & Visual Layouts
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Create new public pages (e.g. /kerala-tours, /four-day-trips), configure SEO tags, and build custom sections without code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 cursor-pointer shrink-0"
        >
          <Plus size={16} className="text-[#D4AF37]" strokeWidth={3} />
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
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <FileText size={40} className="mx-auto text-gray-400" />
          <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">No Pages Found</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            Get started by creating your first page like &quot;Kerala Tours&quot; or &quot;Four Day Trips&quot;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          {pages.map((page) => {
            const sectionCount = page.sections?.length || 0;
            return (
              <div
                key={page.id}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all space-y-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">
                          {page.title}
                        </h3>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            page.isPublished
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {page.isPublished ? "Live" : "Draft"}
                        </span>
                      </div>
                      <p className="text-xs font-mono text-gray-400">
                        /{page.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPage(page);
                          setIsEditModalOpen(true);
                        }}
                        className="p-2 rounded-xl text-gray-500 hover:text-[#0F3D2E] hover:bg-[#F6F5F0] transition-colors cursor-pointer"
                        title="Edit Page Settings & SEO"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleTogglePublish(page)}
                        className="p-2 rounded-xl text-gray-500 hover:text-[#0F3D2E] hover:bg-[#F6F5F0] transition-colors cursor-pointer"
                        title={page.isPublished ? "Unpublish to Draft" : "Publish Live"}
                      >
                        {page.isPublished ? <Eye size={15} /> : <EyeOff size={15} />}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeletePage(page.id, page.title)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Move to Trash"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-600 line-clamp-2 mt-2">
                    {page.metaDescription || page.content?.slice(0, 100) || "Visual CMS page with custom sections."}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-3">
                  <span className="text-[11px] font-semibold text-gray-400">
                    {sectionCount} {sectionCount === 1 ? "Section" : "Sections"}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={`/${page.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:text-[#0F3D2E] hover:bg-gray-50 text-xs font-bold transition-colors inline-flex items-center gap-1"
                      title="View Live Page"
                    >
                      <ExternalLink size={13} />
                    </a>

                    <button
                      type="button"
                      onClick={() => setActiveBuilderPage(page)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
                    >
                      <Layers size={13} className="text-[#D4AF37]" />
                      <span>Build Sections</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create New Page Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  New Public Route
                </span>
                <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                  Create CMS Page
                </h2>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreatePage} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Page Name (e.g. Kerala Tours, Four Day Trips)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Kerala Tours"
                  value={newPage.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const autoSlug = title
                      .toLowerCase()
                      .replace(/[^a-z0-9]/g, "-")
                      .replace(/-+/g, "-");
                    setNewPage({ ...newPage, title, slug: autoSlug });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  URL Slug (will be /your-slug)
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-xs font-mono text-gray-500">
                    /
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="kerala-tours"
                    value={newPage.slug}
                    onChange={(e) => setNewPage({ ...newPage, slug: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-r-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  SEO Meta Title (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Kerala Tours & Weekend Getaways | Sanchari"
                  value={newPage.seoTitle}
                  onChange={(e) => setNewPage({ ...newPage, seoTitle: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  SEO Meta Description (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Summary for Google search results and WhatsApp shares..."
                  value={newPage.metaDescription}
                  onChange={(e) => setNewPage({ ...newPage, metaDescription: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  {isSaving ? "Creating..." : "Create & Build Sections"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Page Settings & SEO Modal */}
      {isEditModalOpen && editingPage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  Page Configuration
                </span>
                <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                  Settings & SEO
                </h2>
              </div>
              <button
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingPage(null);
                }}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSavePageSettings} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Page Name
                </label>
                <input
                  type="text"
                  required
                  value={editingPage.title}
                  onChange={(e) => setEditingPage({ ...editingPage, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  URL Slug
                </label>
                <div className="flex items-center">
                  <span className="px-3 py-2.5 bg-gray-100 border border-r-0 border-gray-200 rounded-l-xl text-xs font-mono text-gray-500">
                    /
                  </span>
                  <input
                    type="text"
                    required
                    value={editingPage.slug}
                    onChange={(e) => setEditingPage({ ...editingPage, slug: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-r-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={editingPage.seoTitle || ""}
                  onChange={(e) => setEditingPage({ ...editingPage, seoTitle: e.target.value })}
                  placeholder="e.g. Skandagiri Treks | Sanchari"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  SEO Meta Description
                </label>
                <textarea
                  rows={2}
                  value={editingPage.metaDescription || ""}
                  onChange={(e) =>
                    setEditingPage({ ...editingPage, metaDescription: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Social Share OG Image URL
                </label>
                <input
                  type="text"
                  value={editingPage.ogImage || ""}
                  onChange={(e) => setEditingPage({ ...editingPage, ogImage: e.target.value })}
                  placeholder="/images/hero/hero-sunrise.jpg"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="pageIsPublished"
                  checked={editingPage.isPublished}
                  onChange={(e) =>
                    setEditingPage({ ...editingPage, isPublished: e.target.checked })
                  }
                  className="accent-[#0F3D2E]"
                />
                <label htmlFor="pageIsPublished" className="text-xs font-bold text-[#0F3D2E] cursor-pointer">
                  Page is published and visible on public website
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingPage(null);
                  }}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Settings"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
