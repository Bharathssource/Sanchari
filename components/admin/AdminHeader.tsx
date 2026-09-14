"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShieldCheck,
  Plus,
  ExternalLink,
  HelpCircle,
  Menu,
  X,
  Compass,
  CalendarDays,
  MessageSquare,
  Users,
  Image as ImageIcon,
  Sparkles,
  Layers,
  Settings,
  Trash2,
  Activity,
  FileText,
  Tag,
  Ticket,
  LayoutTemplate,
  Navigation as NavigationIcon,
  UserCheck,
} from "lucide-react";
import AddNewModal from "./AddNewModal";
import AdminLogoutButton from "./AdminLogoutButton";

interface AdminHeaderProps {
  userEmail?: string;
  userName?: string;
  userRole?: string;
}

export default function AdminHeader({
  userEmail = "admin@sanchari.co",
  userName = "Admin",
  userRole = "SUPER_ADMIN",
}: AdminHeaderProps) {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const navLinks = [
    { label: "Dashboard", href: "/admin", icon: ShieldCheck },
    { label: "Trips", href: "/admin/trips", icon: Compass },
    { label: "Dates", href: "/admin/departures", icon: CalendarDays },
    { label: "Bookings", href: "/admin/bookings", icon: Ticket },
    { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
    { label: "Customers", href: "/admin/customers", icon: Users },
    { label: "Media", href: "/admin/media", icon: ImageIcon },
    { label: "Builder", href: "/admin/builder", icon: LayoutTemplate },
    { label: "Homepage", href: "/admin/homepage", icon: Layers },
    { label: "Pages", href: "/admin/pages", icon: FileText },
    { label: "Navigation", href: "/admin/navigation", icon: NavigationIcon },
    { label: "Categories", href: "/admin/categories", icon: Tag },
    { label: "Banners", href: "/admin/banners", icon: Sparkles },
    { label: "Admin Users", href: "/admin/users", icon: UserCheck },
    { label: "Settings", href: "/admin/settings", icon: Settings },
    { label: "Trash", href: "/admin/trash", icon: Trash2 },
    { label: "Activity", href: "/admin/activity", icon: Activity },
  ];

  return (
    <>
      <header className="bg-white border-b border-[#0F3D2E]/10 sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand & Mobile Hamburger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 -ml-2 rounded-xl text-[#0F3D2E] hover:bg-[#F6F5F0] lg:hidden transition-colors"
              aria-label="Toggle Navigation Menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

            <Link href="/admin" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#D4AF37] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <ShieldCheck size={22} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif font-black text-lg sm:text-xl tracking-tight text-[#0F3D2E]">
                    SANCHARI
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-[#D4AF37]/15 text-[#0F3D2E] border border-[#D4AF37]/40 uppercase">
                    Control
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-gray-500">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="hidden sm:inline">Website is Live</span>
                </div>
              </div>
            </Link>
          </div>

          {/* Center / Action Buttons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Add Button */}
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-[#0F3D2E] hover:bg-[#15533f] text-white text-xs sm:text-sm font-bold shadow-sm transition-all hover:scale-102 active:scale-98"
            >
              <Plus size={16} className="text-[#D4AF37]" strokeWidth={3} />
              <span>Add New</span>
            </button>

            {/* View Live Website Button */}
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#0F3D2E] bg-[#F6F5F0] hover:bg-[#eae8e0] border border-[#0F3D2E]/10 transition-colors"
            >
              <span>View Website</span>
              <ExternalLink size={13} />
            </Link>

            {/* Help / Guide */}
            <Link
              href="/admin/help"
              className="p-2 rounded-xl text-gray-500 hover:text-[#0F3D2E] hover:bg-[#F6F5F0] transition-colors"
              title="Help & Guides"
            >
              <HelpCircle size={20} />
            </Link>

            {/* User Profile & Sign Out */}
            <div className="hidden lg:flex items-center gap-3 pl-2 border-l border-gray-200">
              <div className="text-right">
                <div className="text-xs font-bold text-[#0F3D2E] truncate max-w-[140px]">
                  {userName}
                </div>
                <div className="text-[10px] text-emerald-700 font-semibold uppercase">
                  {userRole}
                </div>
              </div>
              <AdminLogoutButton />
            </div>
          </div>
        </div>

        {/* Desktop Quick Category Subnav */}
        <div className="hidden lg:block bg-[#FBFBFA] border-t border-[#0F3D2E]/5 overflow-x-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 py-1.5 text-xs font-medium text-gray-600">
            {navLinks.slice(0, 8).map((item) => {
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#0F3D2E] text-white font-bold"
                      : "hover:bg-gray-200/60 text-gray-700"
                  }`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="h-4 w-px bg-gray-300 mx-1"></div>
            {navLinks.slice(8).map((item) => {
              const isActive = pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[#0F3D2E] text-white font-bold"
                      : "hover:bg-gray-200/60 text-gray-600"
                  }`}
                >
                  <Icon size={13} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Mobile Slide-down Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white p-4 shadow-xl space-y-3 animate-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <p className="text-xs text-gray-500">Signed in as</p>
                <p className="text-sm font-bold text-[#0F3D2E]">{userName}</p>
                <p className="text-[11px] text-gray-400">{userEmail}</p>
              </div>
              <AdminLogoutButton />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              {navLinks.map((item) => {
                const isActive =
                  item.href === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                      isActive
                        ? "bg-[#0F3D2E] text-white"
                        : "bg-[#F6F5F0] text-[#0F3D2E] hover:bg-gray-200"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3D2E] py-2"
              >
                <span>View Live Website</span>
                <ExternalLink size={13} />
              </Link>
              <Link
                href="/admin/help"
                onClick={() => setIsMobileMenuOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 py-2"
              >
                <HelpCircle size={14} />
                <span>Help & Guide</span>
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Add New Quick Launcher Modal */}
      <AddNewModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </>
  );
}
