"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Compass, ShieldCheck, Headset, Star } from "lucide-react";
import Counter from "@/components/ui/Counter";

const features = [
  {
    id: 1,
    title: "Handpicked Destinations",
    desc: "Carefully curated travel experiences",
    icon: Compass,
    bgColor: "bg-[#0F3D2E]",
    iconColor: "text-[#D4AF37]",
  },
  {
    id: 2,
    title: "Safe & Reliable Travel",
    desc: "Your safety is our priority",
    icon: ShieldCheck,
    bgColor: "bg-[#D4AF37]",
    iconColor: "text-[#0F3D2E]",
  },
  {
    id: 3,
    title: "24/7 Customer Support",
    desc: "Your safety is for you always",
    icon: Headset,
    bgColor: "bg-[#0F3D2E]",
    iconColor: "text-[#D4AF37]",
  },
  {
    id: 4,
    title: "Best Price Guarantee",
    desc: "Quality experiences at best prices",
    icon: Star,
    bgColor: "bg-[#D4AF37]",
    iconColor: "text-[#0F3D2E]",
  },
];

const stats = [
  { id: 1, value: "500+", label: "Happy Travelers" },
  { id: 2, value: "50+", label: "Destinations" },
  { id: 3, value: "100+", label: "Trips Completed" },
  { id: 4, value: "4.8★", label: "Average Rating" },
];

const photoGallery = [
  { id: 1, alt: "Campfire Night", src: "/images/gallery/gallery-campfire.jpg" },
  { id: 2, alt: "Sunrise Peak", src: "/images/hero/hero-sunrise.jpg" },
  { id: 3, alt: "Lush Waterfall", src: "/images/gallery/gallery-waterfall.jpg" },
  { id: 4, alt: "Jeep Safari", src: "/images/gallery/gallery-jeep.jpg" },
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 md:py-28 bg-sanchari-bg border-t border-gray-100 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Title */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-14"
        >
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E]">
            Why Choose Sanchari?
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: 4 Feature Items */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-6">
            {features.map((item) => {
              const IconComp = item.icon;
              return (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  whileHover={{ x: 4 }}
                  className="flex items-start gap-4 group cursor-default"
                >
                  <motion.div 
                    whileHover={{ scale: 1.15, rotate: 10, boxShadow: "0 0 15px rgba(212,175,55,0.4)" }}
                    className={`w-12 h-12 rounded-full ${item.bgColor} ${item.iconColor} flex items-center justify-center shrink-0 shadow-sm mt-1 transition-all`}
                  >
                    <IconComp size={22} strokeWidth={2} />
                  </motion.div>
                  <div>
                    <h3 className="font-serif font-bold text-base text-[#0F3D2E] group-hover:text-sanchari-gold transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-gray-500 font-medium leading-relaxed mt-0.5">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Center Column: 2x2 Stats Grid */}
          <motion.div 
            whileHover={{ boxShadow: "0 15px 35px rgba(15,61,46,0.08)" }}
            className="lg:col-span-3 bg-white/70 backdrop-blur-sm p-6 sm:p-8 rounded-3xl border border-gray-100/80 shadow-sm transition-all"
          >
            <div className="grid grid-cols-2 gap-8">
              {stats.map((stat) => (
                <motion.div 
                  key={stat.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col"
                >
                  <Counter 
                    value={stat.value} 
                    className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]" 
                  />
                  <span className="text-[10px] sm:text-xs font-semibold text-gray-500 mt-1">
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: 4 Vertical Rounded Photo Cards with Floating Parallax */}
          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 h-64 sm:h-72 lg:h-80">
              {photoGallery.map((photo, idx) => (
                <motion.div 
                  key={photo.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: idx * 0.1 }}
                  animate={{ y: [0, idx % 2 === 0 ? -6 : 6, 0] }}
                  /* Subtle floating animation */
                  /* eslint-disable-next-line @typescript-eslint/no-explicit-any */
                  {...({
                    transition: { duration: 4 + idx, repeat: Infinity, ease: "easeInOut" }
                  } as any)}
                  whileHover={{ scale: 1.08, zIndex: 10, boxShadow: "0 20px 40px rgba(0,0,0,0.2)" }}
                  className="relative rounded-2xl overflow-hidden h-full shadow-md group cursor-pointer"
                >
                  <Image 
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-115"
                    sizes="200px"
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                </motion.div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
