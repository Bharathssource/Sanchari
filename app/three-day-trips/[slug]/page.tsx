import { notFound } from "next/navigation";
import { getPackageBySlug, getRelatedTrips } from "@/lib/packages";
import ThreeDayDetailClient from "@/components/trips/views/ThreeDayDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function ThreeDayTripDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    notFound();
  }

  const relatedTrips = await getRelatedTrips(trip, 3);

  return <ThreeDayDetailClient trip={trip} initialRelatedTrips={relatedTrips} />;
}
