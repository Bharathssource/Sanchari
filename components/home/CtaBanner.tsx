"use client";

import { motion } from "framer-motion";
import { Phone, MessageCircle, CalendarCheck } from "lucide-react";

export default function CtaBanner() {
  return (
    <section className="relative py-32 bg-sanchari-green overflow-hidden">
      {/* Simple Background */}
      <div className="absolute inset-0 bg-gradient-to-b from-sanchari-green to-[#0a2b20]" />

      <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-sanchari-gold font-bold uppercase tracking-[0.3em] text-xs mb-4 block">Ready to Explore?</span>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif font-black text-white mb-6 leading-tight">
            Let's Create Memories <br />
            <span className="italic text-white/90 font-light">That Last a Lifetime.</span>
          </h2>
          <p className="text-white/80 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-12">
            Speak to our travel experts or book your next adventure instantly. We are here to make your journey unforgettable.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          {/* Book Now - Primary */}
          <button className="bg-sanchari-gold text-sanchari-green px-10 py-5 rounded-full font-bold text-lg flex items-center justify-center gap-3 transition-colors hover:bg-white w-full sm:w-auto shadow-lg">
            <CalendarCheck size={22} strokeWidth={2.5} />
            Book Now
          </button>
          
          {/* WhatsApp */}
          <button className="bg-white/10 border border-white/20 hover:bg-white/20 hover:border-white/40 text-white px-8 py-5 rounded-full font-bold flex items-center justify-center gap-3 transition-colors duration-300 w-full sm:w-auto shadow-md">
            <MessageCircle size={20} />
            WhatsApp
          </button>

          {/* Call Us */}
          <button className="bg-transparent hover:bg-white/10 text-white px-8 py-5 rounded-full font-bold flex items-center justify-center gap-3 transition-colors duration-300 w-full sm:w-auto">
            <Phone size={20} />
            Call Us
          </button>
        </motion.div>
      </div>
    </section>
  );
}
