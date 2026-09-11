import { getThreeDayTrips } from "@/lib/packages";
import ThreeDayTripsClient from "@/components/trips/views/ThreeDayTripsClient";

export default async function ThreeDayTripsPage() {
  const trips = await getThreeDayTrips();
  return <ThreeDayTripsClient initialTrips={trips} />;
}
