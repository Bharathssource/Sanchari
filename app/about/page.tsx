"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, Heart, Award, Sparkles, Compass, CheckCircle2, ArrowRight } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Counter from "@/components/ui/Counter";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function AboutPage() {
  const stats = [
    { value: 12500, label: "Happy Explorers", suffix: "+" },
    { value: 450, label: "Trips Completed", suffix: "+" },
    { value: 49, label: "Star Rating", suffix: "/5", isRating: true },
    { value: 100, label: "Safety Record", suffix: "%" },
  ];

  const coreValues = [
    {
      title: "Uncompromising Safety",
      description: "Every trip is led by certified mountaineers and first-aid leads with forest permissions pre-verified.",
      icon: <ShieldCheck size={28} className="text-sanchari-gold" />,
    },
    {
      title: "Count Memories, Not Years",
      description: "We craft immersive travel experiences that break mundane routines and build lifelong friendships.",
      icon: <Heart size={28} className="text-sanchari-gold" />,
    },
    {
      title: "Curated Luxury & Comfort",
      description: "From premium AC vehicles to hygienic estate homestays and delicious local meals, comfort is paramount.",
      icon: <Award size={28} className="text-sanchari-gold" />,
    },
    {
      title: "Sustainable Eco-Tourism",
      description: "We practice Leave No Trace principles on all trails, supporting local villagers and preserving wildlife habitats.",
      icon: <Compass size={28} className="text-sanchari-gold" />,
    },
  ];

  const team = [
    { name: "Varun Sharma", role: "Founder & Lead Expeditionist", experience: "10+ Yrs Mountain Trekking", image: "/images/reviews/user-2.jpg" },
    { name: "Ananya Deshmukh", role: "Head of Safety & Operations", experience: "Certified Wilderness First Responder", image: "/images/reviews/user-1.jpg" },
    { name: "Kiran Kumar", role: "Senior Western Ghats Guide", experience: "300+ Summit Climbs", image: "/images/reviews/user-4.jpg" },
  ];

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/hero/hero-expedition-8k.jpg"
            alt="About Sanchari"
            fill
            sizes="100vw"
            className="object-cover opacity-25"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0F3D2E]/80 via-[#0F3D2E]/90 to-[#0F3D2E]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "About Us" },
              ]}
            />
          </div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 bg-sanchari-gold/20 border border-sanchari-gold/40 text-sanchari-gold text-xs sm:text-sm font-bold px-4 py-1.5 rounded-full mb-6"
          >
            <Sparkles size={18} />
            <span>Our Story & Vision</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Count Memories, <span className="text-sanchari-gold">Not Years</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-base sm:text-lg max-w-3xl mx-auto leading-relaxed"
          >
            Sanchari was born from a deep passion for exploring South India&apos;s pristine mountain peaks, coastal trails, and cultural wonders with unmatched luxury, safety, and camaraderie.
          </motion.p>
        </div>
      </section>

      {/* Live Stats Counter */}
      <section className="bg-white border-y border-gray-100 py-12 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((st, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <div className="text-3xl sm:text-4xl md:text-5xl font-serif font-black text-[#0F3D2E] mb-2 flex items-center">
                {st.isRating ? (
                  <span>4.9</span>
                ) : (
                  <Counter value={st.value.toString()} />
                )}
                <span className="text-sanchari-gold ml-1">{st.suffix}</span>
              </div>
              <span className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider">
                {st.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
              Who We Are
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E] mb-6 leading-tight">
              Redefining Weekend Travel Across Karnataka & Beyond
            </h2>

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6 font-medium">
              Founded in Bengaluru, Sanchari sets the golden standard for weekend expeditions, sunrise mountain ascents, and heritage trail escapes. We handle every single detail — from hassle-free AC transport and verified forest permits to authentic homestay stays and delicious regional meals.
            </p>

            <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-8 font-medium">
              Whether you are a solo traveler seeking new friendships or a group looking for a seamless escape, Sanchari provides an inclusive, safe, and exhilarating travel environment.
            </p>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F3D2E]">
                <CheckCircle2 size={18} className="text-sanchari-gold" />
                <span>Verified Permits</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F3D2E]">
                <CheckCircle2 size={18} className="text-sanchari-gold" />
                <span>Female-Friendly Solo Safety</span>
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#0F3D2E]">
                <CheckCircle2 size={18} className="text-sanchari-gold" />
                <span>Zero Hidden Fees</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative h-[400px] sm:h-[500px] rounded-3xl overflow-hidden shadow-2xl border-4 border-white"
          >
            <Image
              src="/images/destinations/dest-chikmagalur.jpg"
              alt="Sanchari Travelers"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 text-white bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20">
              <span className="text-xs font-bold text-sanchari-gold uppercase tracking-wider block mb-1">
                Our Promise
              </span>
              <h4 className="font-serif font-bold text-lg text-white">
                Memorable Journeys. Exceptional Safety.
              </h4>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Core Values Grid */}
      <section className="py-16 bg-[#0F3D2E] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
              Our Principles
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-black text-white">
              Why Travelers Choose Sanchari
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {coreValues.map((val, idx) => (
              <div
                key={idx}
                className="bg-white/5 backdrop-blur-md p-8 rounded-3xl border border-white/10 hover:border-sanchari-gold/50 transition-all duration-300 flex flex-col justify-between"
              >
                <div>
                  <div className="w-14 h-14 rounded-2xl bg-[#F6F5F0]/10 flex items-center justify-center mb-6">
                    {val.icon}
                  </div>
                  <h3 className="font-serif font-bold text-xl text-white mb-3">{val.title}</h3>
                  <p className="text-xs sm:text-sm text-gray-300 leading-relaxed font-medium">
                    {val.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team / Leaders Section */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-xs font-bold text-sanchari-gold uppercase tracking-widest block mb-2">
            Meet the Pioneers
          </span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-[#0F3D2E]">
            Our Certified Trip Leads
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {team.map((m, idx) => (
            <div key={idx} className="bg-white rounded-3xl p-6 text-center shadow-md border border-gray-100 flex flex-col items-center">
              <div className="relative w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-sanchari-gold shadow-md">
                <Image src={m.image} alt={m.name} fill sizes="96px" className="object-cover" />
              </div>
              <h3 className="font-serif font-bold text-lg text-[#0F3D2E]">{m.name}</h3>
              <span className="text-xs font-bold text-sanchari-gold uppercase tracking-wider mb-2 block">{m.role}</span>
              <p className="text-xs text-gray-500 font-medium">{m.experience}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer CTA */}
      <section className="py-16 bg-sanchari-gold text-[#0F3D2E] text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl sm:text-4xl font-serif font-black mb-4">Ready to Write Your Next Chapter?</h2>
          <p className="text-sm sm:text-base font-medium mb-8 max-w-xl mx-auto">
            Join thousands of adventurous souls on our next weekend departure. Count memories, not years.
          </p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 bg-[#0F3D2E] text-white hover:bg-white hover:text-[#0F3D2E] font-bold text-sm px-8 py-4 rounded-full transition-all duration-300 shadow-xl"
          >
            <span>Explore All Journeys</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
