import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import AdminHeader from "@/components/admin/AdminHeader";
import AdminMobileNav from "@/components/admin/AdminMobileNav";
import TripEditorForm from "@/components/admin/TripEditorForm";

import { allTrips } from "@/data/trips";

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

  let trip: Record<string, unknown> | null = null;
  try {
    trip = await prisma.trip.findFirst({
      where: { OR: [{ id }, { slug: id }] },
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
  } catch (err) {
    console.warn("[ADMIN EDIT TRIP DB FALLBACK]:", err);
  }

  if (!trip) {
    const staticTrip = allTrips.find((t) => t.id === id || t.slug === id);
    if (staticTrip) {
      trip = {
        id: staticTrip.id,
        slug: staticTrip.slug,
        title: staticTrip.title,
        basePrice: staticTrip.price,
        price: staticTrip.price,
        originalPrice: staticTrip.originalPrice,
        description: staticTrip.description,
        duration: staticTrip.duration,
        heroImage: staticTrip.image,
        images: (staticTrip.gallery && staticTrip.gallery.length > 0)
          ? staticTrip.gallery.map((img: string, i: number) => ({ imageUrl: img, isHero: i === 0, sortOrder: i }))
          : [{ imageUrl: staticTrip.image, isHero: true, sortOrder: 0 }],
        highlights: staticTrip.highlights?.map((h: string, i: number) => ({ text: h, sortOrder: i })) || [],
        inclusions: staticTrip.inclusions?.map((inc: string, i: number) => ({ text: inc, sortOrder: i })) || [],
        exclusions: staticTrip.exclusions?.map((exc: string, i: number) => ({ text: exc, sortOrder: i })) || [],
        pickupPoints: (staticTrip.pickupLocationsList && staticTrip.pickupLocationsList.length > 0)
          ? staticTrip.pickupLocationsList.map((p, i: number) => ({ locationName: p.location, pickupTime: p.time, sortOrder: i }))
          : staticTrip.pickup?.map((p: string, i: number) => ({ locationName: p, pickupTime: "06:00 AM", sortOrder: i })) || [],
        notes: staticTrip.notes?.map((n: string, i: number) => ({ noteText: n, sortOrder: i })) || [],
        category: {
          id: (staticTrip.isSpiritual || staticTrip.subCategory === "spiritual") ? "spiritual-one-day" : staticTrip.category,
          title: (staticTrip.isSpiritual || staticTrip.subCategory === "spiritual") ? "Spiritual One Day Trips" : staticTrip.category,
          name: (staticTrip.isSpiritual || staticTrip.subCategory === "spiritual") ? "Spiritual One Day Trips" : staticTrip.category,
        },
        categoryId: (staticTrip.isSpiritual || staticTrip.subCategory === "spiritual") ? "spiritual-one-day" : staticTrip.category,
        isPublished: true,
        isActive: true,
      };
    } else {
      redirect("/admin/trips");
    }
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
