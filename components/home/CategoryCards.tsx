"use client";

import { motion, Variants } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";

const categories = [
  { id: 1, title: "One Day Trips", image: "/images/gallery/gallery-campfire.jpg", desc: "Quick and refreshing escapes" },
  { id: 2, title: "Two Day Trips", image: "/images/gallery/gallery-waterfall.jpg", desc: "Immersive weekend retreats" },
  { id: 3, title: "Sunrise Treks", image: "/images/gallery/gallery-trek.jpg", desc: "Breathtaking dawn adventures" },
  { id: 4, title: "Upcoming Departures", image: "/images/gallery/gallery-jeep.jpg", desc: "Plan ahead for your next journey" },
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { y: 20, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  },
};

export default function CategoryCards() {
  return (
    <section className="py-24 bg-sanchari-bg relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {categories.map((category) => (
            <motion.div
              key={category.id}
              variants={itemVariants}
              whileHover="hover"
              className="group relative bg-white rounded-3xl cursor-pointer shadow-[0_10px_40px_rgba(0,0,0,0.04)] hover:shadow-[0_20px_50px_rgba(212,175,55,0.15)] transition-all duration-300 overflow-hidden flex flex-col"
            >
              {/* Image Section */}
              <div className="relative w-full h-48 overflow-hidden rounded-t-3xl">
                <Image 
                  src={category.image} 
                  alt={category.title} 
                  fill 
                  className="object-cover transition-transform duration-700 group-hover:scale-110" 
                  sizes="(max-width: 768px) 100vw, 25vw"
                />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
              </div>

              {/* Content Section */}
              <div className="p-8 flex flex-col flex-grow items-start justify-between">
                <div>
                  <h3 className="text-xl font-bold font-serif text-sanchari-text mb-2">{category.title}</h3>
                  <p className="text-sm font-medium text-gray-500 mb-6">{category.desc}</p>
                </div>
                
                {/* Arrow */}
                <motion.div 
                  variants={{ hover: { x: 5 } }}
                  className="w-10 h-10 rounded-full bg-sanchari-bg flex items-center justify-center text-sanchari-green group-hover:bg-sanchari-green group-hover:text-white transition-colors duration-300 mt-auto"
                >
                  <ArrowRight size={18} strokeWidth={2.5} />
                </motion.div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
