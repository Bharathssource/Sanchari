import { notFound } from "next/navigation";
import { getPackageBySlug, getRelatedTrips } from "@/lib/packages";
import SunriseDetailClient from "@/components/trips/views/SunriseDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function SunriseTrekDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    notFound();
  }

  const relatedTrips = await getRelatedTrips(trip, 3);

  return <SunriseDetailClient trip={trip} initialRelatedTrips={relatedTrips} />;
}
