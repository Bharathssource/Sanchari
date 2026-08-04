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
      className="py-3 px-1 flex items-center text-xs md:text-sm font-medium text-gray-500 overflow-x-auto hide-scrollbar"
    >
      <ol className="flex items-center gap-2 whitespace-nowrap">
        {/* Home Link */}
        <li>
          <Link
            href="/"
            className="flex items-center gap-1.5 text-gray-500 hover:text-sanchari-gold transition-colors"
          >
            <Home size={14} className="text-[#0F3D2E]" />
            <span>Home</span>
          </Link>
        </li>

        {/* Dynamic Items */}
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={index} className="flex items-center gap-2">
              <ChevronRight size={14} className="text-gray-400" />
              {isLast || !item.href ? (
                <span className="text-[#0F3D2E] font-bold">{item.label}</span>
              ) : (
                <Link
                  href={item.href}
                  className="text-gray-500 hover:text-sanchari-gold transition-colors"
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
