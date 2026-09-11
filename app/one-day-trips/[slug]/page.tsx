import { notFound } from "next/navigation";
import { getPackageBySlug, getRelatedTrips } from "@/lib/packages";
import OneDayDetailClient from "@/components/trips/views/OneDayDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function OneDayTripDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    notFound();
  }

  const relatedTrips = await getRelatedTrips(trip, 3);

  return <OneDayDetailClient trip={trip} initialRelatedTrips={relatedTrips} />;
}
