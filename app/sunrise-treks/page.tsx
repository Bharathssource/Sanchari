import { getSunriseTrips } from "@/lib/packages";
import SunriseTreksClient from "@/components/trips/views/SunriseTreksClient";

export default async function SunriseTreksPage() {
  const trips = await getSunriseTrips();
  return <SunriseTreksClient initialTrips={trips} />;
}
