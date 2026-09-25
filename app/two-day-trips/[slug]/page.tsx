import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPackageBySlug, getRelatedTrips } from "@/lib/packages";
import TwoDayDetailClient from "@/components/trips/views/TwoDayDetailClient";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    return { title: "Package Not Found | Sanchari" };
  }

  const baseUrl = "https://sancharix.in";
  const canonicalUrl = `${baseUrl}/two-day-trips/${slug}`;

  return {
    title: trip.metaTitle || `${trip.title} | Sanchari`,
    description: trip.metaDescription || trip.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: trip.metaTitle || `${trip.title} | Sanchari`,
      description: trip.metaDescription || trip.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Sanchari",
      images: [
        {
          url: trip.image,
          width: 1200,
          height: 630,
          alt: trip.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: trip.metaTitle || `${trip.title} | Sanchari`,
      description: trip.metaDescription || trip.description,
      images: [trip.image],
    },
  };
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
