"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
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
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";
import {
  isUuid,
  mapDbTripToCatalogueOption,
  MAX_DEPARTURE_SEATS,
  MAX_PRICE_OVERRIDE,
  TripCatalogueOption,
} from "@/lib/validations/departure";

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

interface DeparturesManagementClientProps {
  initialTrips?: TripCatalogueOption[];
  initialTripsError?: string | null;
}

interface NewDepartureFormState {
  tripId: string;
  startDate: string;
  endDate: string;
  totalSeatsInput: string;
  priceInput: string;
  status: DepartureItem["status"];
}

interface DepartureFieldErrors {
  tripId?: string;
  startDate?: string;
  endDate?: string;
  totalSeats?: string;
  price?: string;
}

function isValidYmdString(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10);
  const day = Number.parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

function parseStrictWholeNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!/^-?\d+$/.test(trimmed)) return null;
  const parsed = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(parsed) ? parsed : null;
}

function resolveDefaultTrip(
  availableTrips: TripCatalogueOption[],
  preferredId?: string | null
): TripCatalogueOption | undefined {
  if (availableTrips.length === 0) return undefined;
  if (preferredId && preferredId !== "ALL") {
    const matched = availableTrips.find((t) => t.id === preferredId);
    if (matched) return matched;
  }
  return availableTrips[0];
}

function createInitialFormState(
  availableTrips: TripCatalogueOption[],
  preferredTripId?: string | null
): NewDepartureFormState {
  const defaultTrip = resolveDefaultTrip(availableTrips, preferredTripId);
  return {
    tripId: defaultTrip?.id || "",
    startDate: "",
    endDate: "",
    totalSeatsInput: "20",
    priceInput: defaultTrip ? String(defaultTrip.price) : "",
    status: "SCHEDULED",
  };
}

export default function DeparturesManagementClient({
  initialTrips,
  initialTripsError = null,
}: DeparturesManagementClientProps) {
  const searchParams = useSearchParams();
  const filterTripId = searchParams.get("tripId");
  const actionParam = searchParams.get("action");

  const safeInitialTrips = (initialTrips || []).filter((t) => isUuid(t.id));
  const shouldShowInitialLoader =
    initialTrips === undefined ||
    (safeInitialTrips.length === 0 && Boolean(initialTripsError));

  const [departures, setDepartures] = useState<DepartureItem[]>([]);
  const [trips, setTrips] = useState<TripCatalogueOption[]>(safeInitialTrips);
  const [isLoading, setIsLoading] = useState(true);
  const [isTripsLoading, setIsTripsLoading] = useState(shouldShowInitialLoader);
  const [tripsError, setTripsError] = useState<string | null>(
    shouldShowInitialLoader ? null : initialTripsError
  );
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState<string>(
    filterTripId && safeInitialTrips.some((t) => t.id === filterTripId)
      ? filterTripId
      : "ALL"
  );
  const [isAddModalOpen, setIsAddModalOpen] = useState(actionParam === "new");
  const [isSaving, setIsSaving] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<DepartureFieldErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  const { showToast } = useAdminToast();
  const showToastRef = useRef(showToast);
  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const tripsRef = useRef<TripCatalogueOption[]>(safeInitialTrips);
  useEffect(() => {
    tripsRef.current = trips;
  }, [trips]);

  const tripSelectRef = useRef<HTMLSelectElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);
  const wasModalOpenRef = useRef(false);

  // New Departure Form State
  const [newDeparture, setNewDeparture] = useState<NewDepartureFormState>(() =>
    createInitialFormState(safeInitialTrips, filterTripId)
  );

  const fetchData = useCallback(
    async (showTripsLoader: boolean = false) => {
      try {
        setIsLoading(true);
        if (showTripsLoader) {
          setIsTripsLoading(true);
        }
        const [depRes, tripsRes] = await Promise.all([
          fetch("/api/v1/admin/departures"),
          fetch("/api/v1/admin/trips?status=published"),
        ]);

        const depData = await depRes.json().catch(() => null);
        const tripsData = await tripsRes.json().catch(() => null);

        if (depRes.status === 401 || tripsRes.status === 401) {
          setIsSessionExpired(true);
          const message =
            tripsData?.error ||
            depData?.error ||
            "Your admin session has expired. Please sign in again.";
          setTripsError(message);
          showToastRef.current(message, "error");
          return;
        }

        setIsSessionExpired(false);

        if (!depRes.ok) {
          showToastRef.current(depData?.error || "Could not load departures.", "error");
        } else if (Array.isArray(depData?.departures)) {
          setDepartures(depData.departures);
        }

        const hasExistingTrips = tripsRef.current.length > 0;

        if (!tripsRes.ok) {
          const message =
            tripsData?.error || "Could not load trips from the database.";
          if (hasExistingTrips && !showTripsLoader) {
            setTripsError(null);
            showToastRef.current(
              "Could not refresh trip catalogue; showing loaded trips.",
              "info"
            );
          } else {
            setTrips([]);
            setTripsError(message);
            showToastRef.current(message, "error");
          }
        } else if (tripsData?.source === "static_fallback") {
          const message =
            "Database connection is unavailable. Departure batches can only reference real trips stored in PostgreSQL.";
          if (hasExistingTrips && !showTripsLoader) {
            setTripsError(null);
            showToastRef.current(
              "Database refresh unavailable; showing loaded trips.",
              "info"
            );
          } else {
            setTrips([]);
            setTripsError(message);
          }
        } else if (Array.isArray(tripsData?.trips)) {
          const dbTrips: TripCatalogueOption[] = tripsData.trips
            .filter((t: { id?: unknown }) => isUuid(t.id))
            .map(
              (t: {
                id: string;
                slug: string;
                title: string;
                duration?: string | null;
                price?: number | null;
                basePrice?: number;
              }) =>
                mapDbTripToCatalogueOption({
                  id: t.id,
                  slug: t.slug || "",
                  title: t.title,
                  duration: t.duration,
                  price: t.price,
                  basePrice: t.basePrice ?? t.price ?? 0,
                })
            );

          setTrips(dbTrips);
          setTripsError(null);

          if (filterTripId && dbTrips.some((t) => t.id === filterTripId)) {
            setSelectedTripId((prev) => (prev === "ALL" ? filterTripId : prev));
          }

          setNewDeparture((prev) => {
            const existingChoice = dbTrips.find((t) => t.id === prev.tripId);
            if (existingChoice) {
              return prev.priceInput.trim().length > 0
                ? prev
                : { ...prev, priceInput: String(existingChoice.price) };
            }
            const defaultTrip = resolveDefaultTrip(dbTrips, filterTripId);
            return {
              ...prev,
              tripId: defaultTrip?.id || "",
              priceInput: defaultTrip ? String(defaultTrip.price) : "",
            };
          });
        } else if (!hasExistingTrips || showTripsLoader) {
          setTrips([]);
          setTripsError("Unexpected response while loading trip catalogue.");
        }
      } catch (err) {
        console.error(err);
        const hasExistingTrips = tripsRef.current.length > 0;
        const message = "Network error loading departures or trip catalogue.";
        if (hasExistingTrips && !showTripsLoader) {
          showToastRef.current(
            "Network error refreshing catalogue; showing loaded trips.",
            "info"
          );
        } else {
          setTripsError(message);
          showToastRef.current(message, "error");
        }
      } finally {
        setIsLoading(false);
        setIsTripsLoading(false);
      }
    },
    [filterTripId]
  );

  useEffect(() => {
    fetchData(shouldShowInitialLoader);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchData]);

  // Focus management for modal open/close accessibility
  useEffect(() => {
    if (isAddModalOpen) {
      wasModalOpenRef.current = true;
      const rafId = window.requestAnimationFrame(() => {
        if (tripSelectRef.current && !tripSelectRef.current.disabled) {
          tripSelectRef.current.focus();
        } else {
          closeButtonRef.current?.focus();
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }
    if (wasModalOpenRef.current) {
      wasModalOpenRef.current = false;
      const prev = lastFocusedElementRef.current;
      if (prev && prev.isConnected) {
        prev.focus();
      }
      lastFocusedElementRef.current = null;
    }
  }, [isAddModalOpen]);

  // Escape key dismissal while preventing accidental closure during submission
  useEffect(() => {
    if (!isAddModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) {
        setIsAddModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isAddModalOpen, isSaving]);

  const openAddModal = () => {
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      lastFocusedElementRef.current = document.activeElement;
    }
    const preferredTripId =
      selectedTripId !== "ALL" ? selectedTripId : filterTripId;
    setNewDeparture(createInitialFormState(trips, preferredTripId));
    setFieldErrors({});
    setSubmitError(null);
    setIsAddModalOpen(true);
  };

  const closeAddModal = () => {
    if (isSaving) return;
    setIsAddModalOpen(false);
  };

  // Update Status
  const handleStatusChange = async (id: string, newStatus: DepartureItem["status"]) => {
    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/departures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setIsSessionExpired(true);
        showToast(data?.error || "Session expired. Please sign in again.", "error");
        return;
      }

      if (res.ok) {
        setDepartures((prev) =>
          prev.map((d) => (d.id === id ? { ...d, status: newStatus } : d))
        );
        showToast("Departure status updated! ✅", "success");
      } else {
        showToast(data?.error || "Failed to update status.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Adjust Seats
  const handleSeatsChange = async (
    id: string,
    newAvailable: number,
    totalSeats: number
  ) => {
    if (newAvailable < 0 || newAvailable > totalSeats) return;
    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/departures/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ availableSeats: newAvailable }),
      });
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setIsSessionExpired(true);
        showToast(data?.error || "Session expired. Please sign in again.", "error");
        return;
      }

      if (res.ok) {
        setDepartures((prev) =>
          prev.map((d) => (d.id === id ? { ...d, availableSeats: newAvailable } : d))
        );
        showToast("Seats updated!", "success");
      } else {
        showToast(data?.error || "Failed to update seats.", "error");
      }
    } catch {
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
      const data = await res.json().catch(() => null);

      if (res.status === 401) {
        setIsSessionExpired(true);
        showToast(data?.error || "Session expired. Please sign in again.", "error");
        return;
      }

      if (res.ok) {
        setDepartures((prev) => prev.filter((d) => d.id !== id));
        showToast("Departure batch removed.", "info");
      } else {
        showToast(data?.error || "Failed to delete departure.", "error");
      }
    } catch {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // Create Departure Batch
  const handleCreateDeparture = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const errors: DepartureFieldErrors = {};

    if (trips.length === 0 || !isUuid(newDeparture.tripId)) {
      errors.tripId = "Please select a valid trip from the database catalogue.";
    }

    const chosenTrip = trips.find((t) => t.id === newDeparture.tripId);
    if (!errors.tripId && !chosenTrip) {
      errors.tripId = "Selected trip is not available in the catalogue.";
    }

    if (!newDeparture.startDate) {
      errors.startDate = "Start date is required.";
    } else if (!isValidYmdString(newDeparture.startDate)) {
      errors.startDate = "Enter a valid calendar start date.";
    }

    if (!newDeparture.endDate) {
      errors.endDate = "End date is required.";
    } else if (!isValidYmdString(newDeparture.endDate)) {
      errors.endDate = "Enter a valid calendar end date.";
    } else if (
      !errors.startDate &&
      newDeparture.endDate < newDeparture.startDate
    ) {
      errors.endDate = "End date cannot be earlier than start date.";
    }

    const parsedSeats = parseStrictWholeNumber(newDeparture.totalSeatsInput);
    if (
      parsedSeats === null ||
      parsedSeats < 1 ||
      parsedSeats > MAX_DEPARTURE_SEATS
    ) {
      errors.totalSeats = `Total seats must be a whole number between 1 and ${MAX_DEPARTURE_SEATS.toLocaleString("en-IN")}.`;
    }

    const parsedPrice = parseStrictWholeNumber(newDeparture.priceInput);
    if (
      parsedPrice === null ||
      parsedPrice < 100 ||
      parsedPrice > MAX_PRICE_OVERRIDE
    ) {
      errors.price = `Price per person must be a whole number between ₹100 and ₹${MAX_PRICE_OVERRIDE.toLocaleString("en-IN")}.`;
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstError = Object.values(errors)[0];
      if (firstError) {
        showToast(firstError, "error");
      }
      return;
    }

    setFieldErrors({});
    if (!chosenTrip || parsedSeats === null || parsedPrice === null) return;

    const priceOverride =
      parsedPrice !== chosenTrip.basePrice ? parsedPrice : null;
    const availableSeats =
      newDeparture.status === "SOLD_OUT" ? 0 : parsedSeats;

    setIsSaving(true);
    try {
      const res = await csrfFetch("/api/v1/admin/departures", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: chosenTrip.id,
          startDate: newDeparture.startDate,
          endDate: newDeparture.endDate,
          totalSeats: parsedSeats,
          availableSeats,
          priceOverride,
          status: newDeparture.status,
        }),
      });

      const data = await res.json().catch(() => null);
      if (res.status === 401) {
        setIsSessionExpired(true);
        const msg =
          data?.error || "Your admin session has expired. Please sign in again.";
        setSubmitError(msg);
        showToast(msg, "error");
        return;
      }

      if (res.ok && data?.departure) {
        showToast("🎉 New departure date added successfully!", "success");
        setIsAddModalOpen(false);
        fetchData(false);
      } else {
        const msg = data?.error || "Failed to add departure date.";
        setSubmitError(msg);
        showToast(msg, "error");
      }
    } catch {
      const msg = "Network error creating departure.";
      setSubmitError(msg);
      showToast(msg, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const filteredDepartures = departures.filter((d) => {
    if (selectedTripId === "ALL") return true;
    return d.tripId === selectedTripId;
  });

  const selectedModalTrip = trips.find((t) => t.id === newDeparture.tripId);
  const parsedModalPrice = parseStrictWholeNumber(newDeparture.priceInput);
  const canSubmitNewDeparture =
    !isSaving &&
    !isTripsLoading &&
    !isSessionExpired &&
    trips.length > 0 &&
    isUuid(newDeparture.tripId);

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
          onClick={openAddModal}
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
          disabled={isTripsLoading}
          aria-label="Filter departures by trip"
          className="flex-1 px-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] disabled:opacity-60"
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
            type="button"
            onClick={() => setSelectedTripId("ALL")}
            className="text-xs font-bold text-[#0F3D2E] hover:underline shrink-0"
          >
            Show All
          </button>
        )}
      </div>

      {/* Catalogue Status Notice (Session Expired, Error, or Unseeded DB) */}
      {isSessionExpired && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Admin session expired</p>
              <p className="text-rose-800 mt-0.5">
                {tripsError || "Your administrator session has expired. Please sign in again to manage departure batches."}
              </p>
            </div>
          </div>
          <Link
            href="/admin/login?redirect=/admin/departures"
            className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-[#0F3D2E] text-white font-bold hover:bg-[#16513d] transition-colors shrink-0"
          >
            Sign In Again
          </Link>
        </div>
      )}

      {!isTripsLoading && !isSessionExpired && tripsError && (
        <div
          role="alert"
          className="bg-rose-50 border border-rose-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-rose-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Could not load trip catalogue from database</p>
              <p className="text-rose-800 mt-0.5">{tripsError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => fetchData(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-rose-200 font-bold text-rose-800 hover:bg-rose-100 transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw size={13} />
            <span>Retry</span>
          </button>
        </div>
      )}

      {!isTripsLoading && !isSessionExpired && !tripsError && trips.length === 0 && (
        <div
          role="status"
          className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-amber-900"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle size={18} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Database trip catalogue needs seeding</p>
              <p className="text-amber-800 mt-0.5">
                No active, published Trip records exist in PostgreSQL yet. Seed the database catalogue or publish an active trip before scheduling departure batches.
              </p>
            </div>
          </div>
          <Link
            href="/admin/trips"
            className="inline-flex items-center justify-center px-3.5 py-2 rounded-xl bg-[#0F3D2E] text-white font-bold hover:bg-[#16513d] transition-colors shrink-0"
          >
            Manage Trips
          </Link>
        </div>
      )}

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
            type="button"
            onClick={openAddModal}
            className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F3D2E] text-white hover:bg-[#16513d] transition-colors cursor-pointer"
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
                      {dep.priceOverride !== null &&
                        dep.priceOverride !== undefined &&
                        dep.priceOverride !== dep.trip.basePrice && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 font-semibold text-[11px]">
                            Custom Batch Price
                          </span>
                        )}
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
                      onClick={() =>
                        handleSeatsChange(
                          dep.id,
                          dep.availableSeats - 1,
                          dep.totalSeats
                        )
                      }
                      disabled={dep.availableSeats <= 0}
                      className="w-6 h-6 rounded-md bg-white text-[#0F3D2E] font-black hover:bg-gray-100 shadow-2xs flex items-center justify-center text-xs cursor-pointer disabled:opacity-40"
                    >
                      -
                    </button>
                    <span className="text-xs font-black text-[#0F3D2E] px-1">
                      {dep.availableSeats} / {dep.totalSeats}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleSeatsChange(
                          dep.id,
                          dep.availableSeats + 1,
                          dep.totalSeats
                        )
                      }
                      disabled={dep.availableSeats >= dep.totalSeats}
                      className="w-6 h-6 rounded-md bg-white text-[#0F3D2E] font-black hover:bg-gray-100 shadow-2xs flex items-center justify-center text-xs cursor-pointer disabled:opacity-40"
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
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-departure-modal-title"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150"
        >
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] flex items-center justify-center">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <h2
                    id="add-departure-modal-title"
                    className="text-xl font-serif font-black text-[#0F3D2E]"
                  >
                    Add Departure Batch
                  </h2>
                  <p className="text-xs text-gray-500">
                    Schedule an upcoming date for bookings
                  </p>
                </div>
              </div>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeAddModal}
                disabled={isSaving}
                aria-label="Close modal"
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 disabled:opacity-40"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleCreateDeparture}
              noValidate
              className="space-y-4 mt-5"
            >
              {isSessionExpired && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-center justify-between gap-2"
                >
                  <span>Your admin session expired. Please sign in again.</span>
                  <Link
                    href="/admin/login?redirect=/admin/departures"
                    className="font-bold underline shrink-0"
                  >
                    Sign In Again
                  </Link>
                </div>
              )}

              {submitError && !isSessionExpired && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium"
                >
                  {submitError}
                </div>
              )}

              <div>
                <label
                  htmlFor="departure-trip-select"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                >
                  Select Trip *
                </label>
                <select
                  ref={tripSelectRef}
                  id="departure-trip-select"
                  value={newDeparture.tripId}
                  onChange={(e) => {
                    const chosen = trips.find((t) => t.id === e.target.value);
                    setFieldErrors((prev) => ({ ...prev, tripId: undefined }));
                    setSubmitError(null);
                    setNewDeparture((prev) => ({
                      ...prev,
                      tripId: e.target.value,
                      priceInput: chosen ? String(chosen.price) : "",
                    }));
                  }}
                  disabled={isTripsLoading || isSessionExpired || trips.length === 0}
                  aria-invalid={Boolean(fieldErrors.tripId)}
                  className={`w-full px-4 py-2.5 bg-[#F6F5F0]/60 border rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] disabled:opacity-60 ${
                    fieldErrors.tripId ? "border-rose-400" : "border-gray-200"
                  }`}
                >
                  {isTripsLoading ? (
                    <option value="">Loading trips from catalogue...</option>
                  ) : isSessionExpired ? (
                    <option value="">Session expired — please sign in again</option>
                  ) : tripsError && trips.length === 0 ? (
                    <option value="">Unable to load trips</option>
                  ) : trips.length === 0 ? (
                    <option value="">No eligible trips available in database</option>
                  ) : (
                    <>
                      <option value="">-- Choose a Trip --</option>
                      {trips.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title} (₹{t.price.toLocaleString("en-IN")})
                        </option>
                      ))}
                    </>
                  )}
                </select>
                {fieldErrors.tripId && (
                  <p role="alert" className="text-[11px] text-rose-700 font-medium mt-1">
                    {fieldErrors.tripId}
                  </p>
                )}

                {!isTripsLoading && !isSessionExpired && tripsError && trips.length === 0 && (
                  <div className="mt-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center justify-between gap-2">
                    <span>{tripsError}</span>
                    <button
                      type="button"
                      onClick={() => fetchData(true)}
                      className="font-bold underline shrink-0 cursor-pointer"
                    >
                      Retry
                    </button>
                  </div>
                )}

                {!isTripsLoading && !isSessionExpired && !tripsError && trips.length === 0 && (
                  <div className="mt-2 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
                    <p className="font-bold">Database catalogue needs seeding</p>
                    <p>
                      No active, published Trip records were found in PostgreSQL. Run the database seed or publish an existing trip in{" "}
                      <Link href="/admin/trips" className="underline font-bold">
                        Trips Management
                      </Link>{" "}
                      before adding a departure batch.
                    </p>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="departure-start-date"
                    className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                  >
                    Start Date *
                  </label>
                  <input
                    id="departure-start-date"
                    type="date"
                    value={newDeparture.startDate}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({
                        ...prev,
                        startDate: undefined,
                        endDate: undefined,
                      }));
                      setSubmitError(null);
                      setNewDeparture((prev) => ({
                        ...prev,
                        startDate: e.target.value,
                      }));
                    }}
                    aria-invalid={Boolean(fieldErrors.startDate)}
                    className={`w-full px-4 py-2.5 bg-[#F6F5F0]/60 border rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] ${
                      fieldErrors.startDate ? "border-rose-400" : "border-gray-200"
                    }`}
                  />
                  {fieldErrors.startDate && (
                    <p role="alert" className="text-[11px] text-rose-700 font-medium mt-1">
                      {fieldErrors.startDate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="departure-end-date"
                    className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                  >
                    End Date *
                  </label>
                  <input
                    id="departure-end-date"
                    type="date"
                    value={newDeparture.endDate}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, endDate: undefined }));
                      setSubmitError(null);
                      setNewDeparture((prev) => ({
                        ...prev,
                        endDate: e.target.value,
                      }));
                    }}
                    aria-invalid={Boolean(fieldErrors.endDate)}
                    className={`w-full px-4 py-2.5 bg-[#F6F5F0]/60 border rounded-xl text-xs sm:text-sm text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E] ${
                      fieldErrors.endDate ? "border-rose-400" : "border-gray-200"
                    }`}
                  />
                  {fieldErrors.endDate && (
                    <p role="alert" className="text-[11px] text-rose-700 font-medium mt-1">
                      {fieldErrors.endDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="departure-total-seats"
                    className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                  >
                    Total Seats
                  </label>
                  <input
                    id="departure-total-seats"
                    type="number"
                    min="1"
                    max={MAX_DEPARTURE_SEATS}
                    step="1"
                    value={newDeparture.totalSeatsInput}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, totalSeats: undefined }));
                      setSubmitError(null);
                      setNewDeparture((prev) => ({
                        ...prev,
                        totalSeatsInput: e.target.value,
                      }));
                    }}
                    aria-invalid={Boolean(fieldErrors.totalSeats)}
                    className={`w-full px-4 py-2.5 bg-[#F6F5F0]/60 border rounded-xl text-xs sm:text-sm text-[#0F3D2E] ${
                      fieldErrors.totalSeats ? "border-rose-400" : "border-gray-200"
                    }`}
                  />
                  {fieldErrors.totalSeats && (
                    <p role="alert" className="text-[11px] text-rose-700 font-medium mt-1">
                      {fieldErrors.totalSeats}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="departure-price-per-person"
                    className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                  >
                    Price per Person (₹)
                  </label>
                  <input
                    id="departure-price-per-person"
                    type="number"
                    min="100"
                    max={MAX_PRICE_OVERRIDE}
                    step="1"
                    value={newDeparture.priceInput}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, price: undefined }));
                      setSubmitError(null);
                      setNewDeparture((prev) => ({
                        ...prev,
                        priceInput: e.target.value,
                      }));
                    }}
                    aria-invalid={Boolean(fieldErrors.price)}
                    className={`w-full px-4 py-2.5 bg-[#F6F5F0]/60 border rounded-xl text-xs sm:text-sm text-[#0F3D2E] ${
                      fieldErrors.price ? "border-rose-400" : "border-gray-200"
                    }`}
                  />
                  {fieldErrors.price && (
                    <p role="alert" className="text-[11px] text-rose-700 font-medium mt-1">
                      {fieldErrors.price}
                    </p>
                  )}
                  {!fieldErrors.price &&
                    selectedModalTrip &&
                    parsedModalPrice !== null &&
                    parsedModalPrice >= 100 &&
                    parsedModalPrice !== selectedModalTrip.basePrice && (
                      <p className="text-[11px] text-amber-700 font-medium mt-1">
                        Custom batch price override (Trip default: ₹
                        {selectedModalTrip.basePrice.toLocaleString("en-IN")})
                      </p>
                    )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="departure-initial-status"
                  className="block text-xs font-bold uppercase tracking-wider text-[#0F3D2E] mb-1"
                >
                  Initial Status
                </label>
                <select
                  id="departure-initial-status"
                  value={newDeparture.status}
                  onChange={(e) =>
                    setNewDeparture((prev) => ({
                      ...prev,
                      status: e.target.value as DepartureItem["status"],
                    }))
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
                  onClick={closeAddModal}
                  disabled={isSaving}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-gray-500 hover:bg-gray-100 cursor-pointer disabled:opacity-40"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitNewDeparture}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-md disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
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
