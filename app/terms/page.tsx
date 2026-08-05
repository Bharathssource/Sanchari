"use client";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      <section className="relative pt-32 pb-16 md:pt-40 md:pb-20 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Home", href: "/" },
                { label: "Terms & Conditions" },
              ]}
            />
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-black mb-4">
            Terms & <span className="text-sanchari-gold">Conditions</span>
          </h1>
          <p className="text-gray-300 text-sm">Last Updated: August 2026</p>
        </div>
      </section>

      <section className="py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-8 sm:p-12 shadow-sm border border-gray-200 space-y-8 text-xs sm:text-sm text-gray-700 leading-relaxed">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">1. Mandatory Identification</h2>
            <p>
              All participants must carry a valid original Government ID proof (Aadhaar, Voter ID, Driving License, or Passport) on all trips. Entry permits to forest reserves require physical verification.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">2. Code of Conduct & Safety</h2>
            <p>
              Participants are expected to follow safety guidelines issued by the certified Trek Leaders. Consumption of alcohol or narcotics during trekking or inside forest zones is strictly prohibited.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">3. Punctuality & Pickups</h2>
            <p>
              Participants must arrive at designated pickup points at least 15 minutes prior to reporting time. Vehicles will depart promptly on schedule to maintain weekend itineraries.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">4. Weather & Itinerary Changes</h2>
            <p>
              Sanchari reserves the right to alter itinerary routes in case of unexpected heavy rainfall, landslides, or forest department restrictions to ensure participant safety.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-serif font-bold text-[#0F3D2E] mb-3">5. Personal Property & Insurance</h2>
            <p>
              Participants are responsible for personal belongings (cameras, phones, wallets). Sanchari provides group emergency assistance but recommends personal travel insurance.
            </p>
          </div>
        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
