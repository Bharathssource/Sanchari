"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Search,
  Phone,
  Mail,
  MessageSquare,
  Compass,
  Calendar,
  Loader2,
  ExternalLink,
  Download,
  X,
  Plus,
  Clock,
  Send,
  Ticket,
} from "lucide-react";
import { useAdminToast } from "./AdminToast";
import { csrfFetch } from "@/lib/csrf-client";

interface CustomerItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalEnquiries: number;
  totalBookings: number;
  lastContactDate?: string;
  recentTrip?: string;
}

interface CustomerBookingItem {
  id: string;
  bookingCode?: string;
  tripTitle?: string;
  bookingDate?: string;
  status: string;
  totalAmount?: number;
}

interface CustomerEnquiryItem {
  id: string;
  tripTitle?: string;
  status: string;
  travelDate?: string;
  travelers?: number;
  notes?: string;
}

interface CustomerDetail {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  bookings: CustomerBookingItem[];
  enquiries: CustomerEnquiryItem[];
}

interface CustomerNote {
  id: string;
  customerId: string;
  adminName: string;
  note: string;
  createdAt: string;
}

export default function CustomersManagementClient() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Customer Detail Modal State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerDetail, setCustomerDetail] = useState<CustomerDetail | null>(null);
  const [customerNotes, setCustomerNotes] = useState<CustomerNote[]>([]);
  const [newNoteText, setNewNoteText] = useState("");
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [isSavingNote, setIsSavingNote] = useState(false);

  const { showToast } = useAdminToast();

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const res = await fetch("/api/v1/admin/customers");
      const data = await res.json();
      if (data.customers) {
        setCustomers(data.customers);
      }
    } catch (err) {
      console.error(err);
      showToast("Could not load customers.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Load customer detail & notes when selected
  useEffect(() => {
    if (!selectedCustomerId) {
      setCustomerDetail(null);
      setCustomerNotes([]);
      return;
    }

    const loadDetail = async () => {
      setIsDetailLoading(true);
      try {
        const [detailRes, notesRes] = await Promise.all([
          fetch(`/api/v1/admin/customers/${selectedCustomerId}`),
          fetch(`/api/v1/admin/customers/${selectedCustomerId}/notes`),
        ]);

        const detailData = await detailRes.json();
        const notesData = await notesRes.json();

        if (detailData?.customer) {
          setCustomerDetail(detailData.customer);
        }
        if (notesData?.notes) {
          setCustomerNotes(notesData.notes);
        }
      } catch (err) {
        console.error(err);
        showToast("Could not load customer details.", "error");
      } finally {
        setIsDetailLoading(false);
      }
    };

    loadDetail();
  }, [selectedCustomerId]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !newNoteText.trim()) return;

    setIsSavingNote(true);
    try {
      const res = await csrfFetch(`/api/v1/admin/customers/${selectedCustomerId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: newNoteText.trim() }),
      });

      const data = await res.json();
      if (res.ok && data.note) {
        setCustomerNotes([data.note, ...customerNotes]);
        setNewNoteText("");
        showToast("Internal note recorded! 📝", "success");
      } else {
        showToast("Failed to save note.", "error");
      }
    } catch (err) {
      showToast("Network error.", "error");
    } finally {
      setIsSavingNote(false);
    }
  };

  // CSV Export for Customers
  const exportToCsv = () => {
    if (customers.length === 0) {
      showToast("No customers available to export.", "info");
      return;
    }

    const headers = [
      "Customer ID",
      "Full Name",
      "Phone Number",
      "Email Address",
      "Total Enquiries",
      "Total Bookings",
      "Last Contact Date",
      "Recent Trip",
    ];

    const escapeCell = (val: string | number | undefined | null) => {
      if (val === undefined || val === null) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = customers.map((c) => [
      escapeCell(c.id),
      escapeCell(c.name),
      escapeCell(c.phone),
      escapeCell(c.email),
      escapeCell(c.totalEnquiries),
      escapeCell(c.totalBookings),
      escapeCell(c.lastContactDate || "N/A"),
      escapeCell(c.recentTrip || "N/A"),
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `sanchari-customers-${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Customers directory exported to CSV! 📥", "success");
  };

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Boolean(c.phone && c.phone.includes(searchQuery)) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-6 border border-[#0F3D2E]/10 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Traveller Directory
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {customers.length} People
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight mt-1">
            Customers & Leads
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Browse travellers who have enquired or booked with Sanchari, manage private internal staff notes, and contact directly.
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

      {/* Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-[#0F3D2E]/10 shadow-xs">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by customer name, phone number, or email..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#F6F5F0]/60 border border-gray-200 rounded-xl text-xs sm:text-sm text-[#0F3D2E] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
          />
        </div>
      </div>

      {/* Customers List */}
      {isLoading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 flex flex-col items-center justify-center gap-3">
          <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
          <p className="text-sm text-gray-500 font-medium">Loading travellers...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-3">
          <Users size={40} className="mx-auto text-gray-400" />
          <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">No Travellers Found</h3>
          <p className="text-xs sm:text-sm text-gray-500 max-w-sm mx-auto">
            Try adjusting your search criteria or check back once new enquiries are submitted.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((customer) => {
            const cleanPhone = customer.phone?.replace(/[^0-9]/g, "") || "";
            const whatsappUrl = cleanPhone
              ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                  `Hello ${customer.name}, thank you for your interest in Sanchari travel experiences! How may we assist you today?`
                )}`
              : null;

            return (
              <div
                key={customer.id}
                onClick={() => setSelectedCustomerId(customer.id)}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between space-y-4 cursor-pointer group"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-serif font-black text-[#0F3D2E] group-hover:text-[#16513d] transition-colors">
                        {customer.name}
                      </h3>
                      {customer.recentTrip && (
                        <p className="text-xs font-semibold text-[#D4AF37] mt-0.5 truncate">
                          Interest: {customer.recentTrip}
                        </p>
                      )}
                    </div>

                    <div className="w-9 h-9 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center font-bold text-xs shrink-0">
                      {customer.name.charAt(0).toUpperCase()}
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1.5 mt-3 text-xs text-gray-600">
                    {customer.phone && (
                      <div className="flex items-center gap-2">
                        <Phone size={13} className="text-gray-400 shrink-0" />
                        <span className="font-mono">{customer.phone}</span>
                      </div>
                    )}
                    {customer.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{customer.email}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Stats & Actions */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[11px] text-gray-500 font-medium">
                    <span className="px-2 py-0.5 rounded-md bg-gray-100 font-semibold text-gray-700">
                      {customer.totalEnquiries} Enq
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 font-semibold">
                      {customer.totalBookings} Bkg
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {whatsappUrl && (
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                        title="Open WhatsApp"
                      >
                        <MessageSquare size={14} />
                      </a>
                    )}
                    {customer.phone && (
                      <a
                        href={`tel:${customer.phone}`}
                        className="p-2 rounded-xl bg-[#F6F5F0] text-[#0F3D2E] hover:bg-gray-200 transition-colors"
                        title="Call Customer"
                      >
                        <Phone size={14} />
                      </a>
                    )}
                    {customer.email && (
                      <a
                        href={`mailto:${customer.email}`}
                        className="p-2 rounded-xl bg-[#F6F5F0] text-[#0F3D2E] hover:bg-gray-200 transition-colors"
                        title="Email Customer"
                      >
                        <Mail size={14} />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Customer Detail & Notes Modal */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-gray-100">
              <div>
                <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
                  Customer Profile
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
                  {customerDetail?.name || "Traveller Profile"}
                </h2>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                  {customerDetail?.phone && <span>📞 {customerDetail.phone}</span>}
                  {customerDetail?.email && <span>✉️ {customerDetail.email}</span>}
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomerId(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {isDetailLoading ? (
              <div className="p-12 text-center flex flex-col items-center justify-center gap-2">
                <Loader2 size={24} className="animate-spin text-[#0F3D2E]" />
                <span className="text-xs text-gray-400">Loading history...</span>
              </div>
            ) : (
              <div className="space-y-6 mt-5">
                {/* 1-Tap Quick Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pb-2 border-b border-gray-100">
                  {customerDetail?.phone && (
                    <>
                      <a
                        href={`https://wa.me/${customerDetail.phone.replace(/[^0-9]/g, "")}?text=${encodeURIComponent(
                          `Hello ${customerDetail.name}, thank you for contacting Sanchari! How can we help you plan your next trip?`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#20ba5a] text-white text-xs font-bold shadow-xs transition-all"
                      >
                        <MessageSquare size={14} />
                        <span>WhatsApp</span>
                      </a>

                      <a
                        href={`tel:${customerDetail.phone}`}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-xs transition-all"
                      >
                        <Phone size={14} />
                        <span>Call Customer</span>
                      </a>
                    </>
                  )}

                  {customerDetail?.email && (
                    <a
                      href={`mailto:${customerDetail.email}`}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-[#0F3D2E] text-xs font-bold shadow-xs transition-colors"
                    >
                      <Mail size={14} />
                      <span>Send Email</span>
                    </a>
                  )}
                </div>

                {/* History: Enquiries */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                    Enquiry History ({customerDetail?.enquiries?.length || 0})
                  </h4>
                  {customerDetail?.enquiries && customerDetail.enquiries.length > 0 ? (
                    <div className="space-y-2">
                      {customerDetail.enquiries.map((enq: CustomerEnquiryItem) => (
                        <div
                          key={enq.id}
                          className="p-3 rounded-2xl bg-[#F6F5F0]/80 border border-gray-200 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#0F3D2E]">
                              {enq.tripTitle || "Custom Trip Inquiry"}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-200 text-gray-700">
                              {enq.status}
                            </span>
                          </div>
                          {enq.travelDate && (
                            <p className="text-gray-500">Date: {enq.travelDate} | Travelers: {enq.travelers || 1}</p>
                          )}
                          {enq.notes && (
                            <p className="text-gray-600 italic mt-1">&ldquo;{enq.notes}&rdquo;</p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic">No historical enquiries found.</p>
                  )}
                </div>

                {/* Internal Private Notes Thread */}
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2E]">
                      Internal Staff Notes (Private)
                    </h4>
                    <span className="text-[10px] text-gray-400">
                      Never visible to customer
                    </span>
                  </div>

                  <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea
                      rows={2}
                      placeholder="Add an internal follow-up note (e.g. 'Called on Sept 20, requested 4 slots, follow up Friday')..."
                      value={newNoteText}
                      onChange={(e) => setNewNoteText(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isSavingNote || !newNoteText.trim()}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F3D2E] hover:bg-[#16513d] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                      >
                        {isSavingNote ? (
                          <Loader2 size={13} className="animate-spin" />
                        ) : (
                          <Send size={13} />
                        )}
                        <span>Save Note</span>
                      </button>
                    </div>
                  </form>

                  {/* Notes Timeline */}
                  {customerNotes.length > 0 ? (
                    <div className="space-y-2 pt-2">
                      {customerNotes.map((note) => (
                        <div
                          key={note.id}
                          className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200/60 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between text-[11px] text-amber-900 font-semibold">
                            <span>{note.adminName}</span>
                            <span className="text-gray-400 font-normal">
                              {new Date(note.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="text-gray-800 whitespace-pre-wrap">{note.note}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic pt-1">
                      No internal notes recorded yet. Add one above to keep your team aligned.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
