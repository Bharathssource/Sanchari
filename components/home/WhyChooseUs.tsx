"use client";

import { motion, Variants } from "framer-motion";
import Image from "next/image";
import { ShieldCheck, Headset, Award, BadgeCheck } from "lucide-react";

const reasons = [
  { id: 1, title: "Experienced Guides", desc: "Expert locals showing you the way", icon: BadgeCheck },
  { id: 2, title: "Handpicked Destays", desc: "Carefully curated travel experiences", icon: Award },
  { id: 3, title: "Safe Travel", desc: "Your safety is our utmost priority", icon: ShieldCheck },
  { id: 4, title: "24x7 Support", desc: "Always here for you, anytime", icon: Headset },
];

const stats = [
  { id: 1, value: "500+", label: "Happy Travelers" },
  { id: 2, value: "50+", label: "Destinations" },
  { id: 3, value: "100+", label: "Trips Completed" },
  { id: 4, value: "4.8★", label: "Average Rating" },
];

const staggerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const fadeUpVariants: Variants = {
  hidden: { y: 30, opacity: 0 },
  visible: { 
    y: 0, 
    opacity: 1,
    transition: { type: "spring", stiffness: 100, damping: 20 }
  },
};

export default function WhyChooseUs() {
  return (
    <section className="py-24 bg-sanchari-bg relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-8 xl:gap-16">
          
          {/* Left Content */}
          <div className="w-full lg:w-5/12 xl:w-1/2 flex flex-col justify-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-4xl md:text-5xl font-serif font-black text-sanchari-text mb-6">Why Choose Sanchari?</h2>
              <p className="text-gray-500 font-medium mb-12 max-w-md leading-relaxed">
                We believe travel is not just about visiting places, but collecting moments that define your journey. Experience luxury, safety, and handpicked adventures.
              </p>
            </motion.div>

            <motion.div 
              variants={staggerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-2 gap-x-6 gap-y-10"
            >
              {reasons.map((reason) => (
                <motion.div key={reason.id} variants={fadeUpVariants} className="flex flex-col gap-3 group cursor-default">
                  <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-sanchari-green group-hover:bg-sanchari-green group-hover:text-sanchari-gold transition-colors duration-300">
                    <reason.icon size={22} strokeWidth={2} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sanchari-text mb-1 text-sm md:text-base">{reason.title}</h4>
                    <p className="text-xs font-medium text-gray-500">{reason.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            {/* Stats */}
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="mt-14 pt-10 border-t border-gray-200 grid grid-cols-4 gap-4"
            >
              {stats.map((stat) => (
                <div key={stat.id}>
                  <div className="text-2xl lg:text-3xl font-black font-serif text-sanchari-green mb-1">{stat.value}</div>
                  <div className="text-[10px] md:text-xs font-semibold text-gray-400 uppercase tracking-widest">{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right Content - Image Collage */}
          <div className="w-full lg:w-7/12 xl:w-1/2">
            <motion.div 
              variants={staggerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid grid-cols-12 grid-rows-12 gap-4 h-[500px] sm:h-[600px] lg:h-[700px] w-full"
            >
              {/* Image 1 - Large Left */}
              <motion.div variants={fadeUpVariants} className="col-span-7 row-span-8 relative rounded-3xl overflow-hidden shadow-2xl shadow-black/10 group">
                <Image src="/images/gallery/gallery-campfire.jpg" alt="Campfire" fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width: 768px) 50vw, 33vw" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
              </motion.div>
              
              {/* Image 2 - Top Right */}
              <motion.div variants={fadeUpVariants} className="col-span-5 row-span-5 relative rounded-3xl overflow-hidden shadow-xl shadow-black/10 group">
                <Image src="/images/gallery/gallery-waterfall.jpg" alt="Waterfall" fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width: 768px) 50vw, 33vw" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
              </motion.div>
              
              {/* Image 3 - Bottom Left */}
              <motion.div variants={fadeUpVariants} className="col-span-5 row-span-4 relative rounded-3xl overflow-hidden shadow-xl shadow-black/10 group">
                <Image src="/images/gallery/gallery-jeep.jpg" alt="Jeep Safari" fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width: 768px) 50vw, 33vw" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
              </motion.div>
              
              {/* Image 4 - Bottom Right Large */}
              <motion.div variants={fadeUpVariants} className="col-span-7 row-span-7 relative rounded-3xl overflow-hidden shadow-2xl shadow-black/10 group -mt-16 sm:-mt-24 lg:-mt-20">
                <Image src="/images/gallery/gallery-trek.jpg" alt="Trekking" fill className="object-cover transition-transform duration-700 group-hover:scale-110" sizes="(max-width: 768px) 50vw, 33vw" />
                <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors duration-500" />
              </motion.div>
            </motion.div>
          </div>

        </div>
      </div>
    </section>
  );
}
