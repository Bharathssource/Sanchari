"use client";

import Link from "next/link";
import {
  X,
  Compass,
  CalendarDays,
  Image as ImageIcon,
  Sparkles,
  Layers,
  FileText,
  Tag,
  ArrowRight,
} from "lucide-react";

interface AddNewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddNewModal({ isOpen, onClose }: AddNewModalProps) {
  if (!isOpen) return null;

  const options = [
    {
      title: "New Trip",
      description: "Add a trek, weekend gateway, or tour package with pricing and photos.",
      icon: <Compass size={28} className="text-[#0F3D2E]" />,
      href: "/admin/trips/new",
      badge: "Most Popular",
    },
    {
      title: "New Trip Date",
      description: "Schedule upcoming departure batches and set available seats.",
      icon: <CalendarDays size={28} className="text-[#0F3D2E]" />,
      href: "/admin/departures?action=new",
    },
    {
      title: "Upload Photo or Video",
      description: "Add high quality photos from your phone or computer to the media library.",
      icon: <ImageIcon size={28} className="text-[#0F3D2E]" />,
      href: "/admin/media?action=upload",
    },
    {
      title: "Promotional Banner",
      description: "Add a special announcement or discount offer banner to the website.",
      icon: <Sparkles size={28} className="text-[#0F3D2E]" />,
      href: "/admin/banners?action=new",
    },
    {
      title: "Homepage Section",
      description: "Add a new block to your homepage (photos, videos, or announcements).",
      icon: <Layers size={28} className="text-[#0F3D2E]" />,
      href: "/admin/homepage?action=new",
    },
    {
      title: "Website Page",
      description: "Create a new informational or policy page for your customers.",
      icon: <FileText size={28} className="text-[#0F3D2E]" />,
      href: "/admin/pages?action=new",
    },
    {
      title: "New Category",
      description: "Create a new trip duration or theme (e.g. Seasonal Treks).",
      icon: <Tag size={28} className="text-[#0F3D2E]" />,
      href: "/admin/categories?action=new",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 shadow-2xl border border-black/5 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-gray-100">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#D4AF37]">
              Sanchari Creator
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-black text-[#0F3D2E]">
              What would you like to add?
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
            aria-label="Close dialog"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
          {options.map((opt) => (
            <Link
              key={opt.title}
              href={opt.href}
              onClick={onClose}
              className="p-4 rounded-2xl border border-gray-200 hover:border-[#0F3D2E] hover:bg-[#F6F5F0]/60 transition-all duration-150 flex items-start gap-4 group"
            >
              <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/5 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                {opt.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-[#0F3D2E] group-hover:text-[#0F3D2E]">
                    {opt.title}
                  </h3>
                  {opt.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#0F3D2E]">
                      {opt.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed line-clamp-2">
                  {opt.description}
                </p>
              </div>
              <ArrowRight
                size={16}
                className="text-gray-300 group-hover:text-[#0F3D2E] group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
              />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
