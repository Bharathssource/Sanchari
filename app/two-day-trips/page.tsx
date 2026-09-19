import { getTwoDayTrips } from "@/lib/packages";
import TwoDayTripsClient from "@/components/trips/views/TwoDayTripsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Two Day Trips From Bangalore | Sanchari",
  description:
    "Explore curated two day trips from Bangalore. Weekend getaways to hill stations, beaches, waterfalls, and wildlife sanctuaries with comfortable stays and meals.",
  alternates: { canonical: "https://sancharix.in/two-day-trips" },
  openGraph: {
    title: "Two Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated two day trips from Bangalore. Weekend getaways to hill stations, beaches, waterfalls, and wildlife sanctuaries with comfortable stays and meals.",
    url: "https://sancharix.in/two-day-trips",
    type: "website",
    siteName: "Sanchari",
  },
  twitter: {
    card: "summary_large_image",
    title: "Two Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated two day trips from Bangalore. Weekend getaways to hill stations, beaches, waterfalls, and wildlife sanctuaries with comfortable stays and meals.",
  },
};

export default async function TwoDayTripsPage() {
  const trips = await getTwoDayTrips();
  return <TwoDayTripsClient initialTrips={trips} />;
}
