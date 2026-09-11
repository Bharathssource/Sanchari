import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";

export async function GET(request: Request) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const [newEnquiries, upcomingDepartures, activeTrips, totalCustomers] = await Promise.all([
      prisma.enquiry.count({ where: { status: "NEW" } }),
      prisma.tripDeparture.count({ where: { status: "SCHEDULED" } }),
      prisma.trip.count({ where: { isActive: true, isPublished: true } }),
      prisma.profile.count({ where: { role: "USER" } }),
    ]);

    return NextResponse.json(
      {
        newEnquiries,
        upcomingDepartures,
        activeTrips,
        totalCustomers,
        websiteLive: true,
      },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN STATS ERROR]:", err);
    return NextResponse.json({ error: "Failed to load admin stats." }, { status: 500 });
  }
}
