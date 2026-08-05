"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Privacy Policy" },
              ]}
            />
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-black mb-4">
            Privacy <span className="text-sanchari-gold">Policy</span>
          </h1>
          <p className="text-gray-300 text-sm">Last Updated: August 2026</p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-200 space-y-8 text-xs sm:text-sm text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">1. Information We Collect</h2>
            <p>
              When you reserve a trip with Sanchari, we collect essential traveler details including your full name, phone number, email address, emergency contact, and valid government ID details required for forest department permits.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">2. How We Use Your Data</h2>
            <p>
              Your personal information is strictly used for ticket issuance, pre-departure WhatsApp updates, emergency response, and securing forest permits. We never sell or share your data with third-party marketers.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">3. Payment Security</h2>
            <p>
              All online payments processed through Sanchari use 256-bit SSL encrypted PCI-DSS compliant payment gateways. Sanchari does not store your credit/debit card numbers or CVV on our servers.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">4. Photography & Social Media</h2>
            <p>
              During trips, certified group leads may capture photos and videos for memory sharing and promotional highlights. If you prefer not to appear in public media, simply notify your trek lead before departure.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">5. Contact Data Officer</h2>
            <p>
              For privacy queries or request to delete your stored data, email us at <a href="mailto:privacy@sanchari.com" className="text-sanchari-gold font-bold">privacy@sanchari.com</a>.
            </p>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
