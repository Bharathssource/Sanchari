import { getSpiritualTrips } from "@/lib/packages";
import OneDayTripsClient from "@/components/trips/views/OneDayTripsClient";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Spiritual One Day Trips Packages | Sanchari",
  description:
    "Discover sacred temple architecture, divine sanctuaries, and tranquil pilgrimage day trails starting from Bengaluru.",
};

export default async function SpiritualOneDayTripsPage() {
  const trips = await getSpiritualTrips();
  return <OneDayTripsClient initialTrips={trips} mode="spiritual-dedicated" />;
}
