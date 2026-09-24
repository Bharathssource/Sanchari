"use client";

import { useState, useEffect } from "react";
import {
  Ticket,
  Search,
  Users,
  Calendar,
  IndianRupee,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  X,
  ExternalLink,
  MapPin,
  Phone,
  Loader2,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface Passenger {
  id: string;
  fullName: string;
  age: number;
  gender: string;
  phone: string;
  email?: string | null;
  emergencyContact?: string | null;
}

interface BookingRecord {
  id: string;
  bookingRef: string;
  totalPassengers: number;
  totalAmount: number;
  status: "CONFIRMED" | "CANCELLED" | "COMPLETED";
  paymentStatus: "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";
  paymentMethod?: string | null;
  createdAt: string;
  user?: {
    id: string;
    fullName: string;
    phone?: string | null;
  };
  departure?: {
    startDate: string;
    endDate: string;
    trip?: {
      title: string;
      slug: string;
      location?: string | null;
    };
  };
  pickupPoint?: {
    locationName: string;
    pickupTime?: string | null;
  };
  passengers?: Passenger[];
}

export default function BookingsManagementClient() {
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [activePassengerBooking, setActivePassengerBooking] = useState<BookingRecord | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  const fetchBookings = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/bookings");
      const data = await res.json();
      if (data.bookings) {
        setBookings(data.bookings);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load bookings.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleUpdateStatus = async (
    id: string,
    status: BookingRecord["status"],
    paymentStatus?: BookingRecord["paymentStatus"]
  ) => {
    setActionLoadingId(id);
    try {
      const res = await csrfFetch("/api/v1/admin/bookings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status, paymentStatus }),
      });

      if (res.ok) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === id
              ? {
                  ...b,
                  status,
                  ...(paymentStatus ? { paymentStatus } : {}),
                }
              : b
          )
        );
        showToast("Booking updated! ✅", "success");
      } else {
        showToast("Failed to update booking.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const exportToCsv = () => {
    if (bookings.length === 0) {
      showToast("No bookings to export.", "info");
      return;
    }

    const headers = [
      "Booking Ref",
      "Customer Name",
      "Customer Phone",
      "Trip Title",
      "Travel Start Date",
      "Passengers Count",
      "Total Amount (INR)",
      "Booking Status",
      "Payment Status",
      "Booking Date",
    ];

    const escapeCell = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = bookings.map((b) => [
      escapeCell(b.bookingRef),
      escapeCell(b.user?.fullName || "Guest Traveller"),
      escapeCell(b.user?.phone || "N/A"),
      escapeCell(b.departure?.trip?.title || "Tour Package"),
      escapeCell(b.departure?.startDate ? b.departure.startDate.split("T")[0] : "N/A"),
      escapeCell(b.totalPassengers),
      escapeCell(b.totalAmount),
      escapeCell(b.status),
      escapeCell(b.paymentStatus),
      escapeCell(b.createdAt.split("T")[0]),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `sanchari-bookings-${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Bookings exported to CSV! 📥", "success");
  };

  const filtered = bookings.filter((b) => {
    const matchesSearch =
      b.bookingRef.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Boolean(b.user?.fullName?.toLowerCase().includes(searchQuery.toLowerCase())) ||
      Boolean(b.departure?.trip?.title?.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      selectedStatus === "ALL" ? true : b.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = bookings
    .filter((b) => b.status === "CONFIRMED" || b.status === "COMPLETED")
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Reservations Management
            </span>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {bookings.length} Bookings
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Trip Bookings & Reservations
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Inspect confirmed bookings, review passenger rosters, and manage payment & trip completion statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={exportToCsv}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-xs font-bold text-[#0F3D2E] hover:bg-gray-50 shadow-xs transition-colors cursor-pointer shrink-0"
        >
          <Download size={14} className="text-[#D4AF37]" />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Total Bookings
          </span>
          <p className="text-2xl font-serif font-black text-[#0F3D2E] mt-1">
            {bookings.length}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
          <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
            Confirmed
          </span>
          <p className="text-2xl font-serif font-black text-emerald-700 mt-1">
            {bookings.filter((b) => b.status === "CONFIRMED").length}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            Completed
          </span>
          <p className="text-2xl font-serif font-black text-gray-700 mt-1">
            {bookings.filter((b) => b.status === "COMPLETED").length}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
          <span className="text-[10px] font-bold text-[#D4AF37] uppercase tracking-wider">
            Confirmed Revenue
          </span>
          <p className="text-2xl font-serif font-black text-[#0F3D2E] mt-1">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            placeholder="Search by customer name, booking reference (e.g. SANCHARI-123), or trip title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] placeholder-gray-400 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {(["ALL", "CONFIRMED", "COMPLETED", "CANCELLED"] as const).map((st) => (
            <button
              type="button"
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-colors cursor-pointer ${
                selectedStatus === st
                  ? "bg-[#0F3D2E] text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table / Cards */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading reservations...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <Ticket size={40} className="mx-auto text-gray-400" />
          <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">No Bookings Found</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            Online bookings will appear here when travellers reserve seats. Most trips are currently booked via direct WhatsApp & phone inquiries.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-2xl p-5 border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              {/* Left Column: Reference & Customer */}
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold text-[#0F3D2E] px-2 py-0.5 rounded-md bg-[#F6F5F0]">
                    {b.bookingRef}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      b.status === "CONFIRMED"
                        ? "bg-emerald-100 text-emerald-800"
                        : b.status === "COMPLETED"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-rose-100 text-rose-800"
                    }`}
                  >
                    {b.status}
                  </span>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      b.paymentStatus === "SUCCESS"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    Payment: {b.paymentStatus}
                  </span>
                </div>

                <h3 className="text-sm sm:text-base font-bold text-[#0F3D2E]">
                  {b.departure?.trip?.title || "Tour Package"}
                </h3>

                <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                  <span>👤 {b.user?.fullName || "Guest"}</span>
                  {b.user?.phone && <span>📞 {b.user.phone}</span>}
                  <span>
                    📅{" "}
                    {b.departure?.startDate
                      ? new Date(b.departure.startDate).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })
                      : "Date TBD"}
                  </span>
                  <span>👥 {b.totalPassengers} Passengers</span>
                  <span className="font-bold text-[#0F3D2E]">
                    ₹{b.totalAmount.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>

              {/* Right Column: Actions */}
              <div className="flex items-center gap-2 shrink-0 self-end lg:self-auto">
                <button
                  type="button"
                  onClick={() => setActivePassengerBooking(b)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-[#0F3D2E] shadow-2xs transition-colors cursor-pointer"
                >
                  <Users size={13} className="text-[#D4AF37]" />
                  <span>View Passengers ({b.passengers?.length || b.totalPassengers})</span>
                </button>

                {b.status !== "CONFIRMED" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(b.id, "CONFIRMED", "SUCCESS")}
                    disabled={actionLoadingId === b.id}
                    className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer"
                    title="Confirm Booking"
                  >
                    <CheckCircle2 size={15} />
                  </button>
                )}

                {b.status !== "CANCELLED" && (
                  <button
                    type="button"
                    onClick={() => handleUpdateStatus(b.id, "CANCELLED")}
                    disabled={actionLoadingId === b.id}
                    className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 transition-colors cursor-pointer"
                    title="Cancel Booking"
                  >
                    <XCircle size={15} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Passengers Roster Modal */}
      {activePassengerBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  Passenger Manifest
                </span>
                <h3 className="text-xl font-serif font-black text-[#0F3D2E]">
                  {activePassengerBooking.bookingRef}
                </h3>
              </div>
              <button
                onClick={() => setActivePassengerBooking(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-4 mt-5">
              <div className="p-3.5 rounded-2xl bg-[#F6F5F0] text-xs space-y-1">
                <p className="font-bold text-[#0F3D2E]">
                  {activePassengerBooking.departure?.trip?.title}
                </p>
                {activePassengerBooking.pickupPoint && (
                  <p className="text-gray-600">
                    Pickup: {activePassengerBooking.pickupPoint.locationName} (
                    {activePassengerBooking.pickupPoint.pickupTime})
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                  Traveller Details ({activePassengerBooking.passengers?.length || 0})
                </span>

                {activePassengerBooking.passengers &&
                activePassengerBooking.passengers.length > 0 ? (
                  activePassengerBooking.passengers.map((p, idx) => (
                    <div
                      key={p.id || idx}
                      className="p-3 rounded-xl border border-gray-200 text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between font-bold text-[#0F3D2E]">
                        <span>
                          {idx + 1}. {p.fullName}
                        </span>
                        <span className="text-gray-500 font-normal">
                          {p.age} yrs • {p.gender}
                        </span>
                      </div>
                      {p.phone && <p className="text-gray-500">Phone: {p.phone}</p>}
                      {p.emergencyContact && (
                        <p className="text-amber-700 text-[11px]">
                          Emergency Contact: {p.emergencyContact}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400 italic">
                    No individual passenger roster recorded for this reservation.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
