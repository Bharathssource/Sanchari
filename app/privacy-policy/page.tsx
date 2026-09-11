import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { siteConfig } from "@/data/site-config";
import { Shield, Phone, Mail, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy | SANCHARI",
  description:
    "Learn how SANCHARI collects, uses, protects, and retains your personal information for travel bookings, trip operations, and customer support.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Page Hero Header */}
      <section className="relative pt-32 pb-14 md:pt-40 md:pb-16 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Privacy Policy" },
              ]}
            />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black mb-4 tracking-tight">
            Privacy <span className="text-sanchari-gold">Policy</span>
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm font-medium">
            Effective Date: September 2026 | Last Updated: September 2026
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-12 md:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm border border-gray-200/80 space-y-10 text-sm sm:text-base text-gray-700 leading-relaxed">

          {/* Introduction */}
          <div className="border-b border-gray-100 pb-8">
            <p className="text-gray-600 leading-relaxed">
              At <strong className="text-[#0F3D2E] font-bold">SANCHARI</strong>, we respect your privacy and are committed to protecting the confidentiality of the personal information you share with us. This Privacy Policy outlines the types of information we collect, the specific operational purposes for which it is gathered, how it is safeguarded, and your rights regarding your data.
            </p>
          </div>

          {/* Section 1: Privacy Commitment */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">1.</span>
              <span>Our Privacy Commitment</span>
            </h2>
            <p className="text-gray-600">
              SANCHARI collects and retains personal information solely to fulfill stated operational purposes such as booking coordination, customer communication, emergency safety preparedness, and trip operations. Personally identifiable information is gathered and retained only as needed for these stated purposes, adhering to principles of data minimization and transparency.
            </p>
          </div>

          {/* Section 2: Categories of Data */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">2.</span>
              <span>Information We Collect</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                Depending on your interaction with SANCHARI—whether submitting a website inquiry, engaging over WhatsApp, or confirming a package reservation—we may collect the following categories of information:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                <li>
                  <strong className="text-[#0F3D2E]">Contact Information:</strong> Full name, mobile phone number, WhatsApp contact number, and email address.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Trip &amp; Enquiry Details:</strong> Selected travel package, preferred departure date, number of travelers, designated pickup point, and any specific inquiries or preferences provided.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Government Identification:</strong> Valid government ID details (such as Aadhaar, Voter ID, Driving License, or Passport) strictly when required by state forest departments, wildlife reserve authorities, or local administration for trek and entry permits.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Payment Transaction Records:</strong> Gateway transaction identifiers, payment timestamps, and payment statuses. <em>Note: SANCHARI does not collect or store credit card numbers, debit card details, CVVs, or online banking passwords on our servers. All financial transactions are handled through PCI-DSS compliant secure payment gateways.</em>
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Communication Logs:</strong> Customer support messages, pre-trip queries, and feedback submitted via email, WhatsApp, or phone.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 3: Purpose of Collection */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">3.</span>
              <span>How We Use Your Information</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                We use the personal information we collect strictly for legitimate business and operational purposes:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                <li>To respond to your inquiries and share itinerary details, pricing quotes, and package updates.</li>
                <li>To process, confirm, and manage your travel bookings and issue official booking vouchers.</li>
                <li>To coordinate pickup logistics, provide pre-departure packing guides, and share trip coordinator contact details prior to departure.</li>
                <li>To secure mandatory forest department entry permits, sanctuary clearances, and local administrative permissions.</li>
                <li>To coordinate accommodation allocations at verified homestays, campsites, and partner properties.</li>
                <li>To manage customer support requests, booking transfers, or eligible refund disbursements.</li>
                <li>To fulfill accounting, tax, and statutory legal requirements.</li>
              </ul>
            </div>
          </div>

          {/* Section 4: Information Sharing */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">4.</span>
              <span>Information Sharing &amp; Disclosure</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong className="text-[#0F3D2E]">No Sale to Third Parties:</strong> SANCHARI does not sell, rent, lease, or trade personal customer information to external advertising networks or commercial marketing firms.
              </p>
              <p>
                Personal information is not intended to be shared with unrelated organizations except where necessary to provide the requested service, operate the booking, comply with legal requirements, process payments, or otherwise as permitted by applicable law. Disclosures are strictly limited to:
              </p>
              <ul className="list-disc pl-5 space-y-2 text-gray-600">
                <li>
                  <strong className="text-[#0F3D2E]">Certified Trek Leaders &amp; Coordinators:</strong> Traveler rosters and emergency contacts are shared with on-ground trip leads to ensure passenger accountability and safety.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Statutory &amp; Forest Authorities:</strong> Traveler identification lists are submitted to forest checkpoints or local police administration where legally required for wilderness permits.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Accommodation &amp; Transport Partners:</strong> Guest details necessary for room allocation and passenger manifests for licensed vehicle operators.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Payment Processing Gateways:</strong> Necessary transaction data shared securely with banking partners to verify and process payments or issue refunds.
                </li>
                <li>
                  <strong className="text-[#0F3D2E]">Legal Compliance:</strong> When required by a valid court order, administrative directive, or applicable law to protect safety, prevent fraud, or comply with statutory investigations.
                </li>
              </ul>
            </div>
          </div>

          {/* Section 5: Data Security */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">5.</span>
              <span>Data Security &amp; Storage</span>
            </h2>
            <p className="text-gray-600">
              We implement reasonable technical, operational, and administrative safeguards to protect your personal data from unauthorized access, loss, misuse, or alteration. Online communications and web transmissions utilize industry-standard 256-bit SSL encryption. However, no data transmission over the internet can be guaranteed 100% secure, and travelers share information understanding the inherent nature of electronic communication.
            </p>
          </div>

          {/* Section 6: Data Retention */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">6.</span>
              <span>Data Retention</span>
            </h2>
            <p className="text-gray-600">
              SANCHARI retains personal information only for as long as reasonably necessary for the stated purpose, operational trip coordination, dispute resolution, tax and accounting record-keeping, or other legitimate business needs in compliance with applicable law. Once data is no longer required, it is securely archived or erased.
            </p>
          </div>

          {/* Section 7: Photography & Highlights */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">7.</span>
              <span>Group Media &amp; Trip Memories</span>
            </h2>
            <p className="text-gray-600">
              During group trips, SANCHARI trip leaders may capture candid photographs and videos for memory sharing and community trip highlights. If you prefer not to appear in shared group albums or public media highlights, you can inform your trek leader before or during the journey, and your request will be fully respected.
            </p>
          </div>

          {/* Contact Details Card */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#F6F5F0] border border-gray-200/80">
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#0F3D2E] mb-4 flex items-center gap-2">
              <Shield className="text-sanchari-gold shrink-0" size={20} />
              <span>Contact Our Privacy Team</span>
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              If you have inquiries regarding this Privacy Policy, wish to access or update your stored contact records, or have data privacy questions, please contact our team:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-gray-700">
              <div className="flex items-start gap-3">
                <Mail className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">Privacy Email</span>
                  <a
                    href={`mailto:${siteConfig.contact.email.privacy}`}
                    className="hover:text-sanchari-gold transition-colors font-medium"
                  >
                    {siteConfig.contact.email.privacy}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Clock className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">WhatsApp</span>
                  <a
                    href={siteConfig.contact.whatsapp.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-sanchari-gold transition-colors font-medium"
                  >
                    +91 {siteConfig.contact.whatsapp.number}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">Phone</span>
                  <a href={siteConfig.contact.phone.tel} className="hover:text-sanchari-gold transition-colors">
                    {siteConfig.contact.phone.display}
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      <Footer />
      <FloatingWidgets />
    </main>
  );
}
