import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import CustomersManagementClient from "@/components/admin/CustomersManagementClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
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
        <CustomersManagementClient />
      </main>

      <AdminMobileNav />
    </div>
  );
}
