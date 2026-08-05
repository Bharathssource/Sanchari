"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, MessageCircle, CheckCircle, Sparkles } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function ContactPage() {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    destination: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
    setTimeout(() => {
      setFormSubmitted(false);
      setFormData({ name: "", email: "", phone: "", destination: "", message: "" });
    }, 4000);
  };

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Hero Header */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 bg-[#0F3D2E] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Contact Us" },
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
            <span>We are here 24/7 to assist you</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-serif font-black tracking-tight mb-6"
          >
            Get In <span className="text-sanchari-gold">Touch</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed"
          >
            Have questions about a trip, custom corporate booking, or departure schedule? Speak directly with our travel specialists.
          </motion.p>
        </div>
      </section>

      {/* Contact Grid Section */}
      <section className="py-16 md:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Contact Cards */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-md border border-black/5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
                <Phone size={22} />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-1">Phone Assistance</h4>
                <p className="text-xs text-gray-500 mb-2">Mon - Sun: 8:00 AM - 10:00 PM</p>
                <a href="tel:+919876543210" className="text-sm font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors">
                  +91 98765 43210
                </a>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-md border border-black/5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
                <Mail size={22} />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-1">Email Inquiries</h4>
                <p className="text-xs text-gray-500 mb-2">Response within 2 hours</p>
                <a href="mailto:hello@sanchari.com" className="text-sm font-bold text-[#0F3D2E] hover:text-sanchari-gold transition-colors">
                  hello@sanchari.com
                </a>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-md border border-black/5 flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-sanchari-gold flex items-center justify-center shrink-0">
                <MapPin size={22} />
              </div>
              <div>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-base mb-1">Headquarters Office</h4>
                <p className="text-xs text-gray-600 leading-relaxed font-medium">
                  #104, 100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038
                </p>
              </div>
            </div>

            {/* Direct WhatsApp CTA */}
            <div className="bg-emerald-700 text-white rounded-3xl p-6 shadow-xl text-center">
              <MessageCircle size={36} className="mx-auto mb-3 text-emerald-200" />
              <h4 className="font-serif font-bold text-lg mb-2">Instant WhatsApp Chat</h4>
              <p className="text-xs text-emerald-100 mb-4 leading-relaxed">
                Connect with our trek leads instantly for quick answers and seat availability.
              </p>
              <a
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noreferrer"
                className="inline-block bg-white text-emerald-800 font-bold text-xs px-6 py-3 rounded-full hover:bg-sanchari-gold hover:text-[#0F3D2E] transition-colors shadow-md"
              >
                Chat on WhatsApp
              </a>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-8 sm:p-12 shadow-xl border border-black/5">
            <h2 className="text-3xl font-serif font-bold text-[#0F3D2E] mb-2">Send Us a Message</h2>
            <p className="text-xs sm:text-sm text-gray-500 mb-8 font-medium">
              Fill out the form below and our travel desk will reach out to you shortly.
            </p>

            {formSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-50 border border-emerald-200 rounded-2xl p-8 text-center my-8"
              >
                <CheckCircle size={48} className="text-emerald-600 mx-auto mb-3" />
                <h3 className="text-xl font-serif font-bold text-emerald-900 mb-2">Message Sent Successfully!</h3>
                <p className="text-xs sm:text-sm text-emerald-700">
                  Thank you for contacting Sanchari. Our travel specialist will call or WhatsApp you shortly.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Ananya Sharma"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 98765 43210"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-sanchari-gold focus:ring-1 focus:ring-sanchari-gold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                      Interested Destination
                    </label>
                    <select
                      value={formData.destination}
                      onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                      className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                    >
                      <option value="">Select Destination</option>
                      <option value="Skandagiri">Skandagiri Sunrise</option>
                      <option value="Gokarna">Gokarna Beach</option>
                      <option value="Chikmagalur">Chikmagalur</option>
                      <option value="Coorg">Coorg Escape</option>
                      <option value="Hampi">Hampi Heritage</option>
                      <option value="Munnar">Munnar Tea Hills</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-2">
                    Message / Special Requests
                  </label>
                  <textarea
                    rows={4}
                    placeholder="Tell us about group size, travel dates, or special requirements..."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    className="w-full bg-[#F6F5F0] border border-gray-200 text-[#0F3D2E] text-sm rounded-xl px-4 py-3.5 focus:outline-none focus:border-sanchari-gold"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#0F3D2E] text-sanchari-gold hover:bg-sanchari-gold hover:text-[#0F3D2E] font-bold text-sm py-4 rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-2"
                >
                  <Send size={18} />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
