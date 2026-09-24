"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import SectionBuilder from "./SectionBuilder";
import { CmsSection, DEFAULT_HOMEPAGE_SECTIONS } from "@/lib/admin-cms";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

export default function HomepageManagementClient() {
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const { showToast } = useAdminToast();

  const fetchSections = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/homepage");
      const data = await res.json();
      if (data.sections) {
        setSections(
          data.sections.sort((a: CmsSection, b: CmsSection) => a.order - b.order)
        );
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

  const handleSave = async (updatedSections: CmsSection[]) => {
    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/homepage", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sections: updatedSections }),
      });

      if (res.ok) {
        setSections(updatedSections);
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
    if (confirm("Reset homepage sections to factory default SANCHARI layout?")) {
      await handleSave(DEFAULT_HOMEPAGE_SECTIONS);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
        <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
        <p className="text-sm text-gray-500 font-medium">
          Loading visual section builder...
        </p>
      </div>
    );
  }

  return (
    <SectionBuilder
      pageTitle="Homepage Visual Layout"
      pageSlug=""
      initialSections={sections}
      onSave={handleSave}
      isSaving={isSaving}
      onResetDefault={handleResetDefault}
      publicUrl="/"
    />
  );
}
