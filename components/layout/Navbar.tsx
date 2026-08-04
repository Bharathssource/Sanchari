"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X, Heart, ShoppingBag } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "One Day Trips", href: "/one-day-trips" },
    { name: "Two Day Trips", href: "/two-day-trips" },
    { name: "Sunrise Treks", href: "/sunrise-treks" },
    { name: "Upcoming Departures", href: "/upcoming" },
    { name: "About Us", href: "/about" },
    { name: "Contact", href: "/contact" },
  ];

  return (
    <>
      <motion.header
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled 
            ? "bg-[#0F3D2E]/95 backdrop-blur-md shadow-lg py-3 md:py-4 border-b border-white/10" 
            : "bg-[#0F3D2E] py-4 md:py-5"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          
          {/* Prominent Official Brand Logo with Ivory Container Badge */}
          <Link href="/" className="flex items-center gap-3.5 sm:gap-4 group shrink-0">
            {/* Preferred Ivory Badge Container for Perfect Contrast */}
            <motion.div 
              whileHover={{ scale: 1.05, boxShadow: "0 8px 25px rgba(212,175,55,0.25)" }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-2xl p-2 sm:p-2.5 shadow-[0_4px_20px_rgba(0,0,0,0.2)] flex items-center justify-center shrink-0"
            >
              <div className="relative h-10 w-10 sm:h-12 sm:w-12 md:h-[58px] md:w-[58px]">
                <Image 
                  src="/logo/official-logo.png" 
                  alt="Sanchari Official Logo" 
                  fill 
                  className="object-contain"
                  priority 
                />
              </div>
            </motion.div>
            
            <div className="flex flex-col">
              <span className="text-2xl md:text-3xl font-serif font-black tracking-tight text-white leading-none">
                Sanchari
              </span>
              <span className="text-[10px] md:text-[11px] font-semibold tracking-[0.22em] text-sanchari-gold uppercase mt-1">
                Count Memories, Not Years
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with Generous Breathing Room */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 ml-4">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`text-xs xl:text-sm font-medium transition-colors duration-200 relative py-1 ${
                    isActive ? "text-sanchari-gold font-semibold" : "text-white/90 hover:text-sanchari-gold"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavIndicator"
                      className="absolute -bottom-1 left-0 right-0 h-[2px] bg-sanchari-gold rounded-full shadow-[0_0_8px_#D4AF37]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions (Wishlist, Cart, Login/Signup) */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {/* Wishlist Heartbeat Animation */}
            <motion.button 
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Wishlist" 
              className="p-2 text-white/90 hover:text-sanchari-gold transition-colors relative rounded-full hover:bg-white/5"
            >
              <Heart size={20} strokeWidth={2} />
            </motion.button>

            {/* Cart Bounce Animation */}
            <motion.button 
              whileHover={{ y: -3, scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              aria-label="Cart" 
              className="p-2 text-white/90 hover:text-sanchari-gold transition-colors relative rounded-full hover:bg-white/5"
            >
              <ShoppingBag size={20} strokeWidth={2} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-sanchari-gold animate-pulse" />
            </motion.button>

            {/* Login Button with Glow Effect */}
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link 
                href="/login" 
                className="ml-2 bg-sanchari-gold text-[#0F3D2E] hover:bg-white text-xs xl:text-sm font-bold px-6 py-3 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.5)] block"
              >
                Login / Sign Up
              </Link>
            </motion.div>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-3 lg:hidden shrink-0">
            <button 
              aria-label="Cart" 
              className="p-1.5 text-white/90 hover:text-sanchari-gold"
            >
              <ShoppingBag size={22} />
            </button>
            <button 
              className="p-2 text-white hover:text-sanchari-gold transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

        </div>
      </motion.header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-4/5 max-w-sm bg-[#0F3D2E] text-white flex flex-col justify-between p-6 pt-28 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Drawer Brand Logo */}
              <div className="flex items-center gap-3 mb-6 pb-4 border-b border-white/10">
                <div className="bg-[#F6F5F0] border border-[#D4AF37]/30 rounded-2xl p-2 shadow-md shrink-0">
                  <div className="relative w-10 h-10">
                    <Image 
                      src="/logo/official-logo.png" 
                      alt="Sanchari Logo" 
                      fill 
                      className="object-contain" 
                    />
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-serif font-black text-white">Sanchari</span>
                  <span className="text-[9px] font-semibold text-sanchari-gold uppercase tracking-widest">Count Memories, Not Years</span>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`text-base font-serif font-medium transition-colors ${
                      pathname === link.href ? "text-sanchari-gold font-bold" : "text-white/90 hover:text-sanchari-gold"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 flex flex-col gap-4">
                <div className="flex items-center gap-4 justify-around py-2">
                  <button className="flex items-center gap-2 text-sm text-white/90 hover:text-sanchari-gold">
                    <Heart size={18} /> Wishlist
                  </button>
                  <button className="flex items-center gap-2 text-sm text-white/90 hover:text-sanchari-gold">
                    <ShoppingBag size={18} /> Cart
                  </button>
                </div>
                <Link 
                  href="/login" 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full text-center bg-sanchari-gold text-[#0F3D2E] text-sm font-bold uppercase tracking-wider py-3 rounded-full hover:bg-white transition-colors shadow-md"
                >
                  Login / Sign Up
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
