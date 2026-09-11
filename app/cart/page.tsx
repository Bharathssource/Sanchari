"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Trash2, Calendar, MapPin, ArrowRight, ShieldCheck, Tag, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import EmptyState from "@/components/ui/EmptyState";
import { useCart } from "@/lib/cart-context";

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, totalAmount } = useCart();
  const [promoCode, setPromoCode] = useState("");
  const [discountApplied, setDiscountApplied] = useState(false);
  const [promoError, setPromoError] = useState("");

  const discountRate = discountApplied ? 0.1 : 0;
  const discountAmount = Math.round(totalAmount * discountRate);
  const finalTotal = totalAmount - discountAmount;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError("");

    if (promoCode.trim().toUpperCase() === "SANCHARI10" || promoCode.trim().toUpperCase() === "EXPLORE10") {
      setDiscountApplied(true);
    } else {
      setPromoError("Invalid code. Try 'SANCHARI10' for 10% off!");
    }
  };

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
                { label: "Booking Cart" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <ShoppingBag size={18} />
            <span>Reserved Expedition Pass</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-serif font-black tracking-tight mb-4"
          >
            Your Travel <span className="text-sanchari-gold">Cart</span>
          </motion.h1>

          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            Review your trip itinerary, select traveler counts, and proceed to instant confirmation.
          </p>
        </div>
      </section>

      {/* Cart Content Section */}
      <section className="py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[50vh]">
        {cart.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Cart Items List */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-200">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                  {cart.length} {cart.length === 1 ? "Trip in Cart" : "Trips in Cart"}
                </span>
                <button
                  onClick={clearCart}
                  className="text-xs font-bold text-rose-600 hover:text-rose-700 transition-colors cursor-pointer"
                >
                  Clear Entire Cart
                </button>
              </div>

              <AnimatePresence>
                {cart.map((item) => (
                  <motion.div
                    key={item.trip.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -50 }}
                    className="bg-white rounded-3xl p-5 sm:p-6 shadow-md border border-black/5 flex flex-col sm:flex-row gap-5 items-center justify-between"
                  >
                    {/* Image & Title */}
                    <div className="flex items-center gap-4 w-full sm:w-auto">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0">
                        <Image src={item.trip.image} alt={item.trip.title} fill sizes="(max-width: 640px) 80px, 96px" className="object-cover" />
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-sanchari-gold uppercase tracking-wider block">
                          {item.trip.duration}
                        </span>
                        <Link
                          href={`/one-day-trips/${item.trip.slug}`}
                          className="font-serif font-bold text-base sm:text-lg text-[#0F3D2E] hover:text-sanchari-gold transition-colors line-clamp-1"
                        >
                          {item.trip.title}
                        </Link>
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mt-1 font-medium">
                          <span className="flex items-center gap-1">
                            <Calendar size={13} className="text-sanchari-gold" />
                            {item.selectedDate}
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin size={13} className="text-sanchari-gold" />
                            {item.selectedPickup}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Quantity Controls & Price */}
                    <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-100">
                      {/* Quantity Selector */}
                      <div className="flex items-center gap-3 bg-[#F6F5F0] rounded-xl px-3 py-1.5">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.trip.id, item.travelers - 1)}
                          className="w-7 h-7 rounded-lg bg-white text-sm font-bold text-[#0F3D2E] hover:bg-sanchari-gold hover:text-white transition-colors cursor-pointer"
                        >
                          -
                        </button>
                        <span className="text-xs font-bold text-[#0F3D2E] min-w-[1.5rem] text-center">
                          {item.travelers}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.trip.id, item.travelers + 1)}
                          className="w-7 h-7 rounded-lg bg-white text-sm font-bold text-[#0F3D2E] hover:bg-sanchari-gold hover:text-white transition-colors cursor-pointer"
                        >
                          +
                        </button>
                      </div>

                      {/* Subtotal */}
                      <div className="text-right">
                        <span className="text-lg font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">
                          ₹{(item.trip.price * item.travelers).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-gray-400 font-medium block tabular-nums">
                          ₹{item.trip.price.toLocaleString()} x {item.travelers}
                        </span>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => removeFromCart(item.trip.id)}
                        className="p-2 text-gray-400 hover:text-rose-600 transition-colors cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Price Summary Card */}
            <div className="lg:col-span-4 bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-black/5 sticky top-28">
              <h3 className="font-serif font-bold text-xl text-[#0F3D2E] mb-6 pb-4 border-b border-gray-100">
                Order Summary
              </h3>

              {/* Promo Code Form */}
              <form onSubmit={handleApplyPromo} className="mb-6">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                  <Tag size={14} className="text-sanchari-gold" />
                  <span>Promo Code</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="SANCHARI10"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="flex-1 bg-[#F6F5F0] border border-gray-200 text-xs font-bold text-[#0F3D2E] px-3.5 py-2.5 rounded-xl uppercase outline-none focus:border-sanchari-gold"
                  />
                  <button
                    type="submit"
                    className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                {discountApplied && (
                  <p className="text-[11px] text-emerald-600 font-bold mt-2 flex items-center gap-1">
                    <CheckCircle2 size={13} />
                    <span>10% Discount Applied!</span>
                  </p>
                )}

                {promoError && <p className="text-[11px] text-rose-600 font-bold mt-2">{promoError}</p>}
              </form>

              {/* Cost Calculations */}
              <div className="space-y-3 text-xs text-gray-600 font-medium mb-6">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-bold text-[#0F3D2E] tabular-nums">₹{totalAmount.toLocaleString()}</span>
                </div>
                {discountApplied && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Special Promo Discount (10%)</span>
                    <span className="font-bold tabular-nums">-₹{discountAmount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Taxes & GST</span>
                  <span className="font-bold text-emerald-600">Included</span>
                </div>
                <div className="pt-3 border-t border-gray-100 flex justify-between text-base font-black text-[#0F3D2E]">
                  <span>Total Amount</span>
                  <span className="text-sanchari-gold font-sans font-black text-lg tracking-tight tabular-nums">₹{finalTotal.toLocaleString()}</span>
                </div>
              </div>

              {/* Checkout CTA */}
              <Link
                href="/bookings"
                className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-xs py-4 rounded-full transition-all duration-300 shadow-md flex items-center justify-center gap-2 cursor-pointer block text-center"
              >
                <span>Proceed to Reservation</span>
                <ArrowRight size={16} />
              </Link>

              <div className="mt-4 pt-4 border-t border-gray-100 text-[11px] text-gray-400 font-medium flex items-center justify-center gap-1.5">
                <ShieldCheck size={14} className="text-sanchari-gold" />
                <span>Instant Ticket Pass & 100% Refundable Guarantee</span>
              </div>
            </div>
          </div>
        ) : (
          <EmptyState
            type="cart"
            title="Your Travel Cart is Empty"
            description="You haven't reserved any trip seats yet. Explore handpicked getaways and start your adventure today!"
            actionText="Explore All Trips"
            actionHref="/search"
          />
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
