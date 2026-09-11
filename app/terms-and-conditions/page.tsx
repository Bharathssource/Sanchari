import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { siteConfig } from "@/data/site-config";
import { FileText, Clock, Phone, Mail } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms & Conditions | SANCHARI",
  description:
    "Official terms and conditions, booking agreements, website usage terms, and participant guidelines for travel experiences with SANCHARI.",
};

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Page Hero Header */}
      <section className="relative pt-32 pb-14 md:pt-40 md:pb-16 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Terms & Conditions" },
              ]}
            />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black mb-4 tracking-tight">
            Terms &amp; <span className="text-sanchari-gold">Conditions</span>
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
              Welcome to <strong className="text-[#0F3D2E] font-bold">SANCHARI</strong>. We curate premium, comfortable, and memorable travel experiences across Karnataka, Kerala, and beyond. By accessing our website, enquiring about a journey, or confirming a booking, you agree to comply with and be bound by the following Terms &amp; Conditions. Please review them carefully before making any travel arrangements.
            </p>
          </div>

          {/* Section 1 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">1.</span>
              <span>Booking &amp; Confirmation</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>1.1 Acceptance of Terms:</strong> Submitting an enquiry or initiating a booking with SANCHARI represents explicit acceptance of these Terms &amp; Conditions, as well as the package-specific itinerary, inclusion list, and guidelines communicated at the time of booking.
              </p>
              <p>
                <strong>1.2 Confirmation Status:</strong> A booking is considered confirmed only upon receipt of the designated booking payment or deposit and the subsequent issuance of an official booking confirmation voucher by SANCHARI. Simply clicking &quot;Book Now&quot; or submitting an enquiry form does not constitute a guaranteed reservation.
              </p>
              <p>
                <strong>1.3 Package Inclusions &amp; Exclusions:</strong> What is included in your package is strictly detailed on each package page and booking voucher. Personal expenses, unlisted activities, optional adventure rides, specialized gear rental, additional meals, or unlisted forest permits remain the customer&apos;s individual responsibility.
              </p>
              <p>
                <strong>1.4 Promotional &amp; Special Bookings:</strong> Bookings made under flash sales, early bird discounts, promotional campaigns, group rates, or customized private packages may carry specific terms or non-refundable clauses communicated at the time of booking. Where specific conditions are communicated, they apply to that booking, subject to applicable law.
              </p>
            </div>
          </div>

          {/* Section 2 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">2.</span>
              <span>Itinerary &amp; Operational Adjustments</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>2.1 Nature of Outdoor Travel:</strong> Outdoor adventures, trekking expeditions, nature trails, and road trips operate in dynamic outdoor environments influenced by weather patterns, forest department regulations, road conditions, and local authorities.
              </p>
              <p>
                <strong>2.2 Operational Modifications:</strong> SANCHARI reserves the right to reasonably modify trip itineraries, route sequences, scheduled pickup points, accommodation providers, or transportation types where required for participant safety or operational necessity.
              </p>
              <p>
                <strong>2.3 Minor vs. Significant Changes:</strong> Minor scheduling or sequential adjustments that do not materially alter the overall package do not qualify for compensation or partial refunds. In cases of significant unforeseen alterations, SANCHARI will make reasonable efforts to inform travelers promptly and provide viable alternative arrangements or rescheduling options where feasible.
              </p>
            </div>
          </div>

          {/* Section 3 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">3.</span>
              <span>Outdoor Activity Risks &amp; Health Suitability</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>3.1 Inherent Risks:</strong> Participation in trekking, hiking, camping, water activities, and travel over uneven terrains carries inherent natural risks. Travelers participate voluntarily with full awareness of these conditions.
              </p>
              <p>
                <strong>3.2 Health &amp; Physical Fitness:</strong> Travelers are responsible for assessing their own physical fitness and suitability for the chosen package. Any pre-existing medical conditions, severe allergies, asthma, heart conditions, or mobility restrictions must be disclosed prior to booking.
              </p>
              <p>
                <strong>3.3 Safety Adherence:</strong> Participants must strictly follow all safety instructions and protocols issued by SANCHARI trek leaders, certified mountain guides, vehicle drivers, and local activity operators.
              </p>
              <p>
                <strong>3.4 Limitation of Liability:</strong> SANCHARI takes all reasonable precautions and implements established safety standards. However, any limitation of liability for accidents, injuries, or personal health incidents during outdoor activities remains subject to applicable law.
              </p>
            </div>
          </div>

          {/* Section 4 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">4.</span>
              <span>Pickups, Drops &amp; Punctuality</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>4.1 Timely Arrival:</strong> Travelers are required to arrive at their designated pickup point in Bengaluru at least 15 minutes prior to the scheduled departure time.
              </p>
              <p>
                <strong>4.2 Vehicle Departure:</strong> Transport vehicles depart strictly on schedule to ensure timely weekend itineraries and scheduled forest checkpoint entries. Vehicles cannot be held for delayed individuals.
              </p>
              <p>
                <strong>4.3 Missed Pickups:</strong> If a traveler misses the vehicle due to personal delay, traffic, or transit issues, no refund, voucher, or rescheduling will be provided. Any expenses incurred to catch up with the group at subsequent points along the route are solely the traveler&apos;s responsibility.
              </p>
            </div>
          </div>

          {/* Section 5 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">5.</span>
              <span>Participant Conduct &amp; Safety</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>5.1 Zero Tolerance Policy:</strong> SANCHARI is committed to an inclusive, safe, and respectful environment. Abusive language, harassment, discrimination, violent behavior, or repeated disruptive conduct toward fellow travelers, trek leaders, drivers, or local staff will not be tolerated.
              </p>
              <p>
                <strong>5.2 Prohibited Substances:</strong> Possession or consumption of illegal narcotics, banned substances, or unauthorized weapons is strictly prohibited on all trips. Alcohol consumption during active trekking, inside transit vehicles, or within protected wildlife and forest zones is strictly prohibited.
              </p>
              <p>
                <strong>5.3 Right to Terminate Participation:</strong> SANCHARI reserves the right to immediately terminate the participation of any individual who engages in prohibited misconduct or compromises group safety. In such circumstances, subject to applicable law, no refund will be provided, and the individual will be solely responsible for their own return travel and lodging arrangements.
              </p>
            </div>
          </div>

          {/* Section 6 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">6.</span>
              <span>Environmental &amp; Local Responsibility</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>6.1 Leave No Trace:</strong> SANCHARI advocates eco-conscious travel. Travelers must respect natural ecosystems and strictly avoid littering. All non-biodegradable waste, wrappers, and plastic containers must be packed back and disposed of in municipal waste bins.
              </p>
              <p>
                <strong>6.2 Wildlife &amp; Community Respect:</strong> Travelers must maintain respect for local village communities, customs, and wildlife sanctuaries. Playing loud music in pristine natural zones or provoking wildlife is strictly forbidden.
              </p>
            </div>
          </div>

          {/* Section 7 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">7.</span>
              <span>Resort, Homestay &amp; Property Terms</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>7.1 Check-in / Check-out:</strong> Guests must adhere to property check-in and check-out timings. Early check-in or late check-out is subject to room availability and property policies.
              </p>
              <p>
                <strong>7.2 Accommodation Amenities:</strong> Homestay and campsite facilities are authentic to the destination as detailed in package descriptions. Optional adventure activities (such as kayaking, zipline, swimming, or boating) depend on seasonal availability, water levels, and local safety clearances.
              </p>
              <p>
                <strong>7.3 Property Damage Liability:</strong> Any damage to rooms, tents, vehicles, trekking gear, or recreational equipment caused by a participant&apos;s negligence, misuse, or deliberate action will be billed directly to the responsible individual.
              </p>
            </div>
          </div>

          {/* Section 8 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">8.</span>
              <span>Website Content &amp; Intellectual Property</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>8.1 Ownership:</strong> All website text, photography, graphic designs, itineraries, trademarks, and logos on SANCHARI are protected by copyright and intellectual property rights.
              </p>
              <p>
                <strong>8.2 Permitted Use:</strong> Visitors may not copy, reproduce, republish, upload, perform, or distribute any website content without prior written permission from SANCHARI, except as permitted by applicable law. Downloadable trip brochures may be used exclusively for personal, non-commercial planning with all copyright notices intact.
              </p>
            </div>
          </div>

          {/* Section 9 */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">9.</span>
              <span>Modifications to Terms</span>
            </h2>
            <p className="text-gray-600">
              SANCHARI reserves the right to review and update these Terms &amp; Conditions periodically to reflect changes in operations, safety protocols, or legal requirements. The terms applicable to any booking will generally be those communicated and agreed upon at the time the booking was confirmed, subject to applicable law.
            </p>
          </div>

          {/* Contact Details Card */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#F6F5F0] border border-gray-200/80">
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#0F3D2E] mb-4 flex items-center gap-2">
              <FileText className="text-sanchari-gold shrink-0" size={20} />
              <span>Questions &amp; Official Communications</span>
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              If you have any questions regarding these Terms &amp; Conditions, or wish to clarify specific trip guidelines, please reach out to our team:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-gray-700">
              <div className="flex items-start gap-3">
                <Phone className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">Phone</span>
                  <a href={siteConfig.contact.phone.tel} className="hover:text-sanchari-gold transition-colors">
                    {siteConfig.contact.phone.display}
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
                <Mail className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">Email</span>
                  <a
                    href={`mailto:${siteConfig.contact.email.general}`}
                    className="hover:text-sanchari-gold transition-colors font-medium"
                  >
                    {siteConfig.contact.email.general}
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
