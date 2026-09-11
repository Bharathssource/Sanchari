import { destinationsData } from "@/data/destinations";
import { getTripsByDestination } from "@/lib/packages";
import DestinationDetailClient from "@/components/trips/views/DestinationDetailClient";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

export default async function DestinationDetailPage({ params }: DestinationPageProps) {
  const { slug } = await params;
  const destination = destinationsData.find(
    (d) => d.slug === slug || d.id === slug
  );

  const packages = await getTripsByDestination(slug);

  return (
    <DestinationDetailClient
      destination={destination as (typeof destinationsData)[0]}
      packages={packages}
    />
  );
}
