import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import TripEditorForm from "@/components/admin/TripEditorForm";

export const dynamic = "force-dynamic";

interface EditTripPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTripPage({ params }: EditTripPageProps) {
  const session = await getAdminSession();

  if (!session || !session.authorized || !session.user || !session.profile) {
    redirect("/admin/login");
  }

  const { id } = await params;

  const trip = await prisma.trip.findUnique({
    where: { id },
    include: {
      category: true,
      destination: true,
      images: { orderBy: { sortOrder: "asc" } },
      highlights: { orderBy: { sortOrder: "asc" } },
      itineraryDays: { orderBy: { dayNumber: "asc" } },
      inclusions: { orderBy: { sortOrder: "asc" } },
      exclusions: { orderBy: { sortOrder: "asc" } },
      thingsToCarry: { orderBy: { sortOrder: "asc" } },
      pickupPoints: { orderBy: { sortOrder: "asc" } },
      notes: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!trip) {
    redirect("/admin/trips");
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
        <TripEditorForm initialTrip={trip} mode="edit" />
      </main>

      <AdminMobileNav />
    </div>
  );
}
