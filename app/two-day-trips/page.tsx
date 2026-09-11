import { getTwoDayTrips } from "@/lib/packages";
import TwoDayTripsClient from "@/components/trips/views/TwoDayTripsClient";

export const dynamic = "force-dynamic";

export default async function TwoDayTripsPage() {
  const trips = await getTwoDayTrips();
  return <TwoDayTripsClient initialTrips={trips} />;
}
