"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { BookOpen, Clock, User, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function BlogPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  const posts = [
    {
      id: "b1",
      slug: "top-5-sunrise-treks-near-bangalore",
      title: "Top 5 Magical Sunrise Treks Near Bengaluru You Must Experience",
      category: "Trekking Guides",
      author: "Varun Sharma",
      date: "Aug 01, 2026",
      readTime: "5 min read",
      image: "/images/hero/hero-sunrise.jpg",
      excerpt: "Discover the best cloudbed summit views, night trail tips, and forest permit guides for Skandagiri, Savandurga, and Uttari Betta.",
    },
    {
      id: "b2",
      slug: "gokarna-5-beach-trek-ultimate-guide",
      title: "The Ultimate Guide to Gokarna's 5-Beach Cliffside Trail",
      category: "Coastal Trails",
      author: "Ananya Deshmukh",
      date: "Jul 24, 2026",
      readTime: "7 min read",
      image: "/images/destinations/dest-gokarna.jpg",
      excerpt: "Everything you need to know about hiking from Kudle to Paradise Beach, tent camping under stars, and cafe hopping.",
    },
    {
      id: "b3",
      slug: "coorg-coffee-plantation-homestay-experience",
      title: "Why Coorg Coffee Estate Homestays are the Ultimate Weekend Reset",
      category: "Destination Spotlight",
      author: "Kiran Kumar",
      date: "Jul 18, 2026",
      readTime: "6 min read",
      image: "/images/destinations/dest-chikmagalur.jpg",
      excerpt: "Step into fragrant spice gardens, savor authentic Akki Roti breakfast, and witness misty hill sunsets at Mandalpatti.",
    },
  ];

  const categories = ["All", "Trekking Guides", "Coastal Trails", "Destination Spotlight"];

  const filteredPosts = posts.filter(
    (p) => selectedCategory === "All" || p.category === selectedCategory
  );

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Travel Blog" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <BookOpen size={18} />
            <span>Stories, Guides & Travel Inspiration</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Sanchari <span className="text-sanchari-gold">Travel Journal</span>
          </motion.h1>

          <p className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Expert trekking tips, hidden destination guides, packing checklists, and weekend itinerary blueprints written by mountain leads.
          </p>
        </div>
      </section>

      {/* Category Pills & Blog Grid */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Category Filter */}
        <div className="flex items-center justify-center gap-2 overflow-x-auto pb-4 mb-12 hide-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`text-xs font-bold px-5 py-2.5 rounded-full transition-all whitespace-nowrap ${
                selectedCategory === cat
                  ? "bg-[#0F3D2E] text-sanchari-gold shadow-md"
                  : "bg-white text-gray-600 hover:bg-gray-200 border border-gray-200"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredPosts.map((post) => (
            <article
              key={post.id}
              className="bg-white rounded-3xl overflow-hidden shadow-md border border-black/5 flex flex-col h-full group hover:shadow-xl transition-all duration-300"
            >
              <div className="relative h-56 w-full overflow-hidden shrink-0">
                <Image
                  src={post.image}
                  alt={post.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-4 left-4 z-10">
                  <span className="bg-[#0F3D2E] text-sanchari-gold text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider shadow-md">
                    {post.category}
                  </span>
                </div>
              </div>

              <div className="p-6 flex flex-col flex-grow justify-between">
                <div>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-3 font-semibold">
                    <span className="flex items-center gap-1">
                      <User size={13} /> {post.author}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock size={13} /> {post.readTime}
                    </span>
                  </div>

                  <h3 className="font-serif font-bold text-[#0F3D2E] text-lg mb-3 group-hover:text-sanchari-gold transition-colors leading-snug">
                    {post.title}
                  </h3>

                  <p className="text-xs text-gray-600 leading-relaxed font-medium mb-6 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-100 flex items-center justify-between mt-auto">
                  <span className="text-[11px] font-bold text-gray-400">{post.date}</span>
                  <span className="text-xs font-bold text-[#0F3D2E] group-hover:text-sanchari-gold flex items-center gap-1 transition-colors">
                    Read Article <ArrowRight size={14} />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
