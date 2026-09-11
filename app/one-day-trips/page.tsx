import { getAllOneDayTrips } from "@/lib/packages";
import OneDayTripsClient from "@/components/trips/views/OneDayTripsClient";

export default async function OneDayTripsPage() {
  const trips = await getAllOneDayTrips();
  return <OneDayTripsClient initialTrips={trips} />;
}
