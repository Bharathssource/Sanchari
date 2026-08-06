"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X, Heart, ShoppingBag, LogOut, Ticket, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const pathname = usePathname();
  const { wishlist } = useWishlist();
  const { user, isLoggedIn, logout } = useAuth();
  const { cartCount } = useCart();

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
                  sizes="(max-width: 640px) 40px, (max-width: 768px) 48px, 58px"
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
            <motion.div whileHover={{ scale: 1.15 }} whileTap={{ scale: 0.9 }}>
              <Link 
                href="/wishlist" 
                aria-label="Wishlist" 
                className="p-2 text-white/90 hover:text-sanchari-gold transition-colors relative rounded-full hover:bg-white/5 block"
              >
                <Heart size={20} strokeWidth={2} className={wishlist.length > 0 ? "fill-sanchari-gold text-sanchari-gold" : ""} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            </motion.div>

            {/* Cart Button with Numeric Badge Counter */}
            <motion.div whileHover={{ y: -3, scale: 1.1 }} whileTap={{ scale: 0.9 }}>
              <Link 
                href="/cart" 
                aria-label="Cart" 
                className="p-2 text-white/90 hover:text-sanchari-gold transition-colors relative rounded-full hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold block"
              >
                <ShoppingBag size={20} strokeWidth={2} />
                <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              </Link>
            </motion.div>

            {/* Login / User Dropdown */}
            {isLoggedIn && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-2 bg-[#F6F5F0]/10 border border-sanchari-gold/40 hover:border-sanchari-gold text-white px-3 py-1.5 rounded-full transition-all cursor-pointer"
                >
                  <div className="w-7 h-7 rounded-full bg-sanchari-gold text-[#0F3D2E] font-bold text-xs flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-bold max-w-[100px] truncate">{user.name}</span>
                  <ChevronDown size={14} className="text-sanchari-gold" />
                </button>

                <AnimatePresence>
                  {isUserDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-3 w-56 bg-[#0F3D2E] border border-sanchari-gold/30 text-white rounded-2xl shadow-2xl p-2 z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-white/10 mb-1">
                        <p className="font-serif font-bold text-sm text-sanchari-gold">{user.name}</p>
                        <p className="text-[11px] text-gray-300 truncate">{user.email}</p>
                      </div>

                      <Link
                        href="/bookings"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-white/90 hover:text-sanchari-gold hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <Ticket size={16} className="text-sanchari-gold" />
                        <span>My Bookings</span>
                      </Link>

                      <Link
                        href="/wishlist"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-white/90 hover:text-sanchari-gold hover:bg-white/5 rounded-xl transition-colors"
                      >
                        <Heart size={16} className="text-sanchari-gold" />
                        <span>Wishlist ({wishlist.length})</span>
                      </Link>

                      <button
                        onClick={() => {
                          setIsUserDropdownOpen(false);
                          logout();
                        }}
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-300 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-colors mt-1 border-t border-white/10 pt-2 cursor-pointer"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link 
                  href="/login" 
                  className="ml-2 bg-sanchari-gold text-[#0F3D2E] hover:bg-white text-xs xl:text-sm font-bold px-6 py-3 rounded-full transition-all duration-300 shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:shadow-[0_0_20px_rgba(255,255,255,0.5)] block"
                >
                  Login / Sign Up
                </Link>
              </motion.div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-3 lg:hidden shrink-0">
            <Link 
              href="/cart"
              aria-label="Cart" 
              className="p-1.5 text-white/90 hover:text-sanchari-gold transition-colors relative"
            >
              <ShoppingBag size={22} />
              <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            </Link>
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
                      sizes="40px"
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
                  <Link 
                    href="/wishlist" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-white/90 hover:text-sanchari-gold"
                  >
                    <Heart size={18} className={wishlist.length > 0 ? "text-sanchari-gold fill-sanchari-gold" : ""} /> Wishlist {wishlist.length > 0 && `(${wishlist.length})`}
                  </Link>
                  <Link 
                    href="/cart" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 text-sm text-white/90 hover:text-sanchari-gold"
                  >
                    <ShoppingBag size={18} /> Cart ({cartCount})
                  </Link>
                </div>
                {isLoggedIn && user ? (
                  <div className="flex flex-col gap-2">
                    <div className="p-3 bg-white/5 rounded-2xl border border-white/10 mb-1">
                      <p className="font-serif font-bold text-sm text-sanchari-gold">{user.name}</p>
                      <p className="text-xs text-gray-300">{user.email}</p>
                    </div>
                    <Link
                      href="/bookings"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full text-center bg-sanchari-gold text-[#0F3D2E] text-xs font-bold uppercase tracking-wider py-3 rounded-full hover:bg-white transition-colors shadow-md flex items-center justify-center gap-2"
                    >
                      <Ticket size={16} /> My Bookings
                    </Link>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        logout();
                      }}
                      className="w-full text-center bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-wider py-2.5 rounded-full hover:bg-rose-500 hover:text-white transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                ) : (
                  <Link 
                    href="/login" 
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="w-full text-center bg-sanchari-gold text-[#0F3D2E] text-sm font-bold uppercase tracking-wider py-3 rounded-full hover:bg-white transition-colors shadow-md block"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
