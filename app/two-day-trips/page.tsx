import { getTwoDayTrips } from "@/lib/packages";
import TwoDayTripsClient from "@/components/trips/views/TwoDayTripsClient";

export default async function TwoDayTripsPage() {
  const trips = await getTwoDayTrips();
  return <TwoDayTripsClient initialTrips={trips} />;
}
