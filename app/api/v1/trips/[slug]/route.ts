import { NextResponse } from "next/server";
import { getPackageBySlug } from "@/lib/packages";
import { isUuid } from "@/lib/validations/departure";

interface RouteParams {
  params: Promise<{ slug: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slug } = await params;
    const trip = await getPackageBySlug(slug);

    if (!trip) {
      return NextResponse.json(
        { error: "Trip not found with specified slug." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      source: isUuid(trip.id) ? "database" : "static_dataset",
      trip,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
