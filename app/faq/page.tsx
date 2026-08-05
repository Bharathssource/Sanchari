"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, ChevronDown, HelpCircle } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

interface FaqItemData {
  category: string;
  question: string;
  answer: string;
}

export default function FaqPage() {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const categories = ["All", "Bookings & Payments", "Safety & Treks", "Cancellations", "Pickups & Transport"];

  const faqs: FaqItemData[] = [
    {
      category: "Bookings & Payments",
      question: "How do I book a trip on Sanchari?",
      answer: "You can book directly on our website by selecting your preferred trip, choosing your date and pickup point, and making a secure payment. You will receive an instant confirmation email and WhatsApp ticket.",
    },
    {
      category: "Bookings & Payments",
      question: "Can I pay a partial deposit to reserve my seat?",
      answer: "Yes! For 2-day trips, we offer a partial advance reservation deposit option. The remaining balance can be paid on the day of departure.",
    },
    {
      category: "Safety & Treks",
      question: "Are Sanchari night treks safe for solo female travelers?",
      answer: "Safety is our single highest priority. Every Sanchari trip has certified mountain leads, dedicated female trek guides, and first-aid kits. Over 45% of our travelers are solo female adventurers.",
    },
    {
      category: "Safety & Treks",
      question: "What fitness level is required for sunrise treks?",
      answer: "Most of our 1-day sunrise treks (like Skandagiri or Nandi Hills) are moderate and beginner-friendly. Basic fitness and stamina to walk for 2-3 hours is all you need.",
    },
    {
      category: "Cancellations",
      question: "What is Sanchari's cancellation and refund policy?",
      answer: "Full refunds (minus minor gateway fee) are issued for cancellations made 5+ days prior to departure. You can also transfer your ticket to a friend or reschedule to a future weekend date.",
    },
    {
      category: "Pickups & Transport",
      question: "Where are the pickup points in Bengaluru?",
      answer: "We provide multiple accessible pickup locations across Bengaluru including Indiranagar Metro, Silk Board, Hebbal, Yeshwanthpur, and Electronic City.",
    },
    {
      category: "Pickups & Transport",
      question: "What type of vehicles are used for trips?",
      answer: "We use high-end, comfortable AC Tempo Travelers and luxury Mini-buses equipped with pushback seats, charging ports, and ample luggage space.",
    },
    {
      category: "Safety & Treks",
      question: "What happens if it rains heavily during the trek?",
      answer: "In case of light drizzle, we provide rain ponchos. If severe weather or forest department warnings occur, we reschedule the trek or offer full credit refund.",
    },
  ];

  const filteredFaqs = faqs.filter((faq) => {
    const matchesCat = activeCategory === "All" || faq.category === activeCategory;
    const matchesSearch =
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Help & FAQ" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <HelpCircle size={18} />
            <span>Help Center & Answers</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Frequently Asked <span className="text-sanchari-gold">Questions</span>
          </motion.h1>

          {/* Search Box */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-3 rounded-full border border-white/20 shadow-2xl flex items-center gap-3"
          >
            <Search className="text-sanchari-gold ml-3" size={20} />
            <input
              type="text"
              placeholder="Search your question (e.g. safety, cancellation, pickups)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-transparent text-white placeholder-white/60 text-sm focus:outline-none pr-4"
            />
          </motion.div>
        </div>
      </section>

      {/* Category Pills & FAQ Accordions */}
      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Category Pills */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-10 hide-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-bold px-5 py-2.5 rounded-full transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? "bg-[#0F3D2E] text-sanchari-gold shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-200 border border-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Accordions */}
        {filteredFaqs.length > 0 ? (
          <div className="space-y-4">
            {filteredFaqs.map((faq, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm transition-all"
              >
                <button
                  onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                  className="w-full text-left p-6 flex items-center justify-between font-serif font-bold text-[#0F3D2E] text-base sm:text-lg"
                >
                  <span className="pr-4">{faq.question}</span>
                  <ChevronDown
                    size={20}
                    className={`transition-transform duration-300 text-sanchari-gold shrink-0 ${
                      openIndex === idx ? "rotate-180" : ""
                    }`}
                  />
                </button>

                <AnimatePresence>
                  {openIndex === idx && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="px-6 pb-6 text-xs sm:text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-4 font-medium"
                    >
                      {faq.answer}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-3xl border border-gray-200 p-8">
            <HelpCircle size={40} className="text-sanchari-gold mx-auto mb-3" />
            <h3 className="font-serif font-bold text-[#0F3D2E] text-xl mb-2">No matching questions found</h3>
            <p className="text-xs text-gray-500 mb-6">Try searching with a different keyword or contact our desk directly.</p>
            <button
              onClick={() => {
                setActiveCategory("All");
                setSearchQuery("");
              }}
              className="bg-[#0F3D2E] text-sanchari-gold font-bold text-xs px-6 py-2.5 rounded-full"
            >
              Clear Search
            </button>
          </div>
        )}
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
