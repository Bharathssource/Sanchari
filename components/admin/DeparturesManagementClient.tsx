"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  CalendarDays,
  Plus,
  Filter,
  Trash2,
  Check,
  Loader2,
  Users,
  X,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface DepartureItem {
  id: string;
  tripId: string;
  startDate: string;
  endDate: string;
  totalSeats: number;
  availableSeats: number;
  priceOverride?: number | null;
  status: "SCHEDULED" | "FILLING_FAST" | "SOLD_OUT" | "CANCELLED" | "COMPLETED";
  trip: {
    id: string;
    title: string;
    slug: string;
    duration?: string;
    basePrice: number;
    images?: Array<{ imageUrl: string }>;
  };
}

interface TripOption {
  id: string;
  title: string;
  price: number;
}

export default function DeparturesManagementClient() {
  const searchParams = useSearchParams();
  const filterTripId = searchParams.get("tripId");
  const actionParam = searchParams.get("action");

  const [departures, setDepartures] = useState<DepartureItem[]>([]);
  const [trips, setTrips] = useState<TripOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTripId, setSelectedTripId] = useState<string>(filterTripId || "ALL");
  const [isAddModalOpen, setIsAddModalOpen] = useState(actionParam === "new");
  const [isSaving, setIsSaving] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  // New Departure Form State
  const [newDeparture, setNewDeparture] = useState({
    tripId: filterTripId || "",
    startDate: "",
    endDate: "",
    totalSeats: 20,
    availableSeats: 20,
    price: 0,
    status: "SCHEDULED" as DepartureItem["status"],
  });

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [depRes, tripsRes] = await Promise.all([
        fetch("/api/v1/admin/departures"),
        fetch("/api/v1/admin/trips"),
      ]);

      const depData = await depRes.json();
      const tripsData = await tripsRes.json();

      if (depData.departures) {
        setDepartures(depData.departures);
      }
      if (tripsData.trips) {
        setTrips(
          tripsData.trips.map((t: { id: string; title: string; price?: number; basePrice?: number }) => ({
            id: t.id,
            title: t.title,
            price: t.price || t.basePrice || 0,
          }))
        );
        if (!newDeparture.tripId && tripsData.trips.length > 0) {
          setNewDeparture((prev) => ({
            ...prev,
            tripId: tripsData.trips[0].id,
            price: tripsData.trips[0].price || tripsData.trips[0].basePrice,
          }));
        }
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load departures.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update Status
  const handleStatusChange = async (id: string, newStatus: DepartureItem["status"]) => {
    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/departures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setDepartures((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status: newStatus } : d))
        );
        showToast("Departure status updated! ✅", "success");
      } else {
        showToast("Failed to update status.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Adjust Seats
  const handleSeatsChange = async (id: string, newAvailable: number) => {
    if (newAvailable < 0) return;
    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/departures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availableSeats: newAvailable }),
      });

      if (res.ok) {
        setDepartures((prev) =>
          prev.map((d) => (d.id === id ? { ...d, availableSeats: newAvailable } : d))
        );
        showToast("Seats updated!", "success");
      }
    } catch (err) {
      showToast("Failed to update seats.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Delete Departure
  const handleDelete = async (id: string, tripName: string, date: string) => {
    if (!confirm(`Delete departure for "${tripName}" on ${new Date(date).toLocaleDateString()}?`)) return;

    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/departures/${id}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setDepartures((prev) => prev.filter((d) => d.id !== id));
        showToast("Departure batch removed.", "info");
      } else {
        showToast("Failed to delete departure.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Create Departure Batch
  const handleCreateDeparture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeparture.tripId || !newDeparture.startDate || !newDeparture.endDate) {
      showToast("Please choose a trip and select start and end dates.", "error");
      return;
    }

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/departures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newDeparture),
      });

      const data = await res.json();
      if (res.ok && data.departure) {
        showToast("🎉 New departure date added successfully!", "success");
        setIsAddModalOpen(false);
        fetchData();
      } else {
        showToast(data.error || "Failed to add departure date.", "error");
      }
    } catch (err) {
      showToast("Network error creating departure.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredDepartures = departures.filter((d) => {
    if (selectedTripId === "ALL") return true;
    return d.tripId === selectedTripId;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Schedule & Seats
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {departures.length} Total Batches
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Trip Departure Dates
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Set upcoming trek dates, manage seat availability, or mark batches as Filling Fast / Sold Out.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-[#0F3D2E] hover:bg-[#16513d] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 active:scale-98 shrink-0 cursor-pointer"
        >
          <Plus size={18} className="text-[#D4AF37]" strokeWidth={3} />
          <span>Add Departure Date</span>
        </button>
      </div>

      {/* Filter by Trip */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-gray-600 shrink-0">
          <Filter size={15} />
          <span>Filter by Trip:</span>
        </div>
        <select
          value={selectedTripId}
          onChange={(e) => setSelectedTripId(e.target.value)}
          className="flex-1 px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
        >
          <option value="ALL">Show all trips ({departures.length} batches)</option>
          {trips.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        {selectedTripId !== "ALL" && (
          <button
            onClick={() => setSelectedTripId("ALL")}
            className="text-xs font-bold text-[#0F3D2E] hover:underline shrink-0"
          >
            Show All
          </button>
        )}
      </div>

      {/* Departures List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading departure dates...</p>
        </div>
      ) : filteredDepartures.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <CalendarDays size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No upcoming departure dates</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              Add upcoming batch dates so travellers can view departures and book their slots on your website.
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F3D2E] text-white hover:bg-[#16513d] transition-colors"
          >
            + Add First Departure Date
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredDepartures.map((dep) => {
            const isActing = actionLoadingId === dep.id;
            const sDate = new Date(dep.startDate);
            const eDate = new Date(dep.endDate);
            const isPast = eDate < new Date();
            const heroUrl =
              dep.trip.images?.[0]?.imageUrl || "/images/destinations/dest-munnar.jpg";
            const price = dep.priceOverride ?? dep.trip.basePrice;

            return (
              <div
                key={dep.id}
                className={`p-4 sm:p-5 rounded-2xl bg-white border transition-all duration-150 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-xs hover:border-[#0F3D2E]/30 ${
                  isActing ? "opacity-60 pointer-events-none" : ""
                } ${isPast ? "bg-gray-50/70 border-gray-200" : "border-gray-200"}`}
              >
                {/* Trip Info & Dates */}
                <div className="flex items-start gap-4 min-w-0">
                  <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-gray-100 shrink-0">
                    <Image
                      src={heroUrl}
                      alt={dep.trip.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#0F3D2E] line-clamp-1">
                        {dep.trip.title}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-sm font-bold text-[#0F3D2E]">
                      <CalendarDays size={16} className="text-[#D4AF37]" />
                      <span>
                        {sDate.toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                        })}{" "}
                        &ndash;{" "}
                        {eDate.toLocaleDateString("en-IN", {
                          weekday: "short",
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>Price: ₹{price.toLocaleString("en-IN")}</span>
                      {isPast && (
                        <span className="text-gray-400 font-semibold">(Completed Date)</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Seats & Status Controls */}
                <div className="flex flex-wrap items-center justify-between lg:justify-end gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-gray-100">
                  {/* Seat Adjuster */}
                  <div className="flex items-center gap-2 bg-[#F6F5F0] px-3 py-1.5 rounded-xl">
                    <Users size={15} className="text-gray-500" />
                    <span className="text-xs font-semibold text-gray-600">Seats:</span>
                    <button
                      type="button"
                      onClick={() => handleSeatsChange(dep.id, dep.availableSeats - 1)}
                      className="w-6 h-6 rounded-md bg-white text-[#0F3D2E] font-black hover:bg-gray-100 shadow-2xs flex items-center justify-center text-xs cursor-pointer"
                    >
                      -
                    </button>
                    <span className="text-xs font-black text-[#0F3D2E] px-1">
                      {dep.availableSeats} / {dep.totalSeats}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleSeatsChange(dep.id, dep.availableSeats + 1)}
                      className="w-6 h-6 rounded-md bg-white text-[#0F3D2E] font-black hover:bg-gray-100 shadow-2xs flex items-center justify-center text-xs cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Status Dropdown */}
                  <select
                    value={dep.status}
                    onChange={(e) =>
                      handleStatusChange(dep.id, e.target.value as DepartureItem["status"])
                    }
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      dep.status === "SCHEDULED"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : dep.status === "FILLING_FAST"
                        ? "bg-amber-50 text-amber-800 border-amber-300"
                        : dep.status === "SOLD_OUT"
                        ? "bg-rose-50 text-rose-800 border-rose-300"
                        : "bg-gray-100 text-gray-700 border-gray-300"
                    }`}
                  >
                    <option value="SCHEDULED">🟢 Available</option>
                    <option value="FILLING_FAST">🟡 Filling Fast</option>
                    <option value="SOLD_OUT">🔴 Sold Out</option>
                    <option value="CANCELLED">⚪ Cancelled</option>
                  </select>

                  {/* Delete button */}
                  <button
                    type="button"
                    onClick={() => handleDelete(dep.id, dep.trip.title, dep.startDate)}
                    className="p-2 rounded-xl text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="Remove Batch"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Departure Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <h2 className="text-xl font-serif font-black text-[#0F3D2E]">
                    Add Departure Batch
                  </h2>
                  <p className="text-xs text-gray-500">
                    Schedule an upcoming date for bookings
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateDeparture} className="space-y-4 mt-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Select Trip *
                </label>
                <select
                  value={newDeparture.tripId}
                  onChange={(e) => {
                    const chosen = trips.find((t) => t.id === e.target.value);
                    setNewDeparture({
                      ...newDeparture,
                      tripId: e.target.value,
                      price: chosen ? chosen.price : newDeparture.price,
                    });
                  }}
                  required
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                >
                  <option value="">-- Choose a Trip --</option>
                  {trips.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} (₹{t.price})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={newDeparture.startDate}
                    onChange={(e) =>
                      setNewDeparture({ ...newDeparture, startDate: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={newDeparture.endDate}
                    onChange={(e) =>
                      setNewDeparture({ ...newDeparture, endDate: e.target.value })
                    }
                    required
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Total Seats
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newDeparture.totalSeats}
                    onChange={(e) => {
                      const val = parseInt(e.target.value) || 20;
                      setNewDeparture({
                        ...newDeparture,
                        totalSeats: val,
                        availableSeats: val,
                      });
                    }}
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                    Price per Person (₹)
                  </label>
                  <input
                    type="number"
                    min="100"
                    step="50"
                    value={newDeparture.price}
                    onChange={(e) =>
                      setNewDeparture({
                        ...newDeparture,
                        price: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1">
                  Initial Status
                </label>
                <select
                  value={newDeparture.status}
                  onChange={(e) =>
                    setNewDeparture({
                      ...newDeparture,
                      status: e.target.value as DepartureItem["status"],
                    })
                  }
                  className="w-full px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E]"
                >
                  <option value="SCHEDULED">🟢 Available for Bookings</option>
                  <option value="FILLING_FAST">🟡 Filling Fast</option>
                  <option value="SOLD_OUT">🔴 Sold Out</option>
                </select>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin text-[#D4AF37]" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check size={16} className="text-[#D4AF37]" strokeWidth={3} />
                      <span>Add Departure Date</span>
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
