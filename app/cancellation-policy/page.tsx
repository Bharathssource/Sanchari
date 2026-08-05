"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { ShieldCheck, RefreshCw, AlertCircle } from "lucide-react";

export default function CancellationPolicyPage() {
  const policyTiers = [
    {
      timeframe: "5+ Days (120+ Hours) before departure",
      refund: "100% Cash Refund or 100% Sanchari Voucher",
      note: "Full refund issued to original payment source within 3-5 business days.",
      badge: "Full Refund",
      badgeColor: "bg-emerald-100 text-emerald-800",
    },
    {
      timeframe: "3 to 5 Days (72 to 120 Hours) before departure",
      refund: "50% Cash Refund or 75% Sanchari Voucher",
      note: "Partial refund to cover pre-booked homestay and transport slot reserves.",
      badge: "50% Refund",
      badgeColor: "bg-amber-100 text-amber-800",
    },
    {
      timeframe: "Less than 48 Hours before departure",
      refund: "0% Cash Refund (Ticket Transfer Allowed)",
      note: "You may transfer your confirmed seat ticket to any friend or family member at zero extra charge.",
      badge: "Transfer Only",
      badgeColor: "bg-rose-100 text-rose-800",
    },
  ];

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Cancellation Policy" },
              ]}
            />
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-black mb-4">
            Cancellation & <span className="text-sanchari-gold">Refund Policy</span>
          </h1>
          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            Transparent, fair cancellation terms designed with flexibility for our travelers.
          </p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Timeline Table */}
        <div className="bg-white rounded-3xl p-6 sm:p-10 shadow-lg border border-gray-200 mb-12">
          <h2 className="text-2xl font-serif font-bold text-[#0F3D2E] mb-6 flex items-center gap-2">
            <RefreshCw className="text-sanchari-gold" size={24} />
            <span>Refund Timeline Schedule</span>
          </h2>

          <div className="space-y-6">
            {policyTiers.map((tier, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-[#F6F5F0] border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <span className={`inline-block text-[11px] font-bold px-3 py-1 rounded-full mb-2 ${tier.badgeColor}`}>
                    {tier.badge}
                  </span>
                  <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-1">{tier.timeframe}</h4>
                  <p className="text-xs text-gray-600 font-medium">{tier.note}</p>
                </div>
                <div className="text-sm font-black text-[#0F3D2E] shrink-0 bg-white px-4 py-2 rounded-xl border border-gray-200 shadow-sm text-center">
                  {tier.refund}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Reschedule & Ticket Transfer Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200">
            <ShieldCheck size={28} className="text-sanchari-gold mb-3" />
            <h3 className="font-serif font-bold text-lg text-[#0F3D2E] mb-2">Free Ticket Transfer</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
              Unable to make it last minute? You can transfer your booked ticket to a friend or colleague at no extra cost. Just intimate our team on WhatsApp at least 4 hours before pickup time.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-200">
            <AlertCircle size={28} className="text-sanchari-gold mb-3" />
            <h3 className="font-serif font-bold text-lg text-[#0F3D2E] mb-2">Weather Cancellations</h3>
            <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
              If a trip is cancelled by Sanchari due to severe weather, forest department bans, or natural calamities, travelers receive a 100% full refund or option to reschedule to any upcoming date.
            </p>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
