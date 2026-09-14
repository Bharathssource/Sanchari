/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Compass,
  ArrowLeft,
  ArrowRight,
  Check,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Loader2,
  CalendarDays,
  Sparkles,
  MapPin,
  Clock,
  IndianRupee,
  CheckCircle2,
  Info,
  Search,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";

interface TripFormData {
  title: string;
  slug: string;
  subtitle: string;
  categoryId: string;
  categoryName: string;
  destinationName: string;
  destinationState: string;
  price: number;
  originalPrice: number | null;
  durationDays: number;
  durationNights: number;
  difficulty: string;
  altitude: string;
  trekDistance: string;
  description: string;
  heroImage: string;
  images: string[];
  highlights: string[];
  itinerary: Array<{ dayNumber: number; title: string; description: string; meals?: string; stay?: string }>;
  inclusions: string[];
  exclusions: string[];
  carryItems: string[];
  pickupPoints: Array<{ locationName: string; pickupTime: string }>;
  droppingPoints: Array<{ locationName: string }>;
  importantNotes: string[];
  metaTitle: string;
  metaDescription: string;
  isFeatured: boolean;
  sortOrder: number;
  isPublished: boolean;
}

interface TripEditorFormProps {
  initialTrip?: any;
  mode: "create" | "edit";
}

export default function TripEditorForm({ initialTrip, mode }: TripEditorFormProps) {
  const router = useRouter();
  const { showToast } = useAdminToast();

  const [activeTab, setActiveTab] = useState<number>(0);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Form State
  const [formData, setFormData] = useState<TripFormData>({
    title: initialTrip?.title || "",
    slug: initialTrip?.slug || "",
    subtitle: initialTrip?.subtitle || "",
    categoryId: initialTrip?.categoryId || initialTrip?.category?.id || "one-day",
    categoryName: initialTrip?.category?.title || initialTrip?.category?.name || "One Day Trips",
    destinationName: initialTrip?.destination?.name || initialTrip?.destination?.title || "",
    destinationState: initialTrip?.destination?.state || initialTrip?.state || "Karnataka",
    price: initialTrip?.price || initialTrip?.basePrice || 2999,
    originalPrice: initialTrip?.originalPrice || null,
    durationDays: initialTrip?.durationDays || 2,
    durationNights: initialTrip?.durationNights || 1,
    difficulty: initialTrip?.difficulty || "MODERATE",
    altitude: initialTrip?.altitude || "",
    trekDistance: initialTrip?.trekDistance || "",
    description: initialTrip?.description || "",
    heroImage: initialTrip?.heroImage || "/images/destinations/dest-munnar.jpg",
    images: initialTrip?.images?.map((img: any) => img.imageUrl) || ["/images/destinations/dest-munnar.jpg"],
    highlights: initialTrip?.highlights?.map((h: any) => h.text) || [
      "Scenic mountain sunrise trek",
      "Campfire with music under the stars",
      "Guided local sightseeing & waterfalls",
    ],
    itinerary: initialTrip?.itineraryDays?.map((d: any) => ({
      dayNumber: d.dayNumber,
      title: d.title,
      description: d.description,
      meals: d.meals || "",
      stay: d.stay || "",
    })) || [
      {
        dayNumber: 1,
        title: "Departure & Scenic Hike",
        description: "Arrive at destination, check-in, freshen up, and begin guided trail towards the viewpoint.",
        meals: "Breakfast, Dinner",
        stay: "Tents / Homestay",
      },
      {
        dayNumber: 2,
        title: "Sunrise & Return",
        description: "Witness golden sunrise, breakfast, waterfall visit, and return journey.",
        meals: "Breakfast",
        stay: "",
      },
    ],
    inclusions: initialTrip?.inclusions?.map((i: any) => i.text) || [
      "Transportation to and from Bangalore",
      "Stay in clean tents or homestays",
      "Meals as mentioned in itinerary",
      "Experienced trek leaders and local guide",
    ],
    exclusions: initialTrip?.exclusions?.map((e: any) => e.text) || [
      "Personal expenses and snacks",
      "Any activities not mentioned in itinerary",
    ],
    carryItems: initialTrip?.thingsToCarry?.map((c: any) => c.text) || [
      "Comfortable trekking shoes with good grip",
      "Warm clothes / jacket for night",
      "Water bottle (reusable)",
      "Personal medication and toiletry kit",
    ],
    pickupPoints: initialTrip?.pickupPoints?.map((p: any) => ({
      locationName: p.locationName,
      pickupTime: p.pickupTime,
    })) || [
      { locationName: "Majestic Metro Station", pickupTime: "10:00 PM" },
      { locationName: "Indiranagar KFC", pickupTime: "10:45 PM" },
      { locationName: "Silk Board Junction", pickupTime: "11:30 PM" },
    ],
    droppingPoints: initialTrip?.droppingPoints?.map((d: any) => ({
      locationName: d.locationName || d,
    })) || [
      { locationName: "Silk Board Junction" },
      { locationName: "Indiranagar Metro" },
      { locationName: "Majestic Bus Stand" },
    ],
    importantNotes: initialTrip?.notes?.map((n: any) => n.noteText) || [
      "Free cancellation up to 48 hours before departure.",
      "Consumption of alcohol or smoking during trek activities is strictly prohibited.",
    ],
    metaTitle: initialTrip?.metaTitle || "",
    metaDescription: initialTrip?.metaDescription || initialTrip?.shortDescription || "",
    isFeatured: initialTrip?.isFeatured ?? false,
    sortOrder: initialTrip?.sortOrder ?? 0,
    isPublished: initialTrip?.isPublished ?? true,
  });

  const tabs = [
    { label: "1. Basics & Place", icon: MapPin },
    { label: "2. Pricing & Dates", icon: IndianRupee },
    { label: "3. Photos", icon: ImageIcon },
    { label: "4. About & Highlights", icon: Sparkles },
    { label: "5. Itinerary", icon: Clock },
    { label: "6. Inclusions & Notes", icon: CheckCircle2 },
    { label: "7. Review & Save", icon: Check },
  ];

  // Photo upload handler
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const uploadFormData = new FormData();
    uploadFormData.append("file", file);

    setUploadingImage(true);
    try {
      const res = await fetch("/api/v1/admin/media/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const data = await res.json();
      if (res.ok && data.url) {
        setFormData((prev) => ({
          ...prev,
          heroImage: prev.heroImage ? prev.heroImage : data.url,
          images: [...prev.images, data.url],
        }));
        showToast("Photo uploaded successfully! 📸", "success");
      } else {
        showToast(data.error || "Failed to upload image.", "error");
      }
    } catch (err) {
      showToast("Network error uploading photo.", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  // Submit Handler
  const handleSubmit = async (publishImmediate?: boolean) => {
    if (!formData.title.trim()) {
      showToast("Please enter a Trip Name before saving.", "error");
      setActiveTab(0);
      return;
    }

    if (!formData.price || formData.price <= 0) {
      showToast("Please enter a valid price.", "error");
      setActiveTab(1);
      return;
    }

    setIsSaving(true);
    const publishStatus = publishImmediate !== undefined ? publishImmediate : formData.isPublished;

    const payload = {
      ...formData,
      slug: formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, ""),
      isFeatured: formData.isFeatured,
      sortOrder: formData.sortOrder,
      droppingPoints: formData.droppingPoints,
      metaTitle: formData.metaTitle,
      metaDescription: formData.metaDescription,
      categoryId: formData.categoryId || "one-day",
      location: formData.destinationState || "Karnataka",
      duration: `${formData.durationDays} Day${formData.durationDays > 1 ? "s" : ""}`,
      basePrice: formData.price,
      price: formData.price,
      originalPrice: formData.originalPrice || (formData.price + 500),
      shortDescription: formData.subtitle,
      notes: formData.importantNotes,
      itineraryDays: formData.itinerary,
      heroImageUrl: formData.heroImage,
      images: [
        formData.heroImage,
        ...formData.images.filter((url) => url !== formData.heroImage),
      ],
      isPublished: publishStatus,
    };

    try {
      const url = mode === "create" ? "/api/v1/admin/trips" : `/api/v1/admin/trips/${initialTrip.id}`;
      const method = mode === "create" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        showToast(
          mode === "create"
            ? `🎉 "${formData.title}" created successfully!`
            : `✅ "${formData.title}" updated successfully!`,
          "success"
        );
        router.push("/admin/trips");
        router.refresh();
      } else {
        showToast(data.error || "Failed to save trip.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error saving trip.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header with Back button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/trips"
            className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-100 text-[#0F3D2E] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <span className="text-xs font-bold text-[#D4AF37] uppercase tracking-wider">
              {mode === "create" ? "New Tour Package" : "Edit Tour Package"}
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
              {formData.title || (mode === "create" ? "Add a New Trip" : "Edit Trip")}
            </h1>
          </div>
        </div>

        {/* Action Buttons Top */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white hover:bg-gray-50 text-[#0F3D2E] text-xs sm:text-sm font-bold shadow-xs transition-all disabled:opacity-50"
          >
            Save as Draft
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-md transition-all hover:scale-102 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                <span>Publish to Website</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Wizard Step Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {tabs.map((tab, idx) => {
          const Icon = tab.icon;
          const isActive = activeTab === idx;
          const isDone = activeTab > idx;

          return (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(idx)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                isActive
                  ? "bg-[#0F3D2E] text-white shadow-sm scale-102"
                  : isDone
                  ? "bg-emerald-100 text-emerald-900 hover:bg-emerald-200"
                  : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
              }`}
            >
              <Icon size={14} />
              <span>{tab.label}</span>
              {isDone && <Check size={12} className="text-emerald-700" strokeWidth={3} />}
            </button>
          );
        })}
      </div>

      {/* Step Content Containers */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-6">
        {/* STEP 0: BASICS & LOCATION */}
        {activeTab === 0 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                Trip Name & Destination
              </h2>
              <p className="text-xs text-gray-500">
                Give your trip an attractive name travellers will recognize.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Trip Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Munnar Weekend Trek & Cloud View"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Catchy Tagline / Subtitle
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  placeholder="e.g. Lush tea gardens, misty viewpoints & campfire under stars"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Category
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const catMap: Record<string, string> = {
                      "one-day": "One Day Trips",
                      "spiritual-one-day": "Spiritual One Day Trips",
                      "two-day": "Two Day Trips",
                      "three-day": "Three Day Trips",
                      "sunrise": "Sunrise Treks",
                    };
                    setFormData({
                      ...formData,
                      categoryId: selectedId,
                      categoryName: catMap[selectedId] || "One Day Trips",
                    });
                  }}
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                >
                  <option value="one-day">One Day Trips</option>
                  <option value="spiritual-one-day">Spiritual One Day Trips</option>
                  <option value="two-day">Two Day Trips</option>
                  <option value="three-day">Three Day Trips</option>
                  <option value="sunrise">Sunrise Treks</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Destination Name *
                </label>
                <input
                  type="text"
                  value={formData.destinationName}
                  onChange={(e) => setFormData({ ...formData, destinationName: e.target.value })}
                  placeholder="e.g. Munnar"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  State / Region
                </label>
                <input
                  type="text"
                  value={formData.destinationState}
                  onChange={(e) => setFormData({ ...formData, destinationState: e.target.value })}
                  placeholder="e.g. Kerala, Karnataka"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Duration (Days)
                </label>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={formData.durationDays}
                  onChange={(e) => setFormData({ ...formData, durationDays: parseInt(e.target.value) || 1 })}
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Duration (Nights)
                </label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={formData.durationNights}
                  onChange={(e) => setFormData({ ...formData, durationNights: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              {/* URL Slug */}
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                    Trip URL Slug *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const generated = (formData.title || "")
                        .toLowerCase()
                        .replace(/[^a-z0-9]+/g, "-")
                        .replace(/(^-|-$)+/g, "");
                      setFormData({ ...formData, slug: generated });
                    }}
                    className="text-[11px] font-bold text-emerald-800 hover:underline cursor-pointer"
                  >
                    Auto-generate from Title
                  </button>
                </div>
                <div className="relative flex items-center">
                  <span className="absolute left-3.5 text-xs text-gray-400 font-mono">
                    /trips/
                  </span>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                      })
                    }
                    placeholder="munnar-weekend-trek"
                    className="w-full pl-16 pr-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm font-mono text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Public URL: <code className="font-semibold">https://sanchari.in/trips/{formData.slug || "your-slug"}</code>
                </p>
              </div>

              {/* Featured & Sort Order */}
              <div className="p-4 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:col-span-2">
                <div>
                  <label className="text-xs font-bold text-[#0F3D2E] block">
                    Featured on Homepage
                  </label>
                  <p className="text-[11px] text-gray-500">
                    Highlight this trip package in homepage showcases and collection carousels.
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#0F3D2E]"></div>
                </label>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Display Sort Priority
                </label>
                <input
                  type="number"
                  value={formData.sortOrder}
                  onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) || 0 })}
                  placeholder="0 (Lower numbers appear first)"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
                <p className="text-[10px] text-gray-500 mt-1">
                  Lower numbers display first (e.g. 0, 1, 2).
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: PRICING */}
        {activeTab === 1 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                Pricing & Discounts
              </h2>
              <p className="text-xs text-gray-500">
                Set the per-person selling price and optional strikethrough price.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-900">
                  Actual Selling Price (₹ per person) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-emerald-800">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: parseInt(e.target.value) || 0 })}
                    className="w-full pl-8 pr-4 py-3 bg-white border border-emerald-300 rounded-xl text-lg font-black text-emerald-950 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
                <p className="text-[11px] text-emerald-700">
                  This is what the customer actually pays on your website.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 space-y-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                  Original Price (₹ strikethrough)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold text-gray-400">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={formData.originalPrice || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        originalPrice: e.target.value ? parseInt(e.target.value) : null,
                      })
                    }
                    placeholder="e.g. 4499"
                    className="w-full pl-8 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-lg font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
                <p className="text-[11px] text-gray-500">
                  Optional: Shows as crossed-out (e.g. <span className="line-through">₹4,499</span>) to display a discount!
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Trek Distance / Trail Length (Optional)
                </label>
                <input
                  type="text"
                  value={formData.trekDistance}
                  onChange={(e) => setFormData({ ...formData, trekDistance: e.target.value })}
                  placeholder="e.g. 14 km total"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                  Peak Altitude (Optional)
                </label>
                <input
                  type="text"
                  value={formData.altitude}
                  onChange={(e) => setFormData({ ...formData, altitude: e.target.value })}
                  placeholder="e.g. 6,100 ft"
                  className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: PHOTOS */}
        {activeTab === 2 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                Trip Photos
              </h2>
              <p className="text-xs text-gray-500">
                Upload photos from your phone or gallery. The main photo will be shown on the homepage card.
              </p>
            </div>

            {/* Upload Button */}
            <div className="p-6 rounded-2xl border-2 border-dashed border-[#0F3D2E]/30 bg-[#F6F5F0]/40 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center mx-auto">
                <Upload size={22} />
              </div>
              <div>
                <label
                  htmlFor="photo-upload"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-xs cursor-pointer transition-all hover:scale-102"
                >
                  {uploadingImage ? (
                    <>
                      <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                      <span>Uploading Photo...</span>
                    </>
                  ) : (
                    <>
                      <Plus size={16} className="text-[#D4AF37]" strokeWidth={3} />
                      <span>Upload Photo from Phone / PC</span>
                    </>
                  )}
                </label>
                <input
                  id="photo-upload"
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </div>
              <p className="text-[11px] text-gray-500">
                Supports JPG, PNG, WEBP up to 10MB.
              </p>
            </div>

            {/* Selected Photos Grid */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                Photos for this trip ({formData.images.length})
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {formData.images.map((imgUrl, idx) => {
                  const isMain = formData.heroImage === imgUrl;

                  return (
                    <div
                      key={idx}
                      className={`relative rounded-xl overflow-hidden border-2 group aspect-4/3 bg-gray-100 ${
                        isMain ? "border-[#0F3D2E] ring-2 ring-[#0F3D2E]/30" : "border-gray-200"
                      }`}
                    >
                      <Image unoptimized
                        src={imgUrl}
                        alt={`Photo ${idx + 1}`}
                        fill
                        className="object-cover"
                      />

                      {/* Main Badge */}
                      {isMain && (
                        <span className="absolute top-2 left-2 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#0F3D2E] text-[#D4AF37]">
                          Main Photo
                        </span>
                      )}

                      {/* Overlay actions */}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                        {!isMain && (
                          <button
                            type="button"
                            onClick={() => setFormData({ ...formData, heroImage: imgUrl })}
                            className="px-2 py-1 rounded bg-white text-[#0F3D2E] text-[10px] font-bold"
                          >
                            Set Main
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            const newImgs = formData.images.filter((_, i) => i !== idx);
                            setFormData({
                              ...formData,
                              images: newImgs,
                              heroImage: isMain && newImgs.length > 0 ? newImgs[0] : formData.heroImage,
                            });
                          }}
                          className="p-1 rounded bg-rose-600 text-white"
                          title="Remove Photo"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: ABOUT & HIGHLIGHTS */}
        {activeTab === 3 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                About the Trip & Highlights
              </h2>
              <p className="text-xs text-gray-500">
                Write a description that excites travellers and lists the key sights.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1.5">
                Trip Description / Overview
              </label>
              <textarea
                rows={5}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Describe what makes this trip special, the atmosphere, scenery, and overall experience..."
                className="w-full px-4 py-3 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              />
            </div>

            {/* Highlights List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Key Highlights ({formData.highlights.length})
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      highlights: [...formData.highlights, "New scenic highlight"],
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950"
                >
                  <Plus size={14} />
                  <span>Add Highlight</span>
                </button>
              </div>

              {formData.highlights.map((hl, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-400 w-5 text-right">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={hl}
                    onChange={(e) => {
                      const updated = [...formData.highlights];
                      updated[idx] = e.target.value;
                      setFormData({ ...formData, highlights: updated });
                    }}
                    placeholder="e.g. Sunset view from Top Station"
                    className="flex-1 px-3.5 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.highlights.filter((_, i) => i !== idx);
                      setFormData({ ...formData, highlights: updated });
                    }}
                    className="p-2 text-gray-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            {/* SEO & Search Engine Optimization Card */}
            <div className="p-5 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 space-y-4 pt-4">
              <div className="flex items-center gap-2">
                <Search size={16} className="text-[#0F3D2E]" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Search Engine Optimization (SEO)
                </h3>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Custom Page Meta Title
                </label>
                <input
                  type="text"
                  value={formData.metaTitle}
                  onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                  placeholder={`${formData.title || "Tour Package"} | Sanchari Travel`}
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1">
                  Meta Description (For Google Search Snippet)
                </label>
                <textarea
                  rows={2}
                  value={formData.metaDescription}
                  onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                  placeholder="Book this scenic journey with Sanchari. Handcrafted itinerary, experienced trek leaders, and transport included."
                  className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] resize-none"
                />
              </div>

              {/* Google Search Result Preview */}
              <div className="p-3.5 bg-white rounded-xl border border-gray-200 shadow-xs">
                <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">Google Search Preview</p>
                <p className="text-sm font-semibold text-[#1a0dab] truncate hover:underline cursor-pointer">
                  {formData.metaTitle || `${formData.title || "Tour Package"} | Sanchari Travel Experiences`}
                </p>
                <p className="text-xs text-[#006621] truncate font-mono">
                  https://sanchari.in/trips/{formData.slug || "package-slug"}
                </p>
                <p className="text-xs text-[#545454] line-clamp-2 mt-0.5 leading-relaxed">
                  {formData.metaDescription || formData.subtitle || "Curated premium travel experiences across Karnataka, Kerala and beyond. Count memories, not years."}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: ITINERARY */}
        {activeTab === 4 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                  Day-by-Day Itinerary
                </h2>
                <p className="text-xs text-gray-500">
                  Walk travellers through the daily schedule and activities.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  const nextDay = formData.itinerary.length + 1;
                  setFormData({
                    ...formData,
                    itinerary: [
                      ...formData.itinerary,
                      {
                        dayNumber: nextDay,
                        title: `Day ${nextDay} Exploration`,
                        description: "Breakfast, visit local sights, and proceed to the next trail.",
                        meals: "Breakfast, Lunch",
                        stay: "",
                      },
                    ],
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold hover:bg-emerald-100"
              >
                <Plus size={14} />
                <span>Add Day {formData.itinerary.length + 1}</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.itinerary.map((day, idx) => (
                <div
                  key={idx}
                  className="p-4 sm:p-5 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-[#0F3D2E] text-[#D4AF37]">
                      Day {day.dayNumber}
                    </span>
                    {formData.itinerary.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.itinerary
                            .filter((_, i) => i !== idx)
                            .map((d, i) => ({ ...d, dayNumber: i + 1 }));
                          setFormData({ ...formData, itinerary: updated });
                        }}
                        className="text-xs font-bold text-rose-600 hover:underline"
                      >
                        Remove Day
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                      Day Title
                    </label>
                    <input
                      type="text"
                      value={day.title}
                      onChange={(e) => {
                        const updated = [...formData.itinerary];
                        updated[idx].title = e.target.value;
                        setFormData({ ...formData, itinerary: updated });
                      }}
                      placeholder="e.g. Arrival in Munnar & Tent Pitching"
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                      Activities & Schedule
                    </label>
                    <textarea
                      rows={3}
                      value={day.description}
                      onChange={(e) => {
                        const updated = [...formData.itinerary];
                        updated[idx].description = e.target.value;
                        setFormData({ ...formData, itinerary: updated });
                      }}
                      placeholder="What happens on this day? Mention morning wakeup, trek start, sights visited, dinner time..."
                      className="w-full px-3.5 py-2.5 bg-white border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Meals Included
                      </label>
                      <input
                        type="text"
                        value={day.meals || ""}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[idx].meals = e.target.value;
                          setFormData({ ...formData, itinerary: updated });
                        }}
                        placeholder="e.g. Breakfast, Dinner"
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                        Stay / Accommodation
                      </label>
                      <input
                        type="text"
                        value={day.stay || ""}
                        onChange={(e) => {
                          const updated = [...formData.itinerary];
                          updated[idx].stay = e.target.value;
                          setFormData({ ...formData, itinerary: updated });
                        }}
                        placeholder="e.g. Camping under stars"
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs text-[#0F3D2E]"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 5: INCLUSIONS & NOTES */}
        {activeTab === 5 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                Inclusions, What to Carry & Boarding
              </h2>
              <p className="text-xs text-gray-500">
                Clear expectations reduce customer questions and build trust.
              </p>
            </div>

            {/* Inclusions */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-emerald-800">
                  What&apos;s Included (Green checkmarks)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      inclusions: [...formData.inclusions, "Additional inclusion"],
                    })
                  }
                  className="text-xs font-bold text-emerald-800 hover:underline"
                >
                  + Add Inclusion
                </button>
              </div>

              {formData.inclusions.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const updated = [...formData.inclusions];
                      updated[idx] = e.target.value;
                      setFormData({ ...formData, inclusions: updated });
                    }}
                    className="flex-1 px-3.5 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.inclusions.filter((_, i) => i !== idx);
                      setFormData({ ...formData, inclusions: updated });
                    }}
                    className="p-1.5 text-gray-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Exclusions */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-rose-800">
                  What&apos;s NOT Included (Red cross marks)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      exclusions: [...formData.exclusions, "Additional exclusion"],
                    })
                  }
                  className="text-xs font-bold text-rose-800 hover:underline"
                >
                  + Add Exclusion
                </button>
              </div>

              {formData.exclusions.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item}
                    onChange={(e) => {
                      const updated = [...formData.exclusions];
                      updated[idx] = e.target.value;
                      setFormData({ ...formData, exclusions: updated });
                    }}
                    className="flex-1 px-3.5 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.exclusions.filter((_, i) => i !== idx);
                      setFormData({ ...formData, exclusions: updated });
                    }}
                    className="p-1.5 text-gray-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Boarding Points */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Pickup / Boarding Points (Bangalore)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      pickupPoints: [
                        ...formData.pickupPoints,
                        { locationName: "New Pickup Point", pickupTime: "11:00 PM" },
                      ],
                    })
                  }
                  className="text-xs font-bold text-emerald-800 hover:underline"
                >
                  + Add Boarding Point
                </button>
              </div>

              {formData.pickupPoints.map((point, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                  <input
                    type="text"
                    value={point.locationName}
                    onChange={(e) => {
                      const updated = [...formData.pickupPoints];
                      updated[idx].locationName = e.target.value;
                      setFormData({ ...formData, pickupPoints: updated });
                    }}
                    placeholder="Location Name (e.g. Indiranagar)"
                    className="px-3.5 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={point.pickupTime}
                      onChange={(e) => {
                        const updated = [...formData.pickupPoints];
                        updated[idx].pickupTime = e.target.value;
                        setFormData({ ...formData, pickupPoints: updated });
                      }}
                      placeholder="Time (e.g. 10:30 PM)"
                      className="flex-1 px-3.5 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const updated = formData.pickupPoints.filter((_, i) => i !== idx);
                        setFormData({ ...formData, pickupPoints: updated });
                      }}
                      className="p-1.5 text-gray-400 hover:text-rose-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Dropping Points */}
            <div className="space-y-2 pt-3 border-t border-gray-100">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Dropping Points (Return Journey)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({
                      ...formData,
                      droppingPoints: [
                        ...formData.droppingPoints,
                        { locationName: "Silk Board Junction" },
                      ],
                    })
                  }
                  className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                >
                  + Add Dropping Point
                </button>
              </div>

              {formData.droppingPoints.map((point, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-400 w-5 text-right">
                    {idx + 1}.
                  </span>
                  <input
                    type="text"
                    value={point.locationName}
                    onChange={(e) => {
                      const updated = [...formData.droppingPoints];
                      updated[idx].locationName = e.target.value;
                      setFormData({ ...formData, droppingPoints: updated });
                    }}
                    placeholder="Dropping Location (e.g. Silk Board Junction, Indiranagar, Majestic)"
                    className="flex-1 px-3.5 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const updated = formData.droppingPoints.filter((_, i) => i !== idx);
                      setFormData({ ...formData, droppingPoints: updated });
                    }}
                    className="p-1.5 text-gray-400 hover:text-rose-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 6: REVIEW & PUBLISH */}
        {activeTab === 6 && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div>
              <h2 className="text-lg font-serif font-bold text-[#0F3D2E]">
                Review & Confirm
              </h2>
              <p className="text-xs text-gray-500">
                Here is how your trip card will look on the live website.
              </p>
            </div>

            {/* Preview Card */}
            <div className="max-w-sm mx-auto bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
              <div className="relative h-44 w-full bg-gray-100">
                <Image unoptimized
                  src={formData.heroImage || "/images/destinations/dest-munnar.jpg"}
                  alt={formData.title || "Preview"}
                  fill
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
                <span className="absolute top-3 left-3 text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-[#0F3D2E]">
                  {formData.categoryName}
                </span>
                <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                  <div>
                    <div className="text-[11px] font-medium text-gray-200">
                      {formData.durationDays} Days / {formData.durationNights} Nights
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-xl font-bold font-serif text-white">
                        ₹{formData.price.toLocaleString("en-IN")}
                      </span>
                      {formData.originalPrice && formData.originalPrice > formData.price && (
                        <span className="text-xs text-gray-300 line-through">
                          ₹{formData.originalPrice.toLocaleString("en-IN")}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <h3 className="text-base font-bold text-[#0F3D2E] leading-snug">
                  {formData.title || "Untitled Trip"}
                </h3>
                <p className="text-xs text-gray-500 line-clamp-2">
                  {formData.subtitle || "Scenic adventure package by SANCHARI."}
                </p>
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>Destination: {formData.destinationName || "Not set"}</span>
                  <span className="font-semibold text-emerald-700">Ready</span>
                </div>
              </div>
            </div>

            {/* Big Action Buttons */}
            <div className="pt-4 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => handleSubmit(false)}
                disabled={isSaving}
                className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-white border border-gray-300 hover:bg-gray-100 text-[#0F3D2E] text-xs sm:text-sm font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                Save as Draft (Hidden from Website)
              </button>

              <button
                type="button"
                onClick={() => handleSubmit(true)}
                disabled={isSaving}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs sm:text-sm font-bold shadow-lg transition-all hover:scale-102 disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={18} className="animate-spin text-[#D4AF37]" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={18} className="text-[#D4AF37]" />
                    <span>Publish to Website Now 🚀</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Wizard Bottom Navigation (Previous / Next buttons) */}
        <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setActiveTab((prev) => Math.max(0, prev - 1))}
            disabled={activeTab === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft size={14} />
            <span>Previous Step</span>
          </button>

          {activeTab < tabs.length - 1 ? (
            <button
              type="button"
              onClick={() => setActiveTab((prev) => Math.min(tabs.length - 1, prev + 1))}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F3D2E] text-white text-xs font-bold hover:bg-[#16513d] transition-all hover:translate-x-0.5"
            >
              <span>Next: {tabs[activeTab + 1].label.split(". ")[1]}</span>
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={isSaving}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <span>Publish Now</span>
              <Check size={14} strokeWidth={3} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
