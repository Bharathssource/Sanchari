import { getSunriseTrips } from "@/lib/packages";
import SunriseTreksClient from "@/components/trips/views/SunriseTreksClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sunrise Treks Near Bangalore | Sanchari",
  description:
    "Experience guided sunrise treks near Bangalore. Early morning hikes to Nandi Hills, Skandagiri, Makalidurga and more with transport, breakfast, and experienced trek leads.",
  alternates: { canonical: "https://sancharix.in/sunrise-treks" },
  openGraph: {
    title: "Sunrise Treks Near Bangalore | Sanchari",
    description:
      "Experience guided sunrise treks near Bangalore. Early morning hikes to Nandi Hills, Skandagiri, Makalidurga and more with transport, breakfast, and experienced trek leads.",
    url: "https://sancharix.in/sunrise-treks",
    type: "website",
    siteName: "Sanchari",
  },
  twitter: {
    card: "summary_large_image",
    title: "Sunrise Treks Near Bangalore | Sanchari",
    description:
      "Experience guided sunrise treks near Bangalore. Early morning hikes to Nandi Hills, Skandagiri, Makalidurga and more with transport, breakfast, and experienced trek leads.",
  },
};

export default async function SunriseTreksPage() {
  const trips = await getSunriseTrips();
  return <SunriseTreksClient initialTrips={trips} />;
}
