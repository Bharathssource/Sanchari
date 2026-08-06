"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Plus, CheckCircle, X } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function ReviewsPage() {
  const [isWriteModalOpen, setIsWriteModalOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [newReview, setNewReview] = useState({
    name: "",
    trip: "",
    rating: 5,
    comment: "",
  });

  const reviewsList = [
    {
      id: "rev-1",
      name: "Ananya Sharma",
      avatar: "/images/reviews/user-1.jpg",
      trip: "Skandagiri Sunrise Trek",
      rating: 5,
      date: "August 2, 2026",
      comment: "Floating above a literal bed of clouds at 5:30 AM was one of the most magical experiences of my life! Sanchari trek leads were super helpful, organized, and encouraging.",
    },
    {
      id: "rev-2",
      name: "Rohan Varma",
      avatar: "/images/reviews/user-2.jpg",
      trip: "Coorg Coffee & Waterfalls",
      rating: 5,
      date: "July 28, 2026",
      comment: "Super smooth organization! The homestay food was authentic Kodava style, bonfire night was super fun, and the Mandalpatti jeep safari was thrilling.",
    },
    {
      id: "rev-3",
      name: "Priya Nair",
      avatar: "/images/reviews/user-3.jpg",
      trip: "Gokarna Beach Cliff Trek",
      rating: 5,
      date: "July 20, 2026",
      comment: "As a solo female traveler, safety was my biggest concern. Sanchari made me feel 100% comfortable and safe. Made so many amazing new friends on the trip!",
    },
    {
      id: "rev-4",
      name: "Siddharth Rao",
      avatar: "/images/reviews/user-4.jpg",
      trip: "Chikmagalur Mullayanagiri Peak",
      rating: 5,
      date: "July 15, 2026",
      comment: "Punctual bus pickup, clean luxury traveler, great breakfast, and certified trek leads. Sanchari is definitely my go-to for weekend trips now.",
    },
    {
      id: "rev-5",
      name: "Meera Krishnan",
      avatar: "/images/reviews/user-5.jpg",
      trip: "Hampi Ruins & Coracle Expedition",
      rating: 5,
      date: "July 04, 2026",
      comment: "The coracle boat ride and sunset from Anjanadri hill were breathtaking. Highly recommend Sanchari to anyone wanting premium weekend getaways!",
    },
  ];

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setIsWriteModalOpen(false);
      setNewReview({ name: "", trip: "", rating: 5, comment: "" });
    }, 2500);
  };

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Traveler Reviews" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Star size={18} className="fill-sanchari-gold text-sanchari-gold" />
            <span>1,200+ Verified 5-Star Reviews</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Traveler <span className="text-sanchari-gold">Testimonials</span>
          </motion.h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
            Real stories and unedited reviews from explorers who count memories with Sanchari.
          </p>

          <button
            onClick={() => setIsWriteModalOpen(true)}
            className="bg-sanchari-gold text-[#0F3D2E] hover:bg-white font-bold text-xs sm:text-sm px-6 py-3 rounded-full transition-all duration-300 shadow-xl inline-flex items-center gap-2"
          >
            <Plus size={18} />
            <span>Write a Review</span>
          </button>
        </div>
      </section>

      {/* Summary Score Bar */}
      <section className="bg-white border-b border-gray-100 py-10 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-3 gap-8 items-center text-center sm:text-left divide-y sm:divide-y-0 sm:divide-x divide-gray-100">
          <div className="flex flex-col items-center">
            <span className="text-5xl font-serif font-black text-[#0F3D2E] mb-1">4.9</span>
            <div className="flex text-amber-400 gap-1 mb-1">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} size={18} fill="currentColor" />
              ))}
            </div>
            <span className="text-xs font-bold text-gray-500">Overall Rating Score</span>
          </div>

          <div className="pt-4 sm:pt-0 sm:pl-8 space-y-1.5 text-xs text-gray-600 font-medium">
            <div className="flex items-center gap-2">
              <span className="w-12 font-bold">5 Stars</span>
              <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                <div className="bg-sanchari-gold h-full w-[94%]" />
              </div>
              <span className="w-8 text-right">94%</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-12 font-bold">4 Stars</span>
              <div className="flex-1 bg-gray-200 h-2 rounded-full overflow-hidden">
                <div className="bg-sanchari-gold h-full w-[5%]" />
              </div>
              <span className="w-8 text-right">5%</span>
            </div>
          </div>

          <div className="pt-4 sm:pt-0 sm:pl-8 text-center sm:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-sanchari-gold block mb-1">
              Verified Experience
            </span>
            <p className="text-xs text-gray-600 leading-relaxed font-medium">
              100% genuine reviews submitted by registered travelers after trip completion.
            </p>
          </div>
        </div>
      </section>

      {/* Reviews List */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="space-y-6">
          {reviewsList.map((rev) => (
            <motion.div
              key={rev.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-6 sm:p-8 shadow-md border border-black/5 flex flex-col sm:flex-row gap-6 items-start"
            >
              <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-sanchari-gold shrink-0">
                <Image src={rev.avatar} alt={rev.name} fill sizes="56px" className="object-cover" />
              </div>

              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-serif font-bold text-[#0F3D2E] text-base">{rev.name}</h4>
                    <span className="text-xs font-bold text-sanchari-gold">{rev.trip}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <div className="flex text-amber-400 gap-0.5">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={14} fill="currentColor" />
                      ))}
                    </div>
                    <span>• {rev.date}</span>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-gray-600 leading-relaxed font-medium">
                  &quot;{rev.comment}&quot;
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Write Review Modal */}
      <AnimatePresence>
        {isWriteModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative"
            >
              <button
                onClick={() => setIsWriteModalOpen(false)}
                className="absolute top-6 right-6 text-gray-400 hover:text-[#0F3D2E]"
              >
                <X size={24} />
              </button>

              <h3 className="text-2xl font-serif font-bold text-[#0F3D2E] mb-1">Write a Review</h3>
              <p className="text-xs text-gray-500 mb-6">Share your Sanchari trip experience with fellow travelers.</p>

              {submitted ? (
                <div className="bg-emerald-50 text-emerald-800 p-6 rounded-2xl text-center">
                  <CheckCircle size={40} className="mx-auto mb-2 text-emerald-600" />
                  <h4 className="font-bold text-base">Thank You!</h4>
                  <p className="text-xs">Your review has been submitted for approval.</p>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Priya Sharma"
                      value={newReview.name}
                      onChange={(e) => setNewReview({ ...newReview, name: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-xs rounded-xl p-3 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Trip Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Skandagiri Sunrise Trek"
                      value={newReview.trip}
                      onChange={(e) => setNewReview({ ...newReview, trip: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-xs rounded-xl p-3 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Rating</label>
                    <select
                      value={newReview.rating}
                      onChange={(e) => setNewReview({ ...newReview, rating: Number(e.target.value) })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-xs rounded-xl p-3 focus:outline-none"
                    >
                      <option value={5}>5 Stars - Outstanding</option>
                      <option value={4}>4 Stars - Great</option>
                      <option value={3}>3 Stars - Average</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-600 mb-1">Review Comments</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Tell us about the trek, guide, food, and transport..."
                      value={newReview.comment}
                      onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-xs rounded-xl p-3 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#0F3D2E] text-sanchari-gold font-bold text-xs py-3.5 rounded-xl hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
