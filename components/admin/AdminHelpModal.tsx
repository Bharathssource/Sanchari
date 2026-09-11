"use client";

import { X, MessageCircle, HelpCircle, PhoneCall, CheckCircle, Compass, CalendarDays, ArrowRight } from "lucide-react";
import Link from "next/link";

interface AdminHelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AdminHelpModal({ isOpen, onClose }: AdminHelpModalProps) {
  if (!isOpen) return null;

  const faqs = [
    {
      question: "How do I add a new trip or trek?",
      answer:
        "Click the '+ Add New' button in the top bar and select 'New Trip'. Follow the simple steps: enter trip name, price, photos, and itinerary. Click 'Publish' to make it appear on the website immediately.",
      link: "/admin/trips/new",
      linkText: "Start Adding a Trip",
    },
    {
      question: "How do I change departure dates or seat counts?",
      answer:
        "Go to 'Trip Dates' in the menu. Find the trip, choose your upcoming date, set the total seats, and hit Save. You can also mark a batch as 'Filling Fast' or 'Sold Out'.",
      link: "/admin/departures",
      linkText: "Manage Trip Dates",
    },
    {
      question: "What happens when a customer sends an enquiry?",
      answer:
        "New enquiries show up in 'Enquiries' with an alert badge. Tap the green 'Chat on WhatsApp' button on any enquiry to open WhatsApp on your phone with a friendly greeting already typed!",
      link: "/admin/enquiries",
      linkText: "View Enquiries",
    },
    {
      question: "I accidentally deleted a trip. Can I get it back?",
      answer:
        "Yes! Everything you delete goes to the 'Trash Bin'. Tap on Trash Bin, find your trip, and click 'Restore'. It will return right back without losing any details.",
      link: "/admin/trash",
      linkText: "Open Trash Bin",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
              <HelpCircle size={22} />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
                Need Help?
              </h2>
              <p className="text-xs text-gray-500">
                Simple guides to run your website effortlessly
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* FAQ List */}
        <div className="space-y-4 mt-6">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 space-y-2"
            >
              <h3 className="text-sm font-bold text-[#0F3D2E] flex items-center gap-2">
                <CheckCircle size={16} className="text-[#D4AF37] shrink-0" />
                <span>{faq.question}</span>
              </h3>
              <p className="text-xs text-gray-600 leading-relaxed pl-6">
                {faq.answer}
              </p>
              <div className="pl-6 pt-1">
                <Link
                  href={faq.link}
                  onClick={onClose}
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 hover:underline"
                >
                  <span>{faq.linkText}</span>
                  <ArrowRight size={12} />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* WhatsApp Direct Support Helpdesk */}
        <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-sm font-bold text-emerald-950">
              Still stuck or need something custom?
            </h4>
            <p className="text-xs text-emerald-800 mt-0.5">
              Contact our tech team directly on WhatsApp for instant assistance.
            </p>
          </div>
          <a
            href="https://wa.me/919999999999?text=Hi%20SANCHARI%20support%2C%20I%20need%20help%20with%20my%20admin%20panel."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
          >
            <MessageCircle size={16} />
            <span>Chat on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
