"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { Menu, X, Heart, ShoppingBag, LogOut, Ticket, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { siteConfig } from "@/data/site-config";
import { mediaConfig } from "@/data/media-config";

export interface NavItemProp {
  name: string;
  href: string;
  isVisible?: boolean;
  isExternal?: boolean;
}

export default function Navbar({
  noticeBar,
  logoSrc,
  logoHref,
  navItems,
}: {
  noticeBar?: React.ReactNode;
  logoSrc?: string;
  logoHref?: string;
  navItems?: NavItemProp[];
} = {}) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const pathname = usePathname();
  const { wishlist } = useWishlist();
  const { user, isLoggedIn, logout } = useAuth();
  const { cartCount } = useCart();

  const [dynamicLogo, setDynamicLogo] = useState<string | null>(null);
  const [activePreviewQuery, setActivePreviewQuery] = useState<string | null>(null);
  const [logoSettings, setLogoSettings] = useState({
    logoDesktopSize: "28",
    logoMobileSize: "24",
    logoEmblemScale: "1.18",
    logoEmblemWordmarkGap: "1.5",
    logoFooterSize: "24",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const paramLogo = params.get("preview_logo");
      if (paramLogo && ["1", "2", "3"].includes(paramLogo)) {
        setActivePreviewQuery(paramLogo);
      }
    }

    fetch("/api/v1/site-settings")
      .then((res) => res.json())
      .then((data) => {
        if (data?.siteLogo) {
          setDynamicLogo(data.siteLogo);
        }
        // Load logo presentation settings
        if (data?.logoDesktopSize) setLogoSettings(prev => ({ ...prev, logoDesktopSize: data.logoDesktopSize }));
        if (data?.logoMobileSize) setLogoSettings(prev => ({ ...prev, logoMobileSize: data.logoMobileSize }));
        if (data?.logoEmblemScale) setLogoSettings(prev => ({ ...prev, logoEmblemScale: data.logoEmblemScale }));
        if (data?.logoEmblemWordmarkGap) setLogoSettings(prev => ({ ...prev, logoEmblemWordmarkGap: data.logoEmblemWordmarkGap }));
        if (data?.logoFooterSize) setLogoSettings(prev => ({ ...prev, logoFooterSize: data.logoFooterSize }));
      })
      .catch(() => {});
  }, []);

  const previewQueryLogo = useMemo(() => {
    if (activePreviewQuery === "1") return "/logo-preview/logo-option-1.png";
    if (activePreviewQuery === "2") return "/logo-preview/logo-option-2.png";
    if (activePreviewQuery === "3") return "/logo-preview/logo-option-3.png";
    return null;
  }, [activePreviewQuery]);

  const brandLinkHref = logoHref || (activePreviewQuery ? `/?preview_logo=${activePreviewQuery}` : "/");
  const effectiveLogo = previewQueryLogo || logoSrc || dynamicLogo || mediaConfig.logos.official || "/logo-preview/logo-option-3.png";
  const isLogo3 = Boolean(
    effectiveLogo && (
      effectiveLogo.includes("logo-option-3") ||
      effectiveLogo.includes("logo-3") ||
      effectiveLogo.includes("option-3")
    )
  );

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrolled = window.scrollY >= 40;
          setIsScrolled((prev) => (prev !== scrolled ? scrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const defaultNavLinks = [
    { name: "One Day Trips", href: "/one-day-trips" },
    { name: "Two Day Trips", href: "/two-day-trips" },
    { name: "Three Day Trips", href: "/three-day-trips" },
    { name: "Sunrise Treks", href: "/sunrise-treks" },
    { name: "Upcoming Departures", href: "/upcoming" },
  ];

  const activeNavLinks =
    navItems && navItems.length > 0
      ? navItems.filter((item) => item.isVisible !== false)
      : defaultNavLinks;

  const isHomepage = pathname === "/";

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        className="fixed top-0 left-0 right-0 z-50 pointer-events-auto"
      >
        {/* Integrated Promotional Announcement Notice Bar */}
        {noticeBar && (
          <div
            className={`w-full transition-all duration-300 overflow-hidden ${
              isScrolled ? "max-h-0 opacity-0 pointer-events-none" : "max-h-24 opacity-100"
            }`}
          >
            {noticeBar}
          </div>
        )}

        {/* Main Navigation Bar Container */}
        <div
          className={`w-full transition-all duration-300 ${
            !isHomepage
              ? "bg-[#09261D] shadow-xl border-b border-white/10 py-3 md:py-3.5"
              : isScrolled
              ? "bg-[#09261D]/95 backdrop-blur-md shadow-2xl py-2.5 md:py-3 border-b border-white/10"
              : "bg-gradient-to-b from-[#09261D]/60 via-[#09261D]/20 to-transparent py-2.5 sm:py-3 lg:py-3.5 border-b border-white/5"
          }`}
        >
          <div className="max-w-[1536px] mx-auto px-3 sm:px-4 lg:px-3.5 xl:px-8 flex items-center justify-between gap-1.5 lg:gap-2 xl:gap-4">
          
          {/* Prominent Official Brand Logo - Direct Integration */}
          <Link href={brandLinkHref} className={`flex items-center gap-[${logoSettings.logoEmblemWordmarkGap}rem] lg:gap-[${logoSettings.logoEmblemWordmarkGap}rem] xl:gap-[${parseFloat(logoSettings.logoEmblemWordmarkGap) + 1}rem] group shrink-0 min-w-0`}>
            <div className={`relative h-7 w-7 sm:h-8 sm:w-8 lg:h-8 lg:w-8 xl:h-10 xl:w-10 2xl:h-[44px] 2xl:w-[44px] shrink-0 ${isLogo3 ? `scale-[${logoSettings.logoEmblemScale}]` : ""}`}>
              <Image 
                src={effectiveLogo} 
                alt={`${siteConfig.brand.name} Official Logo`} 
                fill 
                sizes={`(max-width: 640px) ${logoSettings.logoDesktopSize}px, (max-width: 1024px) ${parseInt(logoSettings.logoDesktopSize) + 8}px, (max-width: 1280px) ${parseInt(logoSettings.logoDesktopSize) + 20}px, ${logoSettings.logoDesktopSize}px`}
                className={`object-contain ${isLogo3 ? `scale-[${logoSettings.logoEmblemScale}]` : ""}`}
                style={isLogo3 ? { transform: `scale(${logoSettings.logoEmblemScale})` } : undefined}
                priority 
              />
            </div>
            
            <div className="flex flex-col min-w-0">
              <span className="text-xl sm:text-2xl lg:text-xl xl:text-2.5xl 2xl:text-3xl font-serif font-black tracking-tight text-white leading-none">
                {siteConfig.brand.name}
              </span>
              <span className="text-[8px] sm:text-[8.5px] lg:text-[8px] xl:text-[10px] 2xl:text-[11px] font-semibold tracking-[0.1em] lg:tracking-[0.12em] xl:tracking-[0.2em] text-sanchari-gold uppercase mt-0.5 sm:mt-1 truncate max-w-[130px] xs:max-w-[180px] lg:max-w-[160px] xl:max-w-none">
                {siteConfig.brand.tagline}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links with Generous Breathing Room */}
          <nav className="hidden lg:flex items-center gap-1 lg:gap-1.5 xl:gap-3 2xl:gap-5 ml-1 lg:ml-1.5 xl:ml-3">
            {activeNavLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link 
                  key={link.name} 
                  href={link.href}
                  className={`text-[11px] xl:text-[13px] 2xl:text-sm font-medium transition-colors duration-200 relative px-1 xl:px-1.5 py-1 whitespace-nowrap ${
                    isActive ? "text-sanchari-gold font-semibold" : "text-white/90 hover:text-sanchari-gold"
                  }`}
                >
                  {link.name}
                  {isActive && (
                    <motion.div 
                      layoutId="activeNavIndicator"
                      className="absolute -bottom-1 left-0 right-0 h-[1.5px] bg-sanchari-gold rounded-full"
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop Actions (Wishlist, Cart, Login/Signup) */}
          <div className="hidden lg:flex items-center gap-1.5 lg:gap-2 xl:gap-3 shrink-0">
            {/* Wishlist Button */}
            <div>
              <Link 
                href="/wishlist" 
                aria-label="Wishlist" 
                className="p-1.5 xl:p-2 text-white/90 hover:text-sanchari-gold transition-all duration-200 relative rounded-full hover:bg-white/5 hover:scale-105 block"
              >
                <Heart size={16} strokeWidth={2} className={`xl:w-5 xl:h-5 ${wishlist.length > 0 ? "fill-sanchari-gold text-sanchari-gold" : ""}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                    {wishlist.length}
                  </span>
                )}
              </Link>
            </div>

            {/* Cart Button with Numeric Badge Counter */}
            <div>
              <Link 
                href="/cart" 
                aria-label="Cart" 
                className="p-1.5 xl:p-2 text-white/90 hover:text-sanchari-gold transition-all duration-200 relative rounded-full hover:bg-white/5 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sanchari-gold block"
              >
                <ShoppingBag size={16} strokeWidth={2} className="xl:w-5 xl:h-5" />
                <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                  {cartCount}
                </span>
              </Link>
            </div>

            {/* Login / User Dropdown */}
            {isLoggedIn && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                  className="flex items-center gap-1.5 xl:gap-2 bg-[#F6F5F0]/10 border border-sanchari-gold/40 hover:border-sanchari-gold text-white px-2.5 xl:px-3 py-1 xl:py-1.5 rounded-full transition-all cursor-pointer"
                >
                  <div className="w-6 h-6 xl:w-7 xl:h-7 rounded-full bg-sanchari-gold text-[#0F3D2E] font-bold text-xs flex items-center justify-center">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-bold max-w-[80px] xl:max-w-[100px] truncate">{user.name}</span>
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
                        className="w-full text-left flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-stone-300 hover:text-sanchari-gold hover:bg-white/5 rounded-xl transition-colors mt-1 border-t border-white/10 pt-2 cursor-pointer"
                      >
                        <LogOut size={16} />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center gap-1 xl:gap-2 ml-0.5 lg:ml-1">
                <Link 
                  href="/login" 
                  className="text-[11px] xl:text-sm font-semibold text-white/90 hover:text-sanchari-gold transition-colors px-2 xl:px-3 py-1 xl:py-1.5 rounded-full hover:bg-white/5 whitespace-nowrap"
                >
                  Log In
                </Link>
                <Link 
                  href="/signup" 
                  className="bg-sanchari-gold text-[#0F3D2E] hover:bg-[#F6F5F0] text-[11px] xl:text-sm font-bold px-3 xl:px-4.5 py-1 xl:py-2 rounded-full transition-all duration-300 shadow-md whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex items-center gap-1.5 sm:gap-3 lg:hidden shrink-0">
            <Link 
              href="/cart"
              aria-label="Cart" 
              className="p-1 sm:p-1.5 text-white/90 hover:text-sanchari-gold transition-colors relative"
            >
              <ShoppingBag size={20} className="sm:w-[22px] sm:h-[22px]" />
              <span className="absolute -top-1 -right-1 bg-sanchari-gold text-[#0F3D2E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center shadow-md">
                {cartCount}
              </span>
            </Link>
            <button 
              className="p-1 sm:p-1.5 text-white hover:text-sanchari-gold transition-colors cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X size={24} className="sm:w-7 sm:h-7" /> : <Menu size={24} className="sm:w-7 sm:h-7" />}
            </button>
          </div>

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
              {/* Drawer Brand Logo - Direct Integration */}
              <Link 
                href={brandLinkHref}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 mb-6 pb-4 border-b border-white/10 group cursor-pointer"
              >
                <div className={`relative w-[${logoSettings.logoMobileSize}px] h-[${logoSettings.logoMobileSize}px] shrink-0`}>
                  <Image 
                    src={effectiveLogo} 
                    alt={`${siteConfig.brand.name} Logo`} 
                    fill 
                    sizes={`${logoSettings.logoMobileSize}px`}
                    className={`object-contain ${isLogo3 ? `scale-[${logoSettings.logoEmblemScale}]` : ""}`}
                    style={isLogo3 ? { transform: `scale(${logoSettings.logoEmblemScale})` } : undefined}
                  />
                </div>
                <div className="flex flex-col">
                  <span className="text-2xl font-serif font-black text-white">{siteConfig.brand.name}</span>
                  <span className="text-[9px] font-semibold text-sanchari-gold uppercase tracking-widest">{siteConfig.brand.tagline}</span>
                </div>
              </Link>

              <div className="flex flex-col gap-4">
                {activeNavLinks.map((link) => (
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
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link 
                      href="/login" 
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full text-center bg-white/10 text-white hover:bg-white/20 text-xs font-bold uppercase tracking-wider py-3 rounded-full border border-white/20 transition-colors block"
                    >
                      Log In
                    </Link>
                    <Link 
                      href="/signup" 
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="w-full text-center bg-sanchari-gold text-[#0F3D2E] hover:bg-white text-xs font-bold uppercase tracking-wider py-3 rounded-full transition-colors shadow-md block"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
