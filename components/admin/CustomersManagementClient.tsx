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
} from "lucide-react";
import { useAdminToast } from "./AdminToast";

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

export default function CustomersManagementClient() {
  const [customers, setCustomers] = useState<CustomerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const { showToast } = useAdminToast();

  useEffect(() => {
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
    fetchCustomers();
  }, []);

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      Boolean(c.phone && c.phone.includes(searchQuery)) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Customer Directory
            </span>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#0F3D2E]/10 text-[#0F3D2E]">
              {customers.length} People
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            Traveller Directory & People
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Browse all customers who have enquired, booked, or created accounts with SANCHARI.
          </p>
        </div>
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
          <p className="text-sm text-gray-500 font-medium">Loading customers...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#0F3D2E]/10 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
            <Users size={32} />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#0F3D2E]">No travellers found</h3>
            <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">
              As people inquire or book on your website, their contact info and travel history will appear here.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((c) => {
            const cleanPhone = c.phone ? c.phone.replace(/[^0-9]/g, "") : "";
            const formattedPhone = cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`;
            const whatsappUrl = `https://wa.me/${formattedPhone}?text=Hi%20${encodeURIComponent(c.name)}%2C%20this%20is%20SANCHARI.%20Hope%20you%20are%20doing%20great!`;

            return (
              <div
                key={c.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 flex flex-col justify-between gap-4 shadow-xs hover:border-[#0F3D2E]/30 transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/10 text-[#0F3D2E] font-bold text-base flex items-center justify-center shrink-0">
                      {c.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#0F3D2E] truncate">
                        {c.name}
                      </h3>
                      <p className="text-xs text-gray-500 font-mono truncate">
                        {c.phone || "No phone"}
                      </p>
                      {c.email && (
                        <p className="text-[11px] text-gray-400 truncate">
                          {c.email}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Summary badges */}
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 text-xs">
                    <div className="p-2.5 rounded-xl bg-[#F6F5F0]/70">
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Inquiries
                      </span>
                      <span className="font-bold text-[#0F3D2E]">
                        {c.totalEnquiries} requests
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#F6F5F0]/70">
                      <span className="text-[10px] uppercase font-bold text-gray-400 block">
                        Bookings
                      </span>
                      <span className="font-bold text-emerald-700">
                        {c.totalBookings} booked
                      </span>
                    </div>
                  </div>

                  {c.recentTrip && (
                    <div className="text-xs text-gray-600 truncate">
                      <span className="text-gray-400">Last trip: </span>
                      <span className="font-semibold text-[#0F3D2E]">
                        {c.recentTrip}
                      </span>
                    </div>
                  )}
                </div>

                {/* 1-Tap Quick Action Buttons */}
                <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  {c.phone && (
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold transition-colors"
                    >
                      <MessageSquare size={14} />
                      <span>WhatsApp</span>
                    </a>
                  )}

                  {c.phone && (
                    <a
                      href={`tel:${c.phone}`}
                      className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors"
                      title="Call"
                    >
                      <Phone size={15} />
                    </a>
                  )}

                  {c.email && (
                    <a
                      href={`mailto:${c.email}`}
                      className="p-2 rounded-xl bg-[#F6F5F0] hover:bg-gray-200 text-[#0F3D2E] transition-colors"
                      title="Send Email"
                    >
                      <Mail size={15} />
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
