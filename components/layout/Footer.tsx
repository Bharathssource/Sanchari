"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Footer() {
  return (
    <footer className="bg-white pt-24 pb-8 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <motion.div 
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-6 gap-12 xl:gap-8 mb-20"
        >
          
          {/* Brand & Newsletter */}
          <motion.div variants={fadeUp} className="xl:col-span-2">
            <Link href="/" className="flex flex-col items-start group mb-8 inline-block">
              <div className="flex items-center gap-2">
                <div className="relative w-8 h-8 md:w-10 md:h-10">
                  <Image 
                    src="/images/logo/logo.png" 
                    alt="Sanchari Logo" 
                    fill 
                    className="object-contain" 
                  />
                </div>
                <span className="text-2xl font-serif font-black tracking-tight text-sanchari-green">
                  Sanchari
                </span>
              </div>
              <span className="text-[10px] tracking-widest font-bold uppercase mt-1 ml-10 text-gray-400">
                Count Memories, Not Years
              </span>
            </Link>
            
            <p className="text-sm text-gray-500 leading-relaxed max-w-sm mb-8 font-medium">
              Curated premium travel experiences designed for those who seek to explore, discover, and create unforgettable memories.
            </p>

            {/* Newsletter */}
            <div>
              <h4 className="text-xs font-bold text-sanchari-text uppercase tracking-widest mb-4">Join our Newsletter</h4>
              <div className="flex items-center w-full max-w-sm relative">
                <input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="w-full bg-sanchari-bg border border-gray-200 text-sanchari-text text-sm rounded-full pl-6 pr-14 py-4 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold transition-colors"
                />
                <button aria-label="Subscribe" className="absolute right-2 top-2 bottom-2 bg-sanchari-green text-white rounded-full w-10 flex items-center justify-center hover:bg-sanchari-gold transition-colors font-bold text-lg">
                  &rarr;
                </button>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-bold text-sanchari-text mb-6">Quick Links</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">About Us</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Upcoming Departures</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Travel Blog</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Careers</Link></li>
            </ul>
          </motion.div>

          {/* Popular Trips */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-bold text-sanchari-text mb-6">Popular Trips</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Gokarna Escapes</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Munnar Retreat</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Hampi Heritage</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Sunrise Treks</Link></li>
            </ul>
          </motion.div>

          {/* Support */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-bold text-sanchari-text mb-6">Support</h4>
            <ul className="space-y-4">
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Help Center</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Cancellation Policy</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Privacy Policy</Link></li>
              <li><Link href="#" className="text-sm font-medium text-gray-500 hover:text-sanchari-gold transition-colors">Terms of Service</Link></li>
            </ul>
          </motion.div>

          {/* Contact */}
          <motion.div variants={fadeUp} className="xl:col-span-1">
            <h4 className="font-bold text-sanchari-text mb-6">Contact Us</h4>
            <ul className="space-y-4 mb-8">
              <li className="text-sm font-medium text-gray-500">hello@sanchari.com</li>
              <li className="text-sm font-medium text-gray-500">+91 98765 43210</li>
            </ul>
            <div className="flex items-center gap-3">
              <Link href="#" className="w-10 h-10 rounded-full bg-sanchari-bg flex items-center justify-center text-sanchari-text hover:bg-sanchari-green hover:text-white transition-all duration-300 font-bold text-xs">
                FB
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-sanchari-bg flex items-center justify-center text-sanchari-text hover:bg-sanchari-green hover:text-white transition-all duration-300 font-bold text-xs">
                X
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-sanchari-bg flex items-center justify-center text-sanchari-text hover:bg-sanchari-green hover:text-white transition-all duration-300 font-bold text-xs">
                IG
              </Link>
              <Link href="#" className="w-10 h-10 rounded-full bg-sanchari-bg flex items-center justify-center text-sanchari-text hover:bg-sanchari-green hover:text-white transition-all duration-300 font-bold text-xs">
                YT
              </Link>
            </div>
          </motion.div>

        </motion.div>

        {/* Copyright */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5, duration: 0.8 }}
          className="pt-8 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-4"
        >
          <p className="text-sm font-medium text-gray-400">
            &copy; {new Date().getFullYear()} Sanchari. All rights reserved.
          </p>
          <p className="text-sm font-medium text-gray-400 flex items-center gap-1">
            Designed for <span className="text-sanchari-gold font-bold ml-1">Explorers</span>.
          </p>
        </motion.div>
      </div>
    </footer>
  );
}