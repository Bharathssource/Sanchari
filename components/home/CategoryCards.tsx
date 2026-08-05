"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Sun, Tent, Mountain, Calendar, ArrowUpRight } from "lucide-react";

const categories = [
  {
    id: 1,
    title: "One Day Trips",
    subtitle: "Quick Escapes",
    icon: Sun,
    bgColor: "bg-[#0F3D2E]",
    iconColor: "text-[#D4AF37]",
    href: "/one-day-trips",
  },
  {
    id: 2,
    title: "Two Day Trips",
    subtitle: "Short Getaways",
    icon: Tent,
    bgColor: "bg-[#D4AF37]",
    iconColor: "text-[#0F3D2E]",
    href: "/two-day-trips",
  },
  {
    id: 3,
    title: "Sunrise Treks",
    subtitle: "Rise & Explore",
    icon: Mountain,
    bgColor: "bg-[#0F3D2E]",
    iconColor: "text-[#D4AF37]",
    href: "/sunrise-treks",
  },
  {
    id: 4,
    title: "Upcoming Departures",
    subtitle: "Plan Ahead",
    icon: Calendar,
    bgColor: "bg-[#D4AF37]",
    iconColor: "text-[#0F3D2E]",
    href: "/upcoming",
  },
];

export default function CategoryCards() {
  return (
    <section className="py-12 md:py-16 bg-sanchari-bg">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        
        {/* White pill container holding categories */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white rounded-3xl md:rounded-full p-4 md:p-5 shadow-sm border border-gray-100/80 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100"
        >
          {categories.map((cat) => {
            const IconComponent = cat.icon;
            return (
              <motion.div
                key={cat.id}
                whileHover={{ scale: 1.03, y: -4, boxShadow: "0 10px 30px rgba(15,61,46,0.08)" }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <Link
                  href={cat.href}
                  className="flex items-center justify-between px-4 py-3 cursor-pointer group rounded-2xl transition-colors hover:bg-sanchari-bg/70 block"
                >
                  <div className="flex items-center gap-3.5">
                    {/* Circular Icon with Rotation Effect on Hover */}
                    <motion.div 
                      whileHover={{ rotate: 12, scale: 1.1 }}
                      className={`w-12 h-12 rounded-full ${cat.bgColor} ${cat.iconColor} flex items-center justify-center shrink-0 shadow-sm transition-transform`}
                    >
                      <IconComponent size={22} strokeWidth={2} />
                    </motion.div>

                    {/* Category Text */}
                    <div className="flex flex-col">
                      <h3 className="font-serif font-bold text-base text-sanchari-text leading-snug group-hover:text-sanchari-gold transition-colors">
                        {cat.title}
                      </h3>
                      <span className="text-xs text-gray-500 font-medium">
                        {cat.subtitle}
                      </span>
                    </div>
                  </div>

                  {/* Hover Arrow Icon */}
                  <ArrowUpRight size={16} className="text-gray-300 group-hover:text-sanchari-gold group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all opacity-0 group-hover:opacity-100" />
                </Link>
              </motion.div>
            );
          })}
        </motion.div>

      </div>
    </section>
  );
}
