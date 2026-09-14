import { redirect } from "next/navigation";
import Link from "next/link";
import {
  HelpCircle,
  MessageCircle,
  Compass,
  CalendarDays,
  MessageSquare,
  Trash2,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";

export const dynamic = "force-dynamic";

export default async function AdminHelpPage() {
  const session = await getAdminSession();

  if (!session || !session.authorized || !session.user || !session.profile) {
    redirect("/admin/login");
  }

  const { user, profile } = session;

  const guides = [
    {
      title: "How to Add a New Trip or Trek",
      icon: Compass,
      steps: [
        "Tap the '+ Add New' button in the top bar and pick 'New Trip'.",
        "Fill in the trip title, destination, price, and upload 1 or more photos.",
        "Add day-by-day plan and inclusions (what is covered, what to pack).",
        "Tap 'Publish to Website Now' — your trip appears live instantly!",
      ],
      link: "/admin/trips/new",
      linkText: "Create a Trip Now",
    },
    {
      title: "How to Manage Batch Departure Dates & Seats",
      icon: CalendarDays,
      steps: [
        "Go to 'Trip Dates' in the menu.",
        "Click '+ Add Departure Date' and select which trip you are scheduling.",
        "Choose the departure start and end date (e.g. this coming weekend).",
        "Set seat count (e.g. 20 seats). As tickets sell, click the +/- buttons to adjust seats or mark as 'Filling Fast'.",
      ],
      link: "/admin/departures",
      linkText: "Manage Trip Dates",
    },
    {
      title: "How to Build & Reorder Website Sections (Visual Builder)",
      icon: Compass,
      steps: [
        "Go to 'Builder' or 'Homepage' in the admin navigation.",
        "Click '+ Add Section' to insert a Package Grid, Package Carousel, Image & Story block, or CTA Banner.",
        "Choose whether packages load automatically by Category or choose 'Handpick Manual Packages' to hand-select exactly which trips appear and in what order.",
        "Use the Up and Down arrow buttons to reorder sections in 1 click, or preview how they look on mobile phones with the Live Simulator.",
        "Tap 'Save Website Changes' to publish your layout immediately.",
      ],
      link: "/admin/builder",
      linkText: "Open Website Builder",
    },
    {
      title: "How to Manage Navigation Menu Links",
      icon: HelpCircle,
      steps: [
        "Go to 'Navigation' in the admin header menu.",
        "Add new links with Custom Titles (e.g. 'Monsoon Treks' or 'Corporate Tours').",
        "Use Quick Presets to instantly link to categories or custom pages.",
        "Reorder links up/down to change the order they appear to website visitors.",
        "Toggle visibility ON/OFF at any time without deleting the link.",
      ],
      link: "/admin/navigation",
      linkText: "Manage Navigation Links",
    },
    {
      title: "How to Track Bookings & Passenger Manifests",
      icon: ShieldCheck,
      steps: [
        "Go to 'Bookings' in the menu to see all confirmed and pending customer reservations.",
        "Click on any booking to view the passenger roster, contact details, and pickup point.",
        "Filter bookings by status: Confirmed, Pending, Cancelled, or Completed.",
        "Update payment status or cancel/refund bookings with automated seat release.",
      ],
      link: "/admin/bookings",
      linkText: "View Customer Bookings",
    },
    {
      title: "How to Schedule Promotional Banners with Auto-Expiry",
      icon: CalendarDays,
      steps: [
        "Go to 'Banners' in the menu to manage the top slideshow and announcement bar.",
        "Upload banner images and set optional 'Start Date' and 'End Date'.",
        "Banners marked with dates automatically go live and expire without needing manual intervention.",
        "Drag banners up/down to control the sequence in which slides rotate.",
      ],
      link: "/admin/banners",
      linkText: "Manage Promotional Banners",
    },
    {
      title: "How to Use Website Maintenance Mode",
      icon: HelpCircle,
      steps: [
        "Go to 'Settings' and locate the 'Website Availability & Maintenance Mode' card.",
        "Toggle the switch to ON to put the public website in maintenance mode.",
        "Customize the maintenance message and expected return time shown to visitors.",
        "Logged-in administrators can continue browsing and testing the website normally while visitors see the branded maintenance screen.",
      ],
      link: "/admin/settings",
      linkText: "Website Settings",
    },
    {
      title: "How to Reply to Customer Inquiries & Export CSV",
      icon: MessageSquare,
      steps: [
        "Go to 'Enquiries' in the menu.",
        "New traveller inquiries are marked with a bright green 'NEW' badge.",
        "Tap the green 'WhatsApp Chat' button to reply directly with pre-filled greeting text.",
        "Click 'Export to CSV' to download a clean spreadsheet of all leads for marketing or offline tracking.",
      ],
      link: "/admin/enquiries",
      linkText: "View Customer Inquiries",
    },
    {
      title: "Safety & Trash Bin (Accidental Deletions)",
      icon: Trash2,
      steps: [
        "If you ever delete a trip or page by accident, don't worry!",
        "Go to the 'Trash' in the menu.",
        "Find the deleted item and tap 'Restore to Website'.",
        "It will immediately return to your active catalogue without losing any details.",
      ],
      link: "/admin/trash",
      linkText: "Open Trash Bin",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col pb-24 lg:pb-12">
      <AdminHeader
        userEmail={user.email}
        userName={profile.fullName || user.name}
        userRole={profile.role}
      />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <div className="pb-2 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold tracking-widest text-[#D4AF37] uppercase">
              Operator Knowledge Base
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E] tracking-tight">
            How to Use SANCHARI Admin
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Simple step-by-step guides written in plain English. No technical skills required.
          </p>
        </div>

        {/* Guides List */}
        <div className="space-y-6">
          {guides.map((guide, idx) => {
            const Icon = guide.icon;

            return (
              <div
                key={idx}
                className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-xs space-y-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#0F3D2E] text-[#D4AF37] flex items-center justify-center shadow-xs">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-[#0F3D2E]">
                      {guide.title}
                    </h2>
                    <span className="text-xs text-[#D4AF37] font-semibold">
                      Guide #{idx + 1}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  {guide.steps.map((step, sIdx) => (
                    <div key={sIdx} className="flex items-start gap-3 text-xs sm:text-sm text-gray-700">
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600 shrink-0 mt-0.5"
                      />
                      <span>{step}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-3 border-t border-gray-100">
                  <Link
                    href={guide.link}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-emerald-800 hover:text-emerald-950 hover:underline"
                  >
                    <span>{guide.linkText}</span>
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* WhatsApp Direct Support Banner */}
        <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-900 to-[#0F3D2E] text-white shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-lg font-serif font-black text-white">
              Need personal assistance?
            </h3>
            <p className="text-xs sm:text-sm text-emerald-200">
              Our engineering support team is available on WhatsApp to answer any questions or help you set up trips.
            </p>
          </div>

          <a
            href="https://wa.me/919999999999?text=Hi%20SANCHARI%20engineering%20team%2C%20I%20need%20help%20with%20my%20admin%20portal."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs sm:text-sm shadow-md transition-all hover:scale-102 shrink-0"
          >
            <MessageCircle size={18} />
            <span>Chat with Support</span>
          </a>
        </div>
      </main>

      <AdminMobileNav />
    </div>
  );
}
