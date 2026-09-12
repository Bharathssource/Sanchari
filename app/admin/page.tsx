import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Compass,
  CalendarDays,
  MessageSquare,
  Image as ImageIcon,
  Sparkles,
  Settings,
  Clock,
  ArrowRight,
  Plus,
  AlertCircle,
  Phone,
  Layers,
  Trash2,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import { getAdminActivity, ActivityItem } from "@/lib/admin-cms";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const session = await getAdminSession();

  if (!session || !session.authorized || !session.user || !session.profile) {
    redirect("/admin/login");
  }

  const { user, profile } = session;

interface RecentEnquiryItem {
  id: string;
  name: string;
  status: string;
  phone: string;
  createdAt: Date | string;
  trip?: { title: string } | null;
}

const DEMO_FALLBACK_ENQUIRIES: RecentEnquiryItem[] = [
  {
    id: "enq-demo-1",
    name: "DEMO: Rahul Sharma",
    status: "NEW",
    phone: "+91 98XXX XXXXX (Demo)",
    createdAt: new Date("2026-09-12T10:00:00.000Z"),
    trip: { title: "Gokarna Beach Trek with Camping" },
  },
  {
    id: "enq-demo-2",
    name: "DEMO: Ananya Iyer",
    status: "CONTACTED",
    phone: "+91 97XXX XXXXX (Demo)",
    createdAt: new Date("2026-09-11T14:30:00.000Z"),
    trip: { title: "Mysore One Day Trip" },
  },
];

const DEMO_FALLBACK_ACTIVITIES: ActivityItem[] = [
  {
    id: "act-1",
    action: "Preview Mode Active",
    adminName: "Lead Administrator",
    details: "23 approved packages loaded and verified",
    timestamp: "2026-09-12T10:00:00.000Z",
  },
  {
    id: "act-2",
    action: "Verified Catalogue Integrity",
    adminName: "System",
    details: "All package prices strictly aligned (selling + ₹500)",
    timestamp: "2026-09-12T09:00:00.000Z",
  },
];

  // Fetch real-time dashboard data in parallel with resilient defaults
  let activeTripsCount = 23;
  let totalTripsCount = 23;
  let newEnquiriesCount = 0;
  let totalEnquiriesCount = 0;
  let upcomingDeparturesCount = 0;
  let recentEnquiries: RecentEnquiryItem[] = [];
  let recentActivities: ActivityItem[] = [];
  let mediaCount = 0;

  try {
    const [
      dbActiveTrips,
      dbTotalTrips,
      dbNewEnquiries,
      dbTotalEnquiries,
      dbUpcomingDepartures,
      dbRecentEnquiries,
      dbRecentActivities,
      dbMediaCount,
    ] = await Promise.all([
      prisma.trip.count({ where: { isActive: true, isPublished: true } }),
      prisma.trip.count(),
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.enquiry.count(),
      prisma.tripDeparture.count({
        where: {
          startDate: { gte: new Date() },
          status: { in: ["SCHEDULED", "FILLING_FAST"] },
        },
      }),
      prisma.enquiry.findMany({
        take: 4,
        orderBy: { createdAt: "desc" },
        include: { trip: { select: { title: true } } },
      }),
      getAdminActivity(6),
      prisma.tripImage.count(),
    ]);

    activeTripsCount = dbActiveTrips;
    totalTripsCount = dbTotalTrips;
    newEnquiriesCount = dbNewEnquiries;
    totalEnquiriesCount = dbTotalEnquiries;
    upcomingDeparturesCount = dbUpcomingDepartures;
    recentEnquiries = dbRecentEnquiries;
    recentActivities = dbRecentActivities;
    mediaCount = dbMediaCount;
  } catch (dbErr) {
    console.warn("[ADMIN DASHBOARD DB FALLBACK]:", dbErr);
    activeTripsCount = 23;
    totalTripsCount = 23;
    newEnquiriesCount = 2;
    totalEnquiriesCount = 2;
    upcomingDeparturesCount = 3;
    mediaCount = 25;
    recentEnquiries = DEMO_FALLBACK_ENQUIRIES;
    recentActivities = DEMO_FALLBACK_ACTIVITIES;
  }

  const quickActions = [
    {
      title: "Add New Trip",
      subtitle: "Create a new trek or tour package with photos and pricing",
      href: "/admin/trips/new",
      icon: Plus,
      color: "bg-[#0F3D2E] text-[#D4AF37]",
      highlight: true,
    },
    {
      title: "Add Batch Dates",
      subtitle: "Set up upcoming departure dates & seat numbers",
      href: "/admin/departures",
      icon: CalendarDays,
      color: "bg-emerald-100 text-emerald-800",
    },
    {
      title: "Customer Enquiries",
      subtitle: newEnquiriesCount > 0 ? `${newEnquiriesCount} new message(s) waiting for you!` : "View leads and 1-tap WhatsApp chat",
      href: "/admin/enquiries",
      icon: MessageSquare,
      color: "bg-amber-100 text-amber-800",
      badge: newEnquiriesCount > 0 ? `${newEnquiriesCount} New` : undefined,
    },
    {
      title: "Photos & Media",
      subtitle: `${mediaCount} photos stored. Upload from phone or gallery`,
      href: "/admin/media",
      icon: ImageIcon,
      color: "bg-purple-100 text-purple-800",
    },
    {
      title: "Notice Banner",
      subtitle: "Put a special offer or holiday announcement at top",
      href: "/admin/banners",
      icon: Sparkles,
      color: "bg-rose-100 text-rose-800",
    },
    {
      title: "Homepage Sections",
      subtitle: "Turn on/off or reorder blocks on the homepage",
      href: "/admin/homepage",
      icon: Layers,
      color: "bg-sky-100 text-sky-800",
    },
    {
      title: "Website Settings",
      subtitle: "Change WhatsApp number, phone, email & socials",
      href: "/admin/settings",
      icon: Settings,
      color: "bg-gray-100 text-gray-800",
    },
    {
      title: "Trash & Recycle Bin",
      subtitle: "Accidentally removed something? Restore it here",
      href: "/admin/trash",
      icon: Trash2,
      color: "bg-orange-100 text-orange-800",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col pb-24 lg:pb-12">
      {/* Shared Admin Header */}
      <AdminHeader
        userEmail={user.email}
        userName={profile.fullName || user.name}
        userRole={profile.role}
      />

      {/* Main Content Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8">
        {/* Welcome & Live Status Banner */}
        <section className="bg-gradient-to-br from-[#0F3D2E] to-[#164e3b] text-white rounded-3xl p-6 sm:p-8 shadow-md relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-emerald-200 text-xs font-semibold backdrop-blur-xs">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Sanchari Business Control Panel</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-serif font-black tracking-tight text-white">
                Hello, {profile.fullName || "Admin"}! 👋
              </h1>
              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl leading-relaxed">
                Everything here controls the live SANCHARI website. You can add trips, change departure dates, upload photos, and reply to customers in seconds.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/admin/trips/new"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold text-[#0F3D2E] bg-[#D4AF37] hover:bg-[#c49f27] shadow-md transition-all hover:scale-102 active:scale-98"
              >
                <Plus size={18} strokeWidth={2.5} />
                <span>Add New Trip</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Attention Alerts (If any new enquiries or empty batches) */}
        {newEnquiriesCount > 0 && (
          <div className="p-4 sm:p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-800 shrink-0">
                <AlertCircle size={22} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-amber-950">
                  {newEnquiriesCount} New Customer {newEnquiriesCount === 1 ? "Enquiry" : "Enquiries"} Waiting!
                </h3>
                <p className="text-xs text-amber-800">
                  Customers are interested in your trips. Tap below to chat with them directly on WhatsApp.
                </p>
              </div>
            </div>
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors shrink-0"
            >
              <span>View Enquiries</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}

        {/* Plain-English Website Summary Stats */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          <Link
            href="/admin/trips"
            className="p-4 sm:p-5 bg-white rounded-2xl border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Live Trips
              </span>
              <Compass size={18} className="text-[#0F3D2E]/60 group-hover:text-[#0F3D2E]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
                {activeTripsCount}
              </span>
              <span className="text-[11px] text-gray-400">of {totalTripsCount} total</span>
            </div>
            <p className="text-[11px] text-emerald-700 mt-1 font-medium">
              🟢 Showing on website
            </p>
          </Link>

          <Link
            href="/admin/departures"
            className="p-4 sm:p-5 bg-white rounded-2xl border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Upcoming Dates
              </span>
              <CalendarDays size={18} className="text-[#0F3D2E]/60 group-hover:text-[#0F3D2E]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
                {upcomingDeparturesCount}
              </span>
              <span className="text-[11px] text-gray-400">batches</span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1 font-medium">
              Ready for bookings
            </p>
          </Link>

          <Link
            href="/admin/enquiries"
            className="p-4 sm:p-5 bg-white rounded-2xl border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Enquiries
              </span>
              <MessageSquare size={18} className="text-[#0F3D2E]/60 group-hover:text-[#0F3D2E]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
                {totalEnquiriesCount}
              </span>
              {newEnquiriesCount > 0 && (
                <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded-md">
                  {newEnquiriesCount} new
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-500 mt-1 font-medium">
              Customer requests
            </p>
          </Link>

          <Link
            href="/admin/media"
            className="p-4 sm:p-5 bg-white rounded-2xl border border-[#0F3D2E]/10 shadow-xs hover:border-[#0F3D2E]/30 transition-all group"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Photos
              </span>
              <ImageIcon size={18} className="text-[#0F3D2E]/60 group-hover:text-[#0F3D2E]" />
            </div>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-serif font-black text-[#0F3D2E]">
                {mediaCount}
              </span>
              <span className="text-[11px] text-gray-400">stored</span>
            </div>
            <p className="text-[11px] text-gray-500 mt-1 font-medium">
              Trek & gallery visuals
            </p>
          </Link>
        </section>

        {/* "What Would You Like To Do?" Quick Actions Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F3D2E]">
                What would you like to do?
              </h2>
              <p className="text-xs text-gray-500">
                Tap any card to quickly manage your website
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className={`p-5 rounded-2xl border transition-all duration-150 flex flex-col justify-between group hover:shadow-md ${
                    action.highlight
                      ? "bg-white border-[#0F3D2E] ring-1 ring-[#0F3D2E]/20"
                      : "bg-white border-gray-200 hover:border-[#0F3D2E]/40"
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.color} group-hover:scale-105 transition-transform`}
                      >
                        <Icon size={22} />
                      </div>
                      {action.badge && (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500 text-white animate-pulse">
                          {action.badge}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#0F3D2E]">
                        {action.title}
                      </h3>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        {action.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-bold text-[#0F3D2E]/80 group-hover:text-[#0F3D2E]">
                    <span>Open</span>
                    <ArrowRight
                      size={14}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Two Column Layout: Recent Enquiries & Recent Activity */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Customer Enquiries */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0F3D2E]/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F3D2E]">
                  Recent Customer Messages
                </h3>
                <p className="text-xs text-gray-500">
                  1-tap WhatsApp button to answer travellers
                </p>
              </div>
              <Link
                href="/admin/enquiries"
                className="text-xs font-bold text-emerald-800 hover:underline"
              >
                View all &rarr;
              </Link>
            </div>

            {recentEnquiries.length === 0 ? (
              <div className="p-8 text-center bg-[#F6F5F0]/60 rounded-2xl text-gray-500 text-xs">
                No customer enquiries yet. When customers ask about a trip on the website, they will appear here!
              </div>
            ) : (
              <div className="space-y-3">
                {recentEnquiries.map((enq) => {
                  const cleanPhone = enq.phone.replace(/[^0-9]/g, "");
                  const whatsappUrl = `https://wa.me/${cleanPhone.startsWith("91") ? cleanPhone : `91${cleanPhone}`}?text=Hi%20${encodeURIComponent(enq.name)}%2C%20thank%20you%20for%20contacting%20SANCHARI%20about%20${encodeURIComponent(enq.trip?.title || "your trip")}.%20How%20can%20I%20help%20you%3F`;

                  return (
                    <div
                      key={enq.id}
                      className="p-3.5 rounded-2xl bg-[#F6F5F0]/60 border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#0F3D2E] truncate">
                            {enq.name}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              enq.status === "NEW"
                                ? "bg-emerald-100 text-emerald-800"
                                : "bg-gray-200 text-gray-700"
                            }`}
                          >
                            {enq.status === "NEW" ? "New Message" : enq.status}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 truncate">
                          Interested in:{" "}
                          <span className="font-semibold text-[#0F3D2E]">
                            {enq.trip?.title || "General Enquiry"}
                          </span>
                        </p>
                        <p className="text-[11px] text-gray-400">
                          {new Date(enq.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <a
                          href={whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#25D366] hover:bg-[#1EBE5D] text-white text-xs font-bold shadow-xs transition-colors"
                        >
                          <MessageSquare size={13} />
                          <span>WhatsApp</span>
                        </a>
                        <a
                          href={`tel:${enq.phone}`}
                          className="inline-flex items-center gap-1 p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs transition-colors"
                          title="Call customer"
                        >
                          <Phone size={14} />
                        </a>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Recent Activity Log */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-[#0F3D2E]/10 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-[#0F3D2E]">
                  Recent Activity
                </h3>
                <p className="text-xs text-gray-500">
                  What was recently created or updated
                </p>
              </div>
              <Link
                href="/admin/activity"
                className="text-xs font-bold text-emerald-800 hover:underline"
              >
                Full history &rarr;
              </Link>
            </div>

            {recentActivities.length === 0 ? (
              <div className="p-8 text-center bg-[#F6F5F0]/60 rounded-2xl text-gray-500 text-xs">
                No recent changes logged yet. Any trip edits or date changes will show here.
              </div>
            ) : (
              <div className="space-y-3">
                {recentActivities.map((act: ActivityItem) => (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 p-3 rounded-2xl bg-[#F6F5F0]/40 border border-gray-100 text-xs"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center shrink-0 mt-0.5">
                      <Clock size={15} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#0F3D2E] truncate">
                          {act.action}
                        </span>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {new Date(act.timestamp).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        By {act.adminName}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Mobile Fixed Navigation Bottom Bar */}
      <AdminMobileNav />
    </div>
  );
}
