"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Compass,
  Plus,
  Search,
  ExternalLink,
  Edit,
  Copy,
  CalendarDays,
  Trash2,
  CheckCircle,
  EyeOff,
  Eye,
  Loader2,
  AlertCircle,
  Filter,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface TripItem {
  id: string;
  title: string;
  slug: string;
  subtitle?: string | null;
  heroImage?: string | null;
  basePrice?: number;
  price?: number;
  originalPrice?: number | null;
  duration?: string;
  durationDays?: number;
  durationNights?: number;
  isPublished: boolean;
  isActive: boolean;
  destination?: { name: string } | null;
  category?: { id?: string; name?: string; title?: string } | null;
  images?: Array<{ imageUrl: string; isHero?: boolean; sortOrder?: number }>;
  departures?: Array<{ id: string; startDate: string; status: string }>;
  _count?: {
    departures: number;
    enquiries: number;
  };
}

export default function TripsManagementClient() {
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  const fetchTrips = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/trips");
      const data = await res.json();
      if (data.trips) {
        setTrips(data.trips);
      }
    } catch (err) {
      console.error("Failed to load trips:", err);
      showToast("Could not load trips. Please refresh.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  // 1-Tap Toggle Live / Hidden
  const togglePublish = async (trip: TripItem) => {
    const newStatus = !trip.isPublished;
    setActionLoadingId(trip.id);

    try {
      const res = await csrfFetch(`/api/v1/admin/trips/${trip.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: newStatus }),
      });

      if (res.ok) {
        setTrips((prev) =>
          prev.map((t) => (t.id === trip.id ? { ...t, isPublished: newStatus } : t))
        );
        showToast(
          newStatus
            ? `"${trip.title}" is now LIVE on the website! 🟢`
            : `"${trip.title}" is now HIDDEN (Draft). ⚪`,
          "success"
        );
      } else {
        showToast("Failed to update status. Please try again.", "error");
      }
    } catch (err) {
      showToast("Network error. Please try again.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // 1-Tap Duplicate Trip
  const handleDuplicate = async (trip: TripItem) => {
    if (!confirm(`Do you want to make a copy of "${trip.title}"?`)) return;

    setActionLoadingId(trip.id);
    try {
      const res = await csrfFetch(`/api/v1/admin/trips/${trip.id}/duplicate`, {
        method: "POST",
      });
      const data = await res.json();

      if (res.ok && data.trip) {
        showToast(`Created copy: "${data.trip.title}" as Draft! 📋`, "success");
        fetchTrips();
      } else {
        showToast(data.error || "Failed to duplicate trip.", "error");
      }
    } catch (err) {
      showToast("Network error creating copy.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Move to Trash Bin
  const handleMoveToTrash = async (trip: TripItem) => {
    const confirmed = confirm(
      `Move "${trip.title}" to the Trash Bin?\n\nDon't worry, you can easily restore it from the Trash Bin anytime.`
    );
    if (!confirmed) return;

    setActionLoadingId(trip.id);
    try {
      const res = await csrfFetch(`/api/v1/admin/trips/${trip.id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setTrips((prev) => prev.filter((t) => t.id !== trip.id));
        showToast(`Moved "${trip.title}" to Trash Bin. You can restore it anytime. 🗑️`, "info");
      } else {
        showToast("Failed to move to trash.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Get distinct categories
  const categories = Array.from(
    new Set(trips.map((t) => t.category?.title || t.category?.name).filter(Boolean))
  ) as string[];

  // Filter trips
  const filteredTrips = trips.filter((trip) => {
    const matchesSearch =
      trip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (trip.destination?.name &&
        trip.destination.name.toLowerCase().includes(searchQuery.toLowerCase()));

    const tripCat = trip.category?.title || trip.category?.name;
    const matchesCategory =
      selectedCategory === "ALL" || tripCat === selectedCategory;

    const matchesStatus =
      selectedStatus === "ALL"
        ? true
        : selectedStatus === "LIVE"
        ? trip.isPublished
        : !trip.isPublished;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Top Header & New Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Catalogue Management
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {trips.length} Total Trips
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Trips & Tour Packages
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage your packages, change prices, update photos, or add upcoming departure dates.
          </p>
        </div>

        <Link
          href="/admin/trips/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 active:scale-98 shrink-0"
        >
          <Plus size={18} className="text-[#D4AF37]" strokeWidth={3} />
          <span>Add New Trip</span>
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search input */}
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by trip name or destination (e.g. Munnar, Gokarna)..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F6F5F0] rounded-xl text-xs font-semibold shrink-0">
            <button
              onClick={() => setSelectedStatus("ALL")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedStatus === "ALL"
                  ? "bg-white text-[#0F3D2E] shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setSelectedStatus("LIVE")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedStatus === "LIVE"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              🟢 Live ({trips.filter((t) => t.isPublished).length})
            </button>
            <button
              onClick={() => setSelectedStatus("DRAFT")}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                selectedStatus === "DRAFT"
                  ? "bg-gray-700 text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              ⚪ Draft ({trips.filter((t) => !t.isPublished).length})
            </button>
          </div>
        </div>

        {/* Category Pills Filter */}
        {categories.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pt-1 pb-1 text-xs">
            <span className="text-gray-400 font-medium shrink-0 flex items-center gap-1">
              <Filter size={13} />
              <span>Category:</span>
            </span>
            <button
              onClick={() => setSelectedCategory("ALL")}
              className={`px-3 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                selectedCategory === "ALL"
                  ? "bg-[#0F3D2E] text-white font-bold"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              All Categories
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg shrink-0 transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#0F3D2E] text-white font-bold"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Trips Grid */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading your trips...</p>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Compass size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No trips found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              {searchQuery
                ? `No trips match "${searchQuery}". Try searching with a different name or destination.`
                : "There are no trips matching the selected filters."}
            </p>
          </div>
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("ALL");
                setSelectedStatus("ALL");
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[#0F3D2E] bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredTrips.map((trip) => {
            const isActing = actionLoadingId === trip.id;
            const heroUrl =
              trip.images?.find((img) => img.isHero)?.imageUrl ||
              trip.images?.[0]?.imageUrl ||
              trip.heroImage ||
              "/images/destinations/dest-munnar.jpg";

            const departuresCount =
              trip._count?.departures ?? (trip.departures?.length || 0);

            const displayPrice = trip.price ?? trip.basePrice ?? 0;
            const durationLabel =
              trip.duration ||
              `${trip.durationDays || 2} Days / ${trip.durationNights || 1} Nights`;

            return (
              <div
                key={trip.id}
                className={`bg-white rounded-2xl border transition-all duration-150 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md ${
                  trip.isPublished
                    ? "border-gray-200 hover:border-[#0F3D2E]/40"
                    : "border-dashed border-gray-300 bg-gray-50/50"
                } ${isActing ? "opacity-60 pointer-events-none" : ""}`}
              >
                {/* Trip Card Top Header with Image */}
                <div>
                  <div className="relative h-44 w-full bg-gray-100 overflow-hidden">
                    <Image
                      src={heroUrl}
                      alt={trip.title}
                      fill
                      unoptimized
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

                    {/* Top Status & Category Badges */}
                    <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/90 text-[#0F3D2E] backdrop-blur-xs shadow-xs">
                        {trip.category?.title || trip.category?.name || "Tour"}
                      </span>

                      {/* Live Toggle Pill */}
                      <button
                        type="button"
                        onClick={() => togglePublish(trip)}
                        title={trip.isPublished ? "Click to Hide from website" : "Click to Publish to website"}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold transition-all shadow-xs cursor-pointer ${
                          trip.isPublished
                            ? "bg-emerald-600 text-white hover:bg-emerald-700"
                            : "bg-gray-800 text-gray-200 hover:bg-black"
                        }`}
                      >
                        {trip.isPublished ? (
                          <>
                            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                            <span>Live</span>
                          </>
                        ) : (
                          <>
                            <EyeOff size={12} />
                            <span>Draft</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Bottom Image Info: Price & Duration */}
                    <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between text-white">
                      <div>
                        <div className="text-[11px] font-medium text-gray-200">
                          {durationLabel}
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold font-serif text-white">
                            ₹{displayPrice.toLocaleString("en-IN")}
                          </span>
                          {trip.originalPrice && trip.originalPrice > displayPrice && (
                            <span className="text-xs text-gray-300 line-through">
                              ₹{trip.originalPrice.toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Departures badge */}
                      <Link
                        href={`/admin/departures?tripId=${trip.id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold bg-white/20 hover:bg-white/30 backdrop-blur-xs px-2.5 py-1 rounded-lg text-white transition-colors"
                      >
                        <CalendarDays size={13} />
                        <span>{departuresCount} {departuresCount === 1 ? "batch" : "batches"}</span>
                      </Link>
                    </div>
                  </div>

                  {/* Trip Details Body */}
                  <div className="p-4 space-y-2">
                    <h3 className="text-base font-bold text-[#0F3D2E] leading-snug line-clamp-1">
                      {trip.title}
                    </h3>
                    <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                      {trip.subtitle || `Scenic getaway to ${trip.destination?.name || "South India"} with full guide & transport.`}
                    </p>
                  </div>
                </div>

                {/* Card Action Buttons (Human-friendly) */}
                <div className="p-3 bg-[#FBFBFA] border-t border-gray-100 flex items-center justify-between gap-1 text-xs">
                  {/* Left Actions: Edit & Dates */}
                  <div className="flex items-center gap-1">
                    <Link
                      href={`/admin/trips/${trip.id}/edit`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-gray-200 hover:border-[#0F3D2E] text-[#0F3D2E] font-bold shadow-xs transition-colors"
                    >
                      <Edit size={13} />
                      <span>Edit</span>
                    </Link>

                    <Link
                      href={`/admin/departures?tripId=${trip.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl hover:bg-gray-200 text-gray-700 font-medium transition-colors"
                      title="Manage Batch Dates"
                    >
                      <CalendarDays size={14} />
                      <span className="hidden sm:inline">Dates</span>
                    </Link>

                    <Link
                      href={`/package/${trip.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-xl hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-colors"
                      title="View on Live Website"
                    >
                      <ExternalLink size={14} />
                    </Link>
                  </div>

                  {/* Right Actions: Duplicate & Trash */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleDuplicate(trip)}
                      className="p-2 rounded-xl hover:bg-gray-200 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
                      title="Make a Copy (Duplicate)"
                    >
                      <Copy size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleMoveToTrash(trip)}
                      className="p-2 rounded-xl hover:bg-rose-50 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                      title="Move to Trash Bin"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
