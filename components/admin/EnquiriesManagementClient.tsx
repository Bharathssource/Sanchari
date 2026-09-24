"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import {
  MessageSquare,
  Phone,
  Mail,
  Search,
  Calendar,
  Users,
  CheckCircle2,
  Clock,
  Archive,
  ArrowRight,
  Loader2,
  Filter,
  Download,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface EnquiryItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  message?: string | null;
  status: "NEW" | "CONTACTED" | "BOOKED" | "CONVERTED" | "CLOSED";
  numGuests?: number | null;
  preferredDate?: string | null;
  createdAt: string;
  trip?: {
    id: string;
    title: string;
    heroImage?: string | null;
    price: number;
  } | null;
}

export default function EnquiriesManagementClient() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { showToast } = useAdminToast();

  const fetchEnquiries = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/enquiries");
      const data = await res.json();
      if (data.enquiries) {
        setEnquiries(data.enquiries);
      }
    } catch (err) {
      console.error(err);
      showToast("Failed to load enquiries.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const handleStatusChange = async (id: string, newStatus: EnquiryItem["status"]) => {
    setActionLoadingId(id);
    try {
      const res = await csrfFetch(`/api/v1/admin/enquiries/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        setEnquiries((prev) =>
          prev.map((e) => (e.id === id ? { ...e, status: newStatus } : e))
        );
        showToast("Enquiry updated! ✅", "success");
      } else {
        showToast("Failed to update status.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const newCount = enquiries.filter((e) => e.status === "NEW").length;
  const contactedCount = enquiries.filter((e) => e.status === "CONTACTED").length;
  const bookedCount = enquiries.filter((e) => e.status === "BOOKED" || (e.status as string) === "CONVERTED").length;

  const filteredEnquiries = enquiries.filter((enq) => {
    const matchesSearch =
      enq.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      enq.phone.includes(searchQuery) ||
      (enq.trip?.title && enq.trip.title.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      selectedStatus === "ALL"
        ? true
        : selectedStatus === "BOOKED" || selectedStatus === "CONVERTED"
        ? enq.status === "BOOKED" || (enq.status as string) === "CONVERTED"
        : enq.status === selectedStatus;

    return matchesSearch && matchesStatus;
  });

  const exportToCsv = () => {
    if (filteredEnquiries.length === 0) {
      showToast("No enquiries to export.", "info");
      return;
    }

    const headers = [
      "ID",
      "Full Name",
      "Phone Number",
      "Email Address",
      "Trip Package",
      "Travel Date",
      "Guests Count",
      "Notes / Request",
      "Pipeline Status",
      "Submitted At",
    ];

    const escapeCell = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredEnquiries.map((e) => [
      escapeCell(e.id),
      escapeCell(e.name),
      escapeCell(e.phone),
      escapeCell(e.email),
      escapeCell(e.trip?.title || "General Enquiry"),
      escapeCell(e.preferredDate || "Not Specified"),
      escapeCell(e.numGuests || 1),
      escapeCell(e.message || ""),
      escapeCell(e.status),
      escapeCell(e.createdAt),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `sanchari-enquiries-${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Enquiries exported to CSV successfully! 📥", "success");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Customer Leads
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {enquiries.length} Total
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Customer Inquiries & Leads
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Tap the WhatsApp button on any customer to start a chat on your phone instantly.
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

      {/* Tabs / Filters */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          {/* Search bar */}
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by customer name, phone, or trip title..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>

          {/* Status Tab buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-[#F6F5F0] rounded-xl text-xs font-semibold overflow-x-auto shrink-0">
            <button
              onClick={() => setSelectedStatus("ALL")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedStatus === "ALL"
                  ? "bg-white text-[#0F3D2E] shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              All ({enquiries.length})
            </button>
            <button
              onClick={() => setSelectedStatus("NEW")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedStatus === "NEW"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              🟢 New ({newCount})
            </button>
            <button
              onClick={() => setSelectedStatus("CONTACTED")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedStatus === "CONTACTED"
                  ? "bg-amber-600 text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              🟡 Contacted ({contactedCount})
            </button>
            <button
              onClick={() => setSelectedStatus("BOOKED")}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                selectedStatus === "BOOKED" || selectedStatus === "CONVERTED"
                  ? "bg-[#0F3D2E] text-white shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              ⭐ Booked ({bookedCount})
            </button>
          </div>
        </div>
      </div>

      {/* Enquiries Grid */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading enquiries...</p>
        </div>
      ) : filteredEnquiries.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <MessageSquare size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No enquiries found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              When travellers fill out an enquiry form or request a quote on your website, they appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredEnquiries.map((enq) => {
            const isActing = actionLoadingId === enq.id;
            const cleanPhone = enq.phone.replace(/[^0-9]/g, "");
            const formattedPhone = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
            const tripTitle = enq.trip?.title || "your travel package";
            const whatsappText = `Hi ${enq.name}, thank you for contacting SANCHARI regarding ${tripTitle}! How can I assist you with departure dates and details?`;
            const whatsappUrl = `https://wa.me/${formattedPhone}?text=${encodeURIComponent(whatsappText)}`;

            const isNew = enq.status === "NEW";

            return (
              <div
                key={enq.id}
                className={`bg-white rounded-2xl border transition-all p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-[#0F3D2E]/30 ${
                  isNew
                    ? "border-emerald-300 ring-1 ring-emerald-400/30 bg-emerald-50/10"
                    : "border-gray-200"
                } ${isActing ? "opacity-60 pointer-events-none" : ""}`}
              >
                <div className="space-y-3">
                  {/* Top Customer Info & Status Pill */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#0F3D2E]">
                          {enq.name}
                        </h3>
                        {isNew && (
                          <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500 text-white animate-pulse">
                            NEW
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">
                        {enq.phone}
                      </p>
                    </div>

                    {/* Status Dropdown */}
                    <select
                      value={enq.status}
                      onChange={(e) =>
                        handleStatusChange(enq.id, e.target.value as EnquiryItem["status"])
                      }
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold border transition-colors ${
                        enq.status === "NEW"
                          ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                          : enq.status === "CONTACTED"
                          ? "bg-amber-100 text-amber-800 border-amber-300"
                          : enq.status === "BOOKED" || (enq.status as string) === "CONVERTED"
                          ? "bg-emerald-700 text-white border-emerald-800"
                          : "bg-gray-100 text-gray-700 border-gray-300"
                      }`}
                    >
                      <option value="NEW">🟢 New</option>
                      <option value="CONTACTED">🟡 Contacted</option>
                      <option value="BOOKED">⭐ Booked</option>
                      <option value="CLOSED">⚪ Closed</option>
                    </select>
                  </div>

                  {/* Trip Details */}
                  {enq.trip && (
                    <div className="p-3 rounded-xl bg-[#F6F5F0]/70 border border-gray-200/80 flex items-center gap-3">
                      <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-gray-200 shrink-0">
                        <Image unoptimized
                          src={enq.trip.heroImage || "/images/destinations/dest-munnar.jpg"}
                          alt={enq.trip.title}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#D4AF37] uppercase">
                          Interested In
                        </span>
                        <h4 className="text-xs font-bold text-[#0F3D2E] truncate">
                          {enq.trip.title}
                        </h4>
                        <span className="text-[11px] text-gray-500">
                          ₹{enq.trip.price.toLocaleString("en-IN")} / person
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Customer Message */}
                  {enq.message && (
                    <div className="p-3 rounded-xl bg-gray-50 border border-gray-100 text-xs text-gray-700 italic">
                      &ldquo;{enq.message}&rdquo;
                    </div>
                  )}

                  {/* Extra Details: Guests & Date */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 pt-1">
                    {enq.numGuests && (
                      <span className="inline-flex items-center gap-1">
                        <Users size={13} className="text-[#0F3D2E]" />
                        <span>{enq.numGuests} Guests</span>
                      </span>
                    )}
                    {enq.preferredDate && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar size={13} className="text-[#0F3D2E]" />
                        <span>Date: {new Date(enq.preferredDate).toLocaleDateString()}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] text-gray-400">
                      <Clock size={12} />
                      <span>
                        {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </span>
                  </div>
                </div>

                {/* Big Action Buttons (1-Tap WhatsApp, Call, Email) */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold shadow-xs transition-transform active:scale-98"
                  >
                    <MessageSquare size={16} />
                    <span>WhatsApp Chat</span>
                  </a>

                  <a
                    href={`tel:${enq.phone}`}
                    className="p-2.5 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors"
                    title="Call Customer"
                  >
                    <Phone size={16} />
                  </a>

                  {enq.email && (
                    <a
                      href={`mailto:${enq.email}?subject=SANCHARI Trip Enquiry - ${encodeURIComponent(tripTitle)}`}
                      className="p-2.5 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors"
                      title="Send Email"
                    >
                      <Mail size={16} />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
