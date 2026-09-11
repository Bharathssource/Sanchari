"use client";

import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, MessageSquare, MessageCircle, MapPin, CheckCircle2, ArrowRight, Loader2, LogIn } from "lucide-react";
import { Trip } from "@/types/trip";
import { useAuth } from "@/lib/auth-context";
import { siteConfig } from "@/data/site-config";

interface EnquiryModalProps {
  trip: Trip;
  isOpen: boolean;
  onClose: () => void;
}

export default function EnquiryModal({ trip, isOpen, onClose }: EnquiryModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, isLoggedIn } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const weekendOptions = [
    "Upcoming Weekend (Sat/Sun)",
    "Next Weekend",
    "Within Next 30 Days",
    "Custom / Weekday Group Departure",
  ];

  const [preferredWeekend, setPreferredWeekend] = useState(weekendOptions[0]);
  const [phone, setPhone] = useState(user?.phone || "");
  const [travelers, setTravelers] = useState(2);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedEnquiryId, setConfirmedEnquiryId] = useState<string | null>(null);

  if (!isOpen || !mounted) return null;

  const handleLoginRedirect = () => {
    onClose();
    router.push(`/login?redirect=${encodeURIComponent(`${pathname}?enquire=${trip.id}`)}`);
  };

  const handleWhatsAppDirect = () => {
    const message = `Hi Sanchari, I am interested in ${trip.title}. I would like to know more about this trip.`;
    const url = `https://wa.me/${siteConfig.contact.whatsapp.number}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/v1/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tripId: trip.id,
          tripTitle: trip.title,
          userName: user?.name || "Traveler",
          userEmail: user?.email || "enquiry@traveler.com",
          userPhone: phone || user?.phone || "",
          travelers,
          preferredWeekend,
          notes,
        }),
      });

      const resData = await response.json();
      const generatedId = resData?.enquiryId || `ENQ-${Math.floor(100000 + Math.random() * 900000)}`;

      // Cache enquiry to user local storage for offline fast lookup
      try {
        const saved = localStorage.getItem("sanchari_user_enquiries");
        const enquiries = saved ? JSON.parse(saved) : [];
        enquiries.unshift({
          id: generatedId,
          tripId: trip.id,
          tripTitle: trip.title,
          tripSlug: trip.slug,
          tripPrice: trip.price,
          userName: user?.name || "Traveler",
          userEmail: user?.email || "enquiry@traveler.com",
          userPhone: phone || user?.phone || "",
          travelers,
          preferredWeekend,
          notes,
          submittedAt: new Date().toISOString(),
        });
        localStorage.setItem("sanchari_user_enquiries", JSON.stringify(enquiries));
      } catch (err) {
        console.warn("Could not cache enquiry in storage", err);
      }

      setConfirmedEnquiryId(generatedId);
    } catch (err) {
      console.error("Enquiry submission error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative overflow-hidden text-[#0F3D2E] max-h-[92vh] overflow-y-auto"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close enquiry modal"
            className="absolute top-5 right-5 text-gray-400 hover:text-[#0F3D2E] transition-colors p-1.5 rounded-full hover:bg-gray-100 cursor-pointer z-10"
          >
            <X size={20} />
          </button>

          {/* Trip Summary Pill Header */}
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100 pr-8">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden shrink-0 bg-stone-100 border border-black/5">
              <Image
                src={trip.image}
                alt={trip.title}
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-bold uppercase tracking-wider text-sanchari-gold block">
                Trip Enquiry
              </span>
              <h3 className="font-serif font-bold text-base text-[#0F3D2E] truncate">
                {trip.title}
              </h3>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="flex items-center gap-0.5"><MapPin size={10} className="text-sanchari-gold" />{trip.location}</span>
                <span>•</span>
                <span className="font-sans font-bold text-[#0F3D2E] tabular-nums">₹{trip.price.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {confirmedEnquiryId ? (
            /* Confirmation State */
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle2 size={36} />
              </div>

              <span className="text-[10px] font-black uppercase tracking-widest text-sanchari-gold bg-sanchari-gold/10 px-3 py-1 rounded-full inline-block mb-2">
                Enquiry Registered
              </span>

              <h4 className="font-serif font-black text-2xl mb-1 text-[#0F3D2E]">
                We&apos;ll Be in Touch!
              </h4>
              <p className="text-xs text-gray-500 mb-5 font-medium">
                Reference ID: <span className="font-bold text-[#0F3D2E]">{confirmedEnquiryId}</span>
              </p>

              <div className="bg-[#F6F5F0] rounded-2xl p-4 text-left text-xs space-y-2 mb-6 border border-gray-200">
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Trip:</span>
                  <span className="font-bold text-[#0F3D2E]">{trip.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Traveler:</span>
                  <span className="font-bold text-[#0F3D2E]">{user?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Email:</span>
                  <span className="font-bold text-[#0F3D2E]">{user?.email}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 font-medium">Timing:</span>
                  <span className="font-bold text-[#0F3D2E]">{preferredWeekend}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleWhatsAppDirect}
                  className="w-full sm:flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-3 px-4 rounded-full transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <MessageCircle size={14} />
                  <span>Chat on WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold py-3 px-6 rounded-full transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : !isLoggedIn ? (
            /* Unauthenticated State: Clear Login Requirement */
            <div className="py-3 text-center">
              <div className="w-14 h-14 rounded-2xl bg-amber-50 text-sanchari-gold flex items-center justify-center mx-auto mb-4 border border-sanchari-gold/20">
                <LogIn size={26} />
              </div>

              <h4 className="font-serif font-bold text-xl text-[#0F3D2E] mb-2">
                Sign In to Enquire
              </h4>
              <p className="text-xs sm:text-sm text-gray-600 leading-relaxed mb-6 max-w-sm mx-auto">
                Please sign in to your Sanchari account to submit your enquiry for <strong className="text-[#0F3D2E]">{trip.title}</strong>. Your trip selection will be preserved automatically.
              </p>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleLoginRedirect}
                  className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-xs sm:text-sm py-3.5 px-6 rounded-full transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Sign In / Create Account</span>
                  <ArrowRight size={16} />
                </button>

                <div className="pt-2">
                  <span className="text-[11px] text-gray-400 uppercase tracking-wider block mb-2 font-semibold">
                    Or Enquire Directly via WhatsApp
                  </span>
                  <button
                    type="button"
                    onClick={handleWhatsAppDirect}
                    className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold py-3 px-4 rounded-full transition-colors flex items-center justify-center gap-2 border border-emerald-200 cursor-pointer"
                  >
                    <MessageCircle size={14} className="text-emerald-600" />
                    <span>Instant WhatsApp Enquiry</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* Authenticated User Enquiry Form */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    disabled
                    value={user?.name || ""}
                    className="w-full bg-gray-100 border border-gray-200 text-gray-700 text-xs rounded-xl px-3.5 py-2.5 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                    Your Email
                  </label>
                  <input
                    type="email"
                    disabled
                    value={user?.email || ""}
                    className="w-full bg-gray-100 border border-gray-200 text-gray-700 text-xs rounded-xl px-3.5 py-2.5 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Contact Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sanchari-gold"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                    Number of Guests
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTravelers(Math.max(1, travelers - 1))}
                      className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 font-bold text-sm flex items-center justify-center text-[#0F3D2E] cursor-pointer"
                    >
                      -
                    </button>
                    <span className="flex-1 text-center font-bold text-xs bg-[#F6F5F0] border border-gray-200 py-2 rounded-xl text-[#0F3D2E]">
                      {travelers} {travelers === 1 ? "Person" : "Persons"}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTravelers(Math.min(20, travelers + 1))}
                      className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 font-bold text-sm flex items-center justify-center text-[#0F3D2E] cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Preferred Schedule
                </label>
                <select
                  value={preferredWeekend}
                  onChange={(e) => setPreferredWeekend(e.target.value)}
                  className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-sanchari-gold"
                >
                  {weekendOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-600 mb-1">
                  Questions or Special Requirements (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Pickup point preference, group discount, customized stay..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-xs rounded-xl px-3.5 py-2 focus:outline-none focus:border-sanchari-gold resize-none"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-xs sm:text-sm py-3 px-6 rounded-full transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Sending Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <MessageSquare size={14} />
                      <span>Submit Trip Enquiry</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
