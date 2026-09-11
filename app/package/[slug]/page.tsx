import { notFound, redirect } from "next/navigation";
import { getPackageBySlug } from "@/lib/packages";

export const dynamic = "force-dynamic";

export default async function PackageRedirectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const trip = await getPackageBySlug(slug);

  if (!trip) {
    notFound();
  }

  const categoryPathMap: Record<string, string> = {
    "one-day": "/one-day-trips",
    "two-day": "/two-day-trips",
    "three-day": "/three-day-trips",
    sunrise: "/sunrise-treks",
  };

  const basePath = categoryPathMap[trip.category] || "/one-day-trips";
  redirect(`${basePath}/${trip.slug}`);
}
