import { notFound } from "next/navigation";
import { getPackageBySlug, getRelatedTrips } from "@/lib/packages";
import TwoDayDetailClient from "@/components/trips/views/TwoDayDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function TwoDayTripDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    notFound();
  }

  const relatedTrips = await getRelatedTrips(trip, 3);

  return <TwoDayDetailClient trip={trip} initialRelatedTrips={relatedTrips} />;
}
