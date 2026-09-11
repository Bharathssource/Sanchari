import { getAllOneDayTrips } from "@/lib/packages";
import OneDayTripsClient from "@/components/trips/views/OneDayTripsClient";

export const dynamic = "force-dynamic";

export default async function OneDayTripsPage() {
  const trips = await getAllOneDayTrips();
  return <OneDayTripsClient initialTrips={trips} />;
}
