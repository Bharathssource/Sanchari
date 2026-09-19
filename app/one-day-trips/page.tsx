import { getAllOneDayTrips } from "@/lib/packages";
import OneDayTripsClient from "@/components/trips/views/OneDayTripsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "One Day Trips From Bangalore | Sanchari",
  description:
    "Explore curated one day trips from Bangalore. Day trips to waterfalls, hills, temples, and heritage sites with comfortable transport and meals.",
  alternates: { canonical: "https://sancharix.in/one-day-trips" },
  openGraph: {
    title: "One Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated one day trips from Bangalore. Day trips to waterfalls, hills, temples, and heritage sites with comfortable transport and meals.",
    url: "https://sancharix.in/one-day-trips",
    type: "website",
    siteName: "Sanchari",
  },
  twitter: {
    card: "summary_large_image",
    title: "One Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated one day trips from Bangalore. Day trips to waterfalls, hills, temples, and heritage sites with comfortable transport and meals.",
  },
};

export default async function OneDayTripsPage() {
  const trips = await getAllOneDayTrips();
  return <OneDayTripsClient initialTrips={trips} />;
}
