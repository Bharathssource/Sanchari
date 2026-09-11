import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";
import { getAdminSession } from "@/lib/admin-auth";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import DeparturesManagementClient from "@/components/admin/DeparturesManagementClient";

export const dynamic = "force-dynamic";

export default async function AdminDeparturesPage() {
  const session = await getAdminSession();

  if (!session || !session.authorized || !session.user || !session.profile) {
    redirect("/admin/login");
  }

  const { user, profile } = session;

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-[#0F3D2E] flex flex-col pb-24 lg:pb-12">
      <AdminHeader
        userEmail={user.email}
        userName={profile.fullName || user.name}
        userRole={profile.role}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Suspense
          fallback={
            <div className="bg-white rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
              <Loader2 size={32} className="animate-spin text-[#0F3D2E]" />
              <p className="text-sm text-gray-500">Loading departures...</p>
            </div>
          }
        >
          <DeparturesManagementClient />
        </Suspense>
      </main>

      <AdminMobileNav />
    </div>
  );
}
