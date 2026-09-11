"use client";

import { useState } from "react";
import { Send, MessageCircle, CheckCircle2, ShieldCheck, Loader2 } from "lucide-react";
import { siteConfig } from "@/data/site-config";

interface EnquiryFormProps {
  tripTitle: string;
  tripId?: string;
  tripPrice?: number;
}

export default function EnquiryForm({ tripTitle, tripId }: EnquiryFormProps) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [travelDate, setTravelDate] = useState("");
  const [travelCount, setTravelCount] = useState("2");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email || !phoneNumber || !travelDate || !travelCount || !message) {
      alert("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      // POST to existing enquiry API route
      await fetch("/api/v1/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: tripId || "trip-enquiry",
          tripTitle,
          userName: fullName,
          userEmail: email,
          userPhone: phoneNumber,
          travelers: parseInt(travelCount, 10) || 1,
          preferredWeekend: travelDate,
          notes: message,
        }),
      }).catch(() => {});

      // Construct WhatsApp message
      const waMessage = `Hello SANCHARI,\nI have an enquiry for: ${tripTitle}\n\nFull Name: ${fullName}\nEmail: ${email}\nPhone Number: ${phoneNumber}\nTravel Date: ${travelDate}\nTravel Count: ${travelCount}\nMessage: ${message}`;

      const waUrl = `https://wa.me/${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(waMessage)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      setIsSubmitted(true);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 text-[#0F3D2E]">
      <div className="flex items-center gap-2 mb-2">
        <MessageCircle size={18} className="text-sanchari-gold shrink-0" />
        <h3 className="text-lg font-serif font-bold text-[#0F3D2E]">Quick Trip Enquiry</h3>
      </div>
      <p className="text-xs text-gray-500 mb-5">
        Have questions about {tripTitle}? Fill in your details and connect with our team directly.
      </p>

      {isSubmitted ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 text-center space-y-2">
          <CheckCircle2 size={32} className="text-emerald-600 mx-auto" />
          <h4 className="text-sm font-serif font-bold text-emerald-900">Enquiry Sent!</h4>
          <p className="text-xs text-emerald-800">
            Thank you, {fullName}. Our expedition coordinator has received your enquiry and will connect with you shortly on WhatsApp.
          </p>
          <button
            type="button"
            onClick={() => {
              setIsSubmitted(false);
              setMessage("");
            }}
            className="text-xs font-bold text-emerald-700 hover:underline pt-2 inline-block cursor-pointer"
          >
            Send another enquiry
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
              Full Name *
            </label>
            <input
              type="text"
              name="fullName"
              required
              placeholder="Your full name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Email *
              </label>
              <input
                type="email"
                name="email"
                required
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                name="phone"
                required
                placeholder="+91 98765 43210"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Travel Date *
              </label>
              <input
                type="date"
                name="travelDate"
                required
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                Travel Count *
              </label>
              <input
                type="number"
                name="travelCount"
                required
                min={1}
                max={50}
                placeholder="Travelers count"
                value={travelCount}
                onChange={(e) => setTravelCount(e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
              Message *
            </label>
            <textarea
              name="message"
              required
              rows={3}
              placeholder="Tell us about your requirements or questions..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2 text-xs font-medium text-[#0F3D2E] focus:outline-none focus:ring-2 focus:ring-sanchari-gold/50 transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#0F3D2E] hover:bg-sanchari-gold text-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold py-3.5 px-4 rounded-full transition-all duration-300 shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>Submitting Enquiry...</span>
              </>
            ) : (
              <>
                <Send size={14} />
                <span>Submit Enquiry via WhatsApp</span>
              </>
            )}
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[10px] text-gray-400 pt-1 text-center">
            <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
            <span>Your information is securely encrypted and never shared with third parties.</span>
          </div>
        </form>
      )}
    </div>
  );
}
