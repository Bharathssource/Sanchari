"use client";

import Link from "next/link";
import { Home, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export default function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <motion.nav
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      aria-label="Breadcrumb"
      className="py-2 sm:py-3 px-0.5 flex items-center text-xs md:text-sm font-medium text-gray-500"
    >
      <ol className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {/* Home Link */}
        <li className="shrink-0">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-gray-500 hover:text-sanchari-gold transition-colors"
          >
            <Home size={14} className="text-[#0F3D2E] shrink-0" />
            <span>Home</span>
          </Link>
        </li>

        {/* Dynamic Items */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <ChevronRight size={13} className="text-gray-400 shrink-0" />
              {isLast || !item.href ? (
                <span className="text-[#0F3D2E] font-bold truncate max-w-[170px] sm:max-w-xs md:max-w-md">
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="text-gray-500 hover:text-sanchari-gold transition-colors shrink-0"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </motion.nav>
  );
}
