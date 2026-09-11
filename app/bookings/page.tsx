"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Ticket, ArrowRight, CheckCircle2 } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import { useAuth } from "@/lib/auth-context";
import EmptyState from "@/components/ui/EmptyState";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { siteConfig } from "@/data/site-config";

export default function BookingsPage() {
  const { bookings, isLoaded } = useAuth();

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
                { label: "My Bookings" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Ticket size={18} />
            <span>Confirmed Trip Reservations</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl font-serif font-black tracking-tight mb-4"
          >
            My <span className="text-sanchari-gold">Bookings</span>
          </motion.h1>

          <p className="text-gray-300 text-sm sm:text-base max-w-xl mx-auto">
            Manage your upcoming trip itineraries, pickup schedules, and ticket passes.
          </p>
        </div>
      </section>

      {/* Bookings List Section */}
      <section className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[50vh]">
        {!isLoaded ? (
          <div className="space-y-4 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
            <div className="h-44 bg-gray-100 rounded-3xl" />
            <div className="h-44 bg-gray-100 rounded-3xl" />
          </div>
        ) : bookings && bookings.length > 0 ? (
          <div className="space-y-6">
            <div className="flex justify-between items-center pb-4 border-b border-gray-200">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">
                {bookings.length} Active {bookings.length === 1 ? "Reservation" : "Reservations"}
              </span>
              <Link
                href="/search"
                className="text-xs font-bold text-[#0F3D2E] hover:text-sanchari-gold flex items-center gap-1.5 transition-colors"
              >
                <span>Book Another Adventure</span>
                <ArrowRight size={14} />
              </Link>
            </div>

            {bookings.map((b) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl overflow-hidden shadow-md border border-black/5 flex flex-col md:flex-row"
              >
                {/* Image */}
                <div className="relative h-48 md:h-auto md:w-64 shrink-0 overflow-hidden">
                  <Image src={b.tripImage} alt={b.tripTitle} fill sizes="(max-width: 768px) 100vw, 256px" className="object-cover" />
                  <div className="absolute top-3 left-3 bg-[#0F3D2E]/90 text-sanchari-gold text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    {b.id}
                  </div>
                </div>

                {/* Info */}
                <div className="p-6 md:p-8 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <h3 className="font-serif font-bold text-xl text-[#0F3D2E]">{b.tripTitle}</h3>
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <CheckCircle2 size={13} />
                        <span>{b.status}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 my-4 text-xs text-gray-600 font-medium">
                      <div className="flex items-center gap-2">
                        <Calendar size={15} className="text-sanchari-gold" />
                        <span>Departure: <strong className="text-[#0F3D2E]">{b.date}</strong></span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users size={15} className="text-sanchari-gold" />
                        <span>Travelers: <strong className="text-[#0F3D2E]">{b.travelers} Persons</strong></span>
                      </div>
                      <div className="flex items-center gap-2 sm:col-span-2">
                        <MapPin size={15} className="text-sanchari-gold shrink-0" />
                        <span>Pickup Point: <strong className="text-[#0F3D2E]">{b.pickupPoint}</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                    <div className="flex flex-col">
                      <span className="text-[10px] text-gray-400 uppercase font-bold">Total Amount Paid</span>
                      <span className="text-xl font-sans font-black text-[#0F3D2E] tracking-tight tabular-nums">₹{b.totalAmount.toLocaleString()}</span>
                    </div>

                    <a
                      href={siteConfig.contact.whatsapp.url}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] text-xs font-bold px-5 py-2.5 rounded-full transition-all duration-300 shadow-sm"
                    >
                      Get Support Ticket
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState
            type="bookings"
            title="No Bookings Yet"
            description="You have no active trip reservations right now. Ready for your next weekend escape?"
            actionText="Discover Trips & Book Now"
            actionHref="/search"
          />
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
