import { getAllPackages, getUpcomingWeekendDates } from "@/lib/packages";
import UpcomingDeparturesClient from "@/components/trips/views/UpcomingDeparturesClient";

export const dynamic = "force-dynamic";

export default async function UpcomingDeparturesPage() {
  const [trips, weekendDates] = await Promise.all([
    getAllPackages(),
    getUpcomingWeekendDates(),
  ]);

  return (
    <UpcomingDeparturesClient
      initialTrips={trips}
      weekendDates={weekendDates}
    />
  );
}
