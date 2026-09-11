import { redirect } from "next/navigation";
import Link from "next/link";
import {
  ShieldCheck,
  Package,
  CalendarDays,
  MessageSquare,
  Image as ImageIcon,
  ExternalLink,
  Lock,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import AdminLogoutButton from "@/components/admin/AdminLogoutButton";

export default async function AdminDashboardPage() {
  // Authoritative server-side authorization
  const session = await getAdminSession();

  if (!session || !session.authorized || !session.user || !session.profile) {
    redirect("/admin/login");
  }

  const { user, profile } = session;

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-[#0F3D2E]/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
          {/* Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] text-[#D4AF37] flex items-center justify-center shadow-sm">
              <ShieldCheck size={22} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif font-black text-lg sm:text-xl tracking-tight text-[#0F3D2E]">
                  SANCHARI
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold tracking-wider bg-[#D4AF37]/15 text-[#0F3D2E] border border-[#D4AF37]/40 uppercase">
                  Admin
                </span>
              </div>
              <p className="text-[11px] text-gray-500 hidden sm:block">
                Master Administration & Content Portal
              </p>
            </div>
          </div>

          {/* User Controls & Logout */}
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-bold text-[#0F3D2E] truncate max-w-[180px]">
                {profile.fullName || user.name}
              </div>
              <div className="text-[10px] text-gray-400 font-mono">
                Role: {profile.role}
              </div>
            </div>
            <AdminLogoutButton />
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
        {/* Welcome Banner */}
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#0F3D2E]/10 shadow-sm relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                <CheckCircle2 size={14} className="text-emerald-600" />
                <span>Phase 4 Server-Side Authorization Verified</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-serif font-black text-[#0F3D2E] tracking-tight">
                Welcome, {profile.fullName || "Administrator"}
              </h1>
              <p className="text-xs sm:text-sm text-gray-600 max-w-2xl">
                You are securely authenticated with authoritative administrator permissions.
                The management modules below are staged for Phase 5 content operations.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#0F3D2E] bg-[#F6F5F0] hover:bg-[#eae8e0] border border-[#0F3D2E]/10 transition-colors"
              >
                <span>View Live Website</span>
                <ExternalLink size={14} />
              </Link>
            </div>
          </div>
        </section>

        {/* Section 18: Core Admin Management Modules (Placeholders) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#0F3D2E]">
              Management Foundations
            </h2>
            <span className="text-xs text-gray-400 font-medium">
              Scheduled for Phase 5
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* 1. Packages */}
            <div className="bg-white rounded-2xl p-6 border border-[#0F3D2E]/10 shadow-sm hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center">
                  <Package size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3D2E]">Packages</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Manage the 23 verified catalog packages, pricing, itineraries, and inclusions.
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} />
                  Phase 5 Module
                </span>
                <Lock size={14} className="text-gray-300" />
              </div>
            </div>

            {/* 2. Departures */}
            <div className="bg-white rounded-2xl p-6 border border-[#0F3D2E]/10 shadow-sm hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center">
                  <CalendarDays size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3D2E]">Departures</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Schedule trek batches, update seat counts, and manage departure status.
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} />
                  Phase 5 Module
                </span>
                <Lock size={14} className="text-gray-300" />
              </div>
            </div>

            {/* 3. Enquiries */}
            <div className="bg-white rounded-2xl p-6 border border-[#0F3D2E]/10 shadow-sm hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3D2E]">Enquiries</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Track customer leads, WhatsApp inquiries, and booking requests in real time.
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} />
                  Phase 5 Module
                </span>
                <Lock size={14} className="text-gray-300" />
              </div>
            </div>

            {/* 4. Media */}
            <div className="bg-white rounded-2xl p-6 border border-[#0F3D2E]/10 shadow-sm hover:border-[#0F3D2E]/30 transition-all flex flex-col justify-between group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-[#0F3D2E]/5 text-[#0F3D2E] flex items-center justify-center">
                  <ImageIcon size={24} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0F3D2E]">Media</h3>
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    Upload and manage hero visuals, trip galleries, and optimized marketing imagery.
                  </p>
                </div>
              </div>
              <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400 font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} />
                  Phase 5 Module
                </span>
                <Lock size={14} className="text-gray-300" />
              </div>
            </div>
          </div>
        </section>

        {/* Security & RBAC Audit Panel */}
        <section className="bg-white rounded-2xl p-6 border border-[#0F3D2E]/10 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#0F3D2E] mb-4">
            Security & Identity Status
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] border border-black/5">
              <span className="text-gray-500 block mb-1">Authenticated Email</span>
              <span className="font-mono font-semibold text-[#0F3D2E] break-all">
                {user.email}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] border border-black/5">
              <span className="text-gray-500 block mb-1">Assigned Role</span>
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                <ShieldCheck size={14} />
                {profile.role} (Authoritative)
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F6F5F0] border border-black/5">
              <span className="text-gray-500 block mb-1">RBAC Verification</span>
              <span className="text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 size={14} />
                Server-Side Validated
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#0F3D2E]/10 bg-white py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-500">
          <div>SANCHARI Administration Portal &bull; Phase 4 RBAC Verified</div>
          <div className="text-[11px] text-gray-400">
            Strictly for authorized personnel only
          </div>
        </div>
      </footer>
    </div>
  );
}
