"use client";

import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { useWishlist } from "@/lib/wishlist-context";
import TripCard from "@/components/ui/TripCard";
import EmptyState from "@/components/ui/EmptyState";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function WishlistPage() {
  const { wishlist } = useWishlist();

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 bg-[#0F3D2E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Saved Wishlist" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Heart size={18} className="fill-sanchari-gold text-sanchari-gold" />
            <span>Your Personal Bucket List</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-serif font-black tracking-tight mb-4"
          >
            Saved <span className="text-sanchari-gold">Wishlist</span>
          </motion.h1>

          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            {wishlist.length > 0
              ? `You have saved ${wishlist.length} luxury trip ${wishlist.length === 1 ? "experience" : "experiences"} to your bucket list.`
              : "Save your favorite trip adventures here and plan your dream weekend escape."}
          </p>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[50vh]">
        {wishlist.length > 0 ? (
          <div>
            <div className="flex justify-between items-center mb-8 pb-4 border-b border-gray-200">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                {wishlist.length} Saved {wishlist.length === 1 ? "Trip" : "Trips"}
              </span>
              <Link
                href="/search"
                className="text-xs font-bold text-[#0F3D2E] hover:text-sanchari-gold flex items-center gap-1.5 transition-colors"
              >
                <span>Explore More Trips</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
              <AnimatePresence>
                {wishlist.map((trip) => (
                  <motion.div
                    key={trip.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.3 }}
                  >
                    <TripCard trip={trip} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <EmptyState
            type="wishlist"
            title="Your Wishlist is Empty"
            description="Explore our handpicked Karnataka & Kerala travel experiences and tap the heart icon on any card to save your dream escapes here."
            actionText="Discover All Adventures"
            actionHref="/search"
          />
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
