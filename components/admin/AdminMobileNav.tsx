"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  MessageSquare,
  Users,
} from "lucide-react";

export default function AdminMobileNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "Home", href: "/admin", icon: LayoutDashboard, exact: true },
    { label: "Trips", href: "/admin/trips", icon: Compass },
    { label: "Dates", href: "/admin/departures", icon: CalendarDays },
    { label: "Enquiries", href: "/admin/enquiries", icon: MessageSquare },
    { label: "People", href: "/admin/customers", icon: Users },
  ];

  return (
    <nav
      aria-label="Mobile Navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#0F3D2E]/10 px-2 py-1.5 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around">
        {navItems.map((item) => {
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all min-w-[56px] ${
                isActive
                  ? "text-[#0F3D2E] font-bold scale-105"
                  : "text-gray-400 hover:text-gray-600 font-medium"
              }`}
            >
              <div
                className={`p-1 rounded-lg transition-colors ${
                  isActive ? "bg-[#0F3D2E]/10" : ""
                }`}
              >
                <Icon
                  size={20}
                  className={isActive ? "text-[#0F3D2E]" : "text-gray-400"}
                  strokeWidth={isActive ? 2.5 : 2}
                />
              </div>
              <span className="text-[10px] mt-0.5 tracking-tight">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
