"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY >= 80) {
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
    { name: "Destinations", href: "/destinations" },
    { name: "Experiences", href: "/experiences" },
    { name: "About", href: "/about" },
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`fixed w-full z-50 transition-colors duration-500 ${
          isScrolled 
            ? "bg-white/90 backdrop-blur-md shadow-sm py-4" 
            : "bg-transparent py-6"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex justify-between items-center">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group relative z-50">
            <div className="relative w-8 h-8 md:w-10 md:h-10">
              <Image 
                src="/images/logo/logo.png" 
                alt="Sanchari Logo" 
                fill 
                className="object-contain" 
              />
            </div>
            <span className={`text-2xl font-serif font-black tracking-tight transition-colors duration-500 ${isScrolled ? "text-sanchari-green" : "text-white"}`}>
              Sanchari
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`text-sm font-bold uppercase tracking-wider transition-colors duration-300 relative group ${
                    isScrolled ? "text-sanchari-text hover:text-sanchari-gold" : "text-white/90 hover:text-white"
                  }`}
                >
                  {link.name}
                  {/* Active Indicator / Hover Underline */}
                  <span className={`absolute -bottom-2 left-0 h-[2px] bg-sanchari-gold transition-all duration-300 ${
                    isActive ? "w-full" : "w-0 group-hover:w-full"
                  }`} />
                </Link>
              );
            })}
          </div>

          {/* Book Now Button (Desktop) */}
          <div className="hidden md:block">
            <Link 
              href="/book" 
              className={`px-6 py-3 text-sm font-bold tracking-wider uppercase transition-all duration-300 border ${
                isScrolled 
                  ? "border-sanchari-green text-sanchari-green hover:bg-sanchari-green hover:text-white" 
                  : "border-white text-white hover:bg-white hover:text-sanchari-green"
              }`}
            >
              Book Now
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden relative z-50 p-2"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? (
              <X size={28} className="text-sanchari-text" />
            ) : (
              <Menu size={28} className={`transition-colors duration-500 ${isScrolled ? "text-sanchari-text" : "text-white"}`} />
            )}
          </button>

        </div>
      </motion.nav>

      {/* Mobile Menu Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          >
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-3/4 sm:w-1/2 bg-white flex flex-col justify-center px-8"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col gap-8">
                {navLinks.map((link) => (
                  <Link 
                    key={link.name} 
                    href={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-2xl font-serif font-bold text-sanchari-text hover:text-sanchari-gold transition-colors"
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-8 border-t border-gray-100">
                  <Link 
                    href="/book" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="inline-block px-8 py-4 bg-sanchari-green text-white text-sm font-bold uppercase tracking-wider hover:bg-sanchari-gold transition-colors"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
