"use client";

import { useState, useEffect } from "react";
import { Tag, Plus, Check, Loader2, X, Pencil, Trash2, ExternalLink, Compass } from "lucide-react";
import Link from "next/link";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface CategoryItem {
  id: string;
  title: string;
  name?: string;
  slug: string;
  description?: string | null;
  heroImage?: string | null;
  _count?: {
    trips: number;
  };
}

export default function CategoriesManagementClient() {
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const [newCat, setNewCat] = useState({
    title: "",
    slug: "",
    description: "",
    heroImage: "/images/hero/hero-sunrise.jpg",
  });

  const fetchCategories = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/categories");
      const data = await res.json();
      if (data.categories) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load categories.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCat.title.trim()) {
      showToast("Please enter a category title.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCat),
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Category created successfully! 🏷️", "success");
        setIsModalOpen(false);
        setNewCat({
          title: "",
          slug: "",
          description: "",
          heroImage: "/images/hero/hero-sunrise.jpg",
        });
        fetchCategories();
      } else {
        showToast(data.error || "Failed to create category.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat) return;

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/categories", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingCat.id,
          title: editingCat.title,
          slug: editingCat.slug,
          description: editingCat.description,
          heroImage: editingCat.heroImage,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        showToast("Category updated successfully! ✅", "success");
        setEditingCat(null);
        fetchCategories();
      } else {
        showToast(data.error || "Failed to update category.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (category: CategoryItem) => {
    const tripCount = category._count?.trips || 0;
    if (tripCount > 0) {
      alert(
        `Cannot delete "${category.title}" because ${tripCount} tour packages are currently assigned to it. Please reassign those packages in Trips & Treks first.`
      );
      return;
    }

    if (!confirm(`Are you sure you want to permanently delete category "${category.title}"?`)) return;

    try {
      const res = await csrfFetch(`/api/v1/admin/categories?id=${category.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (res.ok) {
        showToast(data.message || "Category deleted.", "info");
        fetchCategories();
      } else {
        showToast(data.error || "Failed to delete category.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Catalogue Structure
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {categories.length} Categories
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Tour Categories
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Organize tour packages into searchable categories, customize descriptions, and manage URLs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 active:scale-98 cursor-pointer shrink-0"
        >
          <Plus size={16} className="text-[#D4AF37]" strokeWidth={3} />
          <span>Add Category</span>
        </button>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading categories...</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <Tag size={40} className="mx-auto text-gray-400" />
          <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">No Categories Found</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            Create categories to group your tour packages (e.g., Four Day Trips, Coastal Getaways).
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat) => {
            const displayTitle = cat.title || cat.name || cat.id;
            const tripCount = cat._count?.trips || 0;

            return (
              <div
                key={cat.id}
                className="bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center font-bold">
                      <Tag size={20} />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setEditingCat(cat)}
                        className="p-2 rounded-xl text-gray-400 hover:text-[#0F3D2E] hover:bg-[#F6F5F0] transition-colors cursor-pointer"
                        title="Edit Category"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(cat)}
                        className="p-2 rounded-xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
                        title="Delete Category"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-serif font-black text-[#0F3D2E]">
                      {displayTitle}
                    </h3>
                    <p className="text-xs font-mono text-gray-400">
                      slug: {cat.slug}
                    </p>
                  </div>

                  <p className="text-xs text-gray-600 line-clamp-2">
                    {cat.description || "No description provided."}
                  </p>
                </div>

                <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#F6F5F0] text-[#0F3D2E]">
                    {tripCount} {tripCount === 1 ? "Trip" : "Trips"}
                  </span>

                  <Link
                    href={`/admin/trips?category=${cat.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#0F3D2E] hover:underline"
                  >
                    <span>View Trips</span>
                    <Compass size={13} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Add New Category
              </h2>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Category Title (e.g., Four Day Trips)
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Four Day Trips"
                  value={newCat.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    const autoSlug = title
                      .toLowerCase()
                      .replace(/[^a-z0-9]/g, "-")
                      .replace(/-+/g, "-");
                    setNewCat({ ...newCat, title, slug: autoSlug });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  required
                  placeholder="four-day-trips"
                  value={newCat.slug}
                  onChange={(e) => setNewCat({ ...newCat, slug: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="Summary of packages in this category"
                  value={newCat.description}
                  onChange={(e) => setNewCat({ ...newCat, description: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Hero Image URL
                </label>
                <input
                  type="text"
                  value={newCat.heroImage}
                  onChange={(e) => setNewCat({ ...newCat, heroImage: e.target.value })}
                  placeholder="/images/hero/hero-sunrise.jpg"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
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
                  {isSaving ? "Creating..." : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingCat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                Edit Category
              </h2>
              <button
                onClick={() => setEditingCat(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleEditSave} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Category Title
                </label>
                <input
                  type="text"
                  required
                  value={editingCat.title || editingCat.name || ""}
                  onChange={(e) => setEditingCat({ ...editingCat, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  URL Slug
                </label>
                <input
                  type="text"
                  required
                  value={editingCat.slug}
                  onChange={(e) => setEditingCat({ ...editingCat, slug: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={editingCat.description || ""}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, description: e.target.value })
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Hero Image URL
                </label>
                <input
                  type="text"
                  value={editingCat.heroImage || ""}
                  onChange={(e) =>
                    setEditingCat({ ...editingCat, heroImage: e.target.value })
                  }
                  placeholder="/images/hero/hero-sunrise.jpg"
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-[#0F3D2E] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setEditingCat(null)}
                  className="px-4 py-2 text-xs font-bold text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
