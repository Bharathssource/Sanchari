import { getThreeDayTrips } from "@/lib/packages";
import ThreeDayTripsClient from "@/components/trips/views/ThreeDayTripsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Three Day Trips From Bangalore | Sanchari",
  description:
    "Explore curated three day trips from Bangalore. Extended getaways to hill stations, backwaters, and heritage sites with comfortable stays, meals, and guided experiences.",
  alternates: { canonical: "https://sancharix.in/three-day-trips" },
  openGraph: {
    title: "Three Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated three day trips from Bangalore. Extended getaways to hill stations, backwaters, and heritage sites with comfortable stays, meals, and guided experiences.",
    url: "https://sancharix.in/three-day-trips",
    type: "website",
    siteName: "Sanchari",
  },
  twitter: {
    card: "summary_large_image",
    title: "Three Day Trips From Bangalore | Sanchari",
    description:
      "Explore curated three day trips from Bangalore. Extended getaways to hill stations, backwaters, and heritage sites with comfortable stays, meals, and guided experiences.",
  },
};

export default async function ThreeDayTripsPage() {
  const trips = await getThreeDayTrips();
  return <ThreeDayTripsClient initialTrips={trips} />;
}
