import { getAllPackages } from "@/lib/packages";
import SearchClient from "@/components/trips/views/SearchClient";

export default async function SearchPage() {
  const trips = await getAllPackages();
  return <SearchClient initialTrips={trips} />;
}
