"use client";

import { useState, useEffect } from "react";
import {
  Globe,
  Layers,
  FileText,
  Plus,
  Compass,
  ArrowRight,
  Sparkles,
  ExternalLink,
  Loader2,
  Check,
  Calendar,
} from "lucide-react";
import SectionBuilder from "./SectionBuilder";
import { CmsSection, CustomPage, DEFAULT_HOMEPAGE_SECTIONS } from "@/lib/admin-cms";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface PageOption {
  id: string;
  name: string;
  slug: string;
  isHome?: boolean;
  isCategory?: boolean;
  sections?: CmsSection[];
  seoTitle?: string;
  metaDescription?: string;
}

export default function WebsiteBuilderClient() {
  const [pages, setPages] = useState<PageOption[]>([]);
  const [selectedPageId, setSelectedPageId] = useState<string>("home");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Home sections state
  const [homeSections, setHomeSections] = useState<CmsSection[]>([]);
  const [cmsPages, setCmsPages] = useState<CustomPage[]>([]);

  const { showToast } = useAdminToast();

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [homeRes, pagesRes] = await Promise.all([
        fetch("/api/v1/admin/homepage"),
        fetch("/api/v1/admin/pages"),
      ]);

      const homeData = await homeRes.json();
      const pagesData = await pagesRes.json();

      const loadedHomeSections: CmsSection[] = homeData.sections || DEFAULT_HOMEPAGE_SECTIONS;
      setHomeSections(loadedHomeSections);

      const loadedPages: CustomPage[] = pagesData.pages || [];
      setCmsPages(loadedPages);

      // Assemble unified page list
      const corePages: PageOption[] = [
        {
          id: "home",
          name: "Home Page",
          slug: "",
          isHome: true,
          sections: loadedHomeSections,
        },
        {
          id: "one-day-trips",
          name: "One Day Trips",
          slug: "one-day-trips",
          isCategory: true,
        },
        {
          id: "two-day-trips",
          name: "Two Day Trips",
          slug: "two-day-trips",
          isCategory: true,
        },
        {
          id: "three-day-trips",
          name: "Three Day Trips",
          slug: "three-day-trips",
          isCategory: true,
        },
        {
          id: "sunrise-treks",
          name: "Sunrise Treks",
          slug: "sunrise-treks",
          isCategory: true,
        },
        {
          id: "spiritual-one-day-trips",
          name: "Spiritual One Day Trips",
          slug: "spiritual-one-day-trips",
          isCategory: true,
        },
      ];

      const customPagesMapped: PageOption[] = loadedPages.map((p) => ({
        id: p.id,
        name: p.title,
        slug: p.slug,
        sections: p.sections || [],
        seoTitle: p.seoTitle,
        metaDescription: p.metaDescription,
      }));

      setPages([...corePages, ...customPagesMapped]);
    } catch (err) {
      console.error(err);
      showToast("Could not load website pages.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const selectedPage = pages.find((p) => p.id === selectedPageId) || pages[0];

  const handleSaveSections = async (updatedSections: CmsSection[]) => {
    setIsSaving(true);
    try {
      if (selectedPage?.isHome) {
        const res = await csrfFetch("/api/v1/admin/homepage", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sections: updatedSections }),
        });

        if (res.ok) {
          setHomeSections(updatedSections);
          showToast("Homepage layout updated live! 🚀", "success");
        } else {
          showToast("Failed to update homepage.", "error");
        }
      } else {
        // Save for custom page
        const found = cmsPages.find((p) => p.id === selectedPageId || p.slug === selectedPage?.slug);
        if (found) {
          const updatedPage: CustomPage = {
            ...found,
            sections: updatedSections,
            lastUpdated: new Date().toISOString().split("T")[0],
          };

          const res = await csrfFetch("/api/v1/admin/pages", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ page: updatedPage }),
          });

          if (res.ok) {
            showToast(`Page "${found.title}" updated live! 🚀`, "success");
            loadData();
          } else {
            showToast("Failed to update page.", "error");
          }
        } else {
          showToast("Standard category pages are driven by catalogue filters.", "info");
        }
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
        <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
        <p className="text-sm text-gray-500 font-medium">Loading Website Builder...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Selector Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#0F3D2E]/10 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#D4AF37] flex items-center justify-center">
            <Globe size={22} />
          </div>
          <div>
            <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
              Page Selection
            </span>
            <h2 className="text-base sm:text-lg font-serif font-black text-[#0F3D2E]">
              Website Visual Control Center
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-2xl">
          {pages.map((p) => {
            const isSelected = p.id === selectedPageId;
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => setSelectedPageId(p.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  isSelected
                    ? "bg-[#0F3D2E] text-white shadow-sm scale-102"
                    : "bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E]"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Section Builder for Selected Page */}
      {selectedPage && (
        <SectionBuilder
          pageTitle={`${selectedPage.name} Layout & Sections`}
          pageSlug={selectedPage.slug}
          initialSections={selectedPage.sections || []}
          onSave={handleSaveSections}
          isSaving={isSaving}
          publicUrl={selectedPage.slug ? `/${selectedPage.slug}` : "/"}
        />
      )}
    </div>
  );
}
