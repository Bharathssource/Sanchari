import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import FloatingWidgets from "@/components/ui/FloatingWidgets";
import Breadcrumb from "@/components/ui/Breadcrumb";
import { siteConfig } from "@/data/site-config";
import {
  RefreshCw,
  Clock,
  AlertTriangle,
  Phone,
  Mail,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Cancellation, Refund & Booking Policy | SANCHARI",
  description:
    "Official cancellation schedule, refund processing timelines, booking transfer guidelines, and operational policies for SANCHARI travel experiences.",
};

export default function CancellationRefundPage() {
  const policyTiers = [
    {
      timeframe: "More than 48 Hours Before Departure",
      eligibility: "Eligible for Refund (10% Cancellation Charge)",
      details:
        "Cancellations requested more than 48 hours prior to scheduled departure are eligible for a refund of the booking amount after deduction of a 10% cancellation charge to cover administrative and banking costs. Refund is issued to the original payment method.",
      badge: "Eligible for Refund",
      badgeColor: "bg-emerald-50 text-emerald-800 border-emerald-200",
      highlight: "10% deduction applies",
    },
    {
      timeframe: "Within 48 Hours of Departure",
      eligibility: "Non-Refundable (0% Refund)",
      details:
        "Cancellations made within 48 hours of the scheduled departure time are strictly non-refundable. At this stage, transport seats, private vehicles, homestay allocations, and forest department permits have been fully confirmed and locked.",
      badge: "No Refund",
      badgeColor: "bg-rose-50 text-rose-800 border-rose-200",
      highlight: "0% refund",
    },
    {
      timeframe: "Departure Day & After Arrival",
      eligibility: "Non-Refundable & Non-Reschedulable",
      details:
        "No cancellation or refund applies on the day of departure. Furthermore, once a participant has reached the pickup point, resort, property, event location, or destination, no cancellation, refund, or rescheduling request will be accepted, regardless of activity participation.",
      badge: "Strict Zero Refund",
      badgeColor: "bg-red-50 text-red-900 border-red-200",
      highlight: "No rescheduling / no refund",
    },
  ];

  return (
    <main className="min-h-screen bg-sanchari-bg text-sanchari-text font-sans antialiased overflow-x-hidden">
      <Navbar />

      {/* Page Hero Header */}
      <section className="relative pt-32 pb-14 md:pt-40 md:pb-16 bg-[#0F3D2E] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <div className="mb-6 flex justify-center">
            <Breadcrumb
              items={[
                { label: "Cancellation & Refund Policy" },
              ]}
            />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif font-black mb-4 tracking-tight">
            Cancellation, Refund &amp; <span className="text-sanchari-gold">Booking Policy</span>
          </h1>
          <p className="text-gray-300 text-xs sm:text-sm font-medium">
            Effective Date: September 2026 | Last Updated: September 2026
          </p>
        </div>
      </section>

      {/* Main Content Area */}
      <section className="py-12 md:py-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-3xl p-6 sm:p-10 md:p-12 shadow-sm border border-gray-200/80 space-y-12 text-sm sm:text-base text-gray-700 leading-relaxed">
          
          {/* Introduction */}
          <div className="border-b border-gray-100 pb-8">
            <p className="text-gray-600 leading-relaxed">
              At <strong className="text-[#0F3D2E] font-bold">SANCHARI</strong>, we aim to be fully transparent regarding our booking, cancellation, and refund procedures. Because our trips involve advance reservations for private transportation, homestay rooms, local certified guides, and forest entry permits, all cancellations and refund requests are governed by the operational schedule outlined below.
            </p>
          </div>

          {/* Section 1: Core Schedule */}
          <div className="space-y-6">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">1.</span>
              <span>Cancellation Schedule &amp; Refund Eligibility</span>
            </h2>
            <p className="text-gray-600">
              The exact cancellation timeline determines refund eligibility based on the time remaining before the scheduled departure:
            </p>

            {/* Visual Schedule Cards */}
            <div className="space-y-4">
              {policyTiers.map((tier, idx) => (
                <div
                  key={idx}
                  className="p-5 sm:p-6 rounded-2xl bg-[#F6F5F0] border border-gray-200/90 flex flex-col md:flex-row md:items-start justify-between gap-4"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${tier.badgeColor}`}>
                        {tier.badge}
                      </span>
                      <span className="text-xs font-semibold text-[#0F3D2E]">
                        {tier.highlight}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-serif font-bold text-[#0F3D2E]">
                      {tier.timeframe}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600 leading-relaxed">
                      {tier.details}
                    </p>
                  </div>
                  <div className="shrink-0 bg-white px-4 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm font-black text-[#0F3D2E] text-center shadow-xs md:self-center">
                    {tier.eligibility}
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 text-xs sm:text-sm text-amber-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle size={16} className="text-amber-700 shrink-0" />
                <span>Critical Arrival Policy</span>
              </p>
              <p>
                Once a participant reaches the pickup point, resort, property, event location, or destination, no cancellation, refund, or rescheduling request will be accepted under any circumstances, regardless of whether the participant utilizes specific activities, rooms, or meals.
              </p>
            </div>
          </div>

          {/* Section 2: Booking Transfer */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">2.</span>
              <span>Booking Transfer Policy</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>2.1 Advance Request:</strong> If an unforeseen circumstance prevents you from traveling, a confirmed booking may be transferred to another eligible individual, provided the request is submitted at least <strong>48 hours before the scheduled departure time</strong>.
              </p>
              <p>
                <strong>2.2 Approval &amp; Restrictions:</strong> Booking transfers are subject to availability, administrative review, and any statutory regulations (such as forest permit transfers or airline/train partner restrictions where non-transferable permits apply). A booking transfer is not automatically guaranteed and may involve administrative re-issuance fees where third-party permit regulations apply.
              </p>
              <p>
                <strong>2.3 Information Required:</strong> The transferring traveler must provide the replacement traveler&apos;s full name, mobile number, email address, and valid government ID proof to finalize the transfer.
              </p>
            </div>
          </div>

          {/* Section 3: Refund Processing */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">3.</span>
              <span>Refund Processing &amp; Timelines</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>3.1 Processing Timeline:</strong> Once a cancellation request is reviewed and officially approved as eligible, SANCHARI will initiate the eligible refund to the original payment method within <strong>7 working days</strong> from the date of refund approval.
              </p>
              <p>
                <strong>3.2 Original Payment Method:</strong> Refunds are strictly credited back to the original source used at the time of booking (e.g., original UPI ID, credit/debit card, or bank account). We do not issue cash refunds.
              </p>
              <p>
                <strong>3.3 Bank Reflection Timing:</strong> The 7 working days timeline refers strictly to SANCHARI&apos;s processing and fund release window. The customer&apos;s bank, card issuer, or payment provider may require additional business days to settle and reflect the credited funds in the customer&apos;s account statement. SANCHARI cannot guarantee specific bank-clearance settlement times.
              </p>
            </div>
          </div>

          {/* Section 4: Delayed / Missing Refund */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">4.</span>
              <span>Delayed or Missing Refunds</span>
            </h2>
            <p className="text-gray-600">
              If your refund was approved but has not yet reflected in your bank statement after 7 working days, please follow this step-by-step resolution process:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-[#F6F5F0] border border-gray-200">
                <span className="w-7 h-7 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center font-bold text-xs mb-3">
                  1
                </span>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-sm mb-1">Check Bank Statement</h4>
                <p className="text-xs text-gray-600">
                  Carefully check your bank or card account statement for the billing period corresponding to the refund approval notice.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F6F5F0] border border-gray-200">
                <span className="w-7 h-7 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center font-bold text-xs mb-3">
                  2
                </span>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-sm mb-1">Contact Bank / Card Issuer</h4>
                <p className="text-xs text-gray-600">
                  Contact your bank or card provider with the refund transaction reference ID. Banking gateways occasionally take several business days to process settlements.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F6F5F0] border border-gray-200">
                <span className="w-7 h-7 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center font-bold text-xs mb-3">
                  3
                </span>
                <h4 className="font-serif font-bold text-[#0F3D2E] text-sm mb-1">Contact SANCHARI</h4>
                <p className="text-xs text-gray-600">
                  If your bank confirms no pending credit, contact SANCHARI at <a href={`mailto:${siteConfig.contact.email.general}`} className="text-sanchari-gold font-semibold">{siteConfig.contact.email.general}</a> with your booking details and payment proof.
                </p>
              </div>
            </div>
          </div>

          {/* Section 5: Unforeseen Circumstances & Force Majeure */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">5.</span>
              <span>Unforeseen Circumstances &amp; Force Majeure</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>5.1 Events Beyond Control:</strong> SANCHARI is not liable for delays, cancellations, or inability to provide scheduled services resulting from circumstances beyond reasonable control, including severe or unfavorable weather, natural calamities, landslides, heavy rainfall, sudden government restrictions, forest department directives, entry checkpoint bans, road closures, strikes, civil disturbances, epidemics, or other force majeure events.
              </p>
              <p>
                <strong>5.2 Alternative Arrangements:</strong> In the event of such disruptions prior to trip departure, SANCHARI will make reasonable efforts to provide a feasible alternative itinerary, reschedule the trip, or offer a suitable voucher/solution depending on operational availability and local circumstances.
              </p>
              <p>
                <strong>5.3 Refunds for Individual Activities:</strong> No monetary refund will generally be provided for individual itinerary activities or services (such as water sports, viewpoints, camping, or campfires) cancelled or modified during an ongoing trip due to sudden weather shifts, forest department safety closures, or external security advisories.
              </p>
            </div>
          </div>

          {/* Section 6: Itinerary & Pickups */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">6.</span>
              <span>Itinerary Changes, Pickups &amp; Transportation</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>6.1 Operational Route Changes:</strong> SANCHARI reserves the right to make reasonable alterations to itineraries, route sequences, scheduled pickup points, accommodation, or transportation when required by safety, road maintenance, or forest instructions. Minor schedule adjustments that do not materially alter the trip do not qualify for compensation.
              </p>
              <p>
                <strong>6.2 Punctuality at Pickups:</strong> Participants are responsible for arriving at designated Bengaluru pickup points at least 15 minutes before the scheduled reporting time. Late arrivals resulting in a missed vehicle are entirely non-refundable and non-reschedulable. Catch-up transportation expenses are solely the traveler&apos;s responsibility.
              </p>
              <p>
                <strong>6.3 Third-Party Transportation:</strong> While SANCHARI partners with certified and reliable transport operators, road congestion, toll delays, and mechanical contingencies can occur. SANCHARI will make all reasonable efforts to resolve on-road delays efficiently.
              </p>
            </div>
          </div>

          {/* Section 7: Misconduct & Environmental Care */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">7.</span>
              <span>Misconduct &amp; Environmental Responsibility</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>7.1 Participant Misconduct:</strong> Prohibited conduct includes harassment, physical altercation, verbal abuse, possession of illicit narcotics or weapons, consumption of alcohol during active trekking or inside protected wildlife sanctuaries, and repeated disruptive behavior. SANCHARI reserves the right to immediately terminate the participation of any individual engaging in prohibited behavior. In such cases, subject to applicable law, no refund will be provided, and the traveler will bear all costs for their return journey.
              </p>
              <p>
                <strong>7.2 Environmental Responsibility:</strong> Travelers must adhere to Leave No Trace principles, avoid littering, respect local wildlife habitats, and comply with all forest department and community guidelines.
              </p>
            </div>
          </div>

          {/* Section 8: Promotional / Special Bookings */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">8.</span>
              <span>Promotional &amp; Special Bookings</span>
            </h2>
            <p className="text-gray-600">
              Bookings made under special promotional campaigns, discounted flash sales, group corporate offers, or customized private packages may carry distinct non-refundable terms or alternate cancellation deadlines. Where specific cancellation conditions are communicated at the time of booking, those conditions supersede standard terms for that reservation, subject to applicable law.
            </p>
          </div>

          {/* Section 9: Claims & Complaints */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">9.</span>
              <span>Claims &amp; Service Inquiries</span>
            </h2>
            <div className="space-y-3 text-gray-600">
              <p>
                <strong>9.1 Immediate Notification:</strong> Any service difficulties or on-ground issues should be reported immediately to the SANCHARI trek coordinator or support team during the journey so corrective steps can be taken promptly.
              </p>
              <p>
                <strong>9.2 Formal Claims Window:</strong> Any formal service claims or refund disputes must be submitted in writing to SANCHARI within <strong>10 days from the completion of the relevant trip/service</strong>. Claims submitted after this 10-day period may not be considered, except where otherwise required by applicable law.
              </p>
            </div>
          </div>

          {/* Section 10: Acceptance */}
          <div className="space-y-4">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0F3D2E] flex items-center gap-2.5">
              <span className="text-sanchari-gold font-sans font-black text-lg">10.</span>
              <span>Acceptance of Policy</span>
            </h2>
            <p className="text-gray-600">
              By confirming a booking with SANCHARI, the customer acknowledges that they have read, understood, and agreed to all applicable booking, cancellation, refund, safety, and service policies outlined herein.
            </p>
          </div>

          {/* Contact Details Card */}
          <div className="mt-12 p-6 sm:p-8 rounded-2xl bg-[#F6F5F0] border border-gray-200/80">
            <h3 className="text-lg sm:text-xl font-serif font-bold text-[#0F3D2E] mb-4 flex items-center gap-2">
              <RefreshCw className="text-sanchari-gold shrink-0" size={20} />
              <span>Cancellation &amp; Refund Assistance</span>
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mb-6 leading-relaxed">
              To request a cancellation, submit a booking transfer request, or check the status of an approved refund, please reach out to our support team:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm text-gray-700">
              <div className="flex items-start gap-3">
                <Clock className="text-sanchari-gold shrink-0 mt-0.5" size={16} />
                <div>
                  <span className="block font-semibold text-[#0F3D2E]">WhatsApp Support</span>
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
                  <span className="block font-semibold text-[#0F3D2E]">Email Enquiries</span>
                  <a
                    href={`mailto:${siteConfig.contact.email.general}`}
                    className="hover:text-sanchari-gold transition-colors font-medium"
                  >
                    {siteConfig.contact.email.general}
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
