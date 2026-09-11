import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/admin-auth";
import { logAdminActivity } from "@/lib/admin-cms";
import { EnquiryStatus } from "@prisma/client";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function PUT(request: Request, { params }: RouteParams) {
  const auth = await requireAdmin(request);
  if (!auth.authorized) {
    return auth.response;
  }

  try {
    const { id } = await params;
    const body = await request.json();
    const { status, notes } = body;

    const existing = await prisma.enquiry.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    let validStatus: EnquiryStatus | undefined = undefined;
    if (status) {
      const s = String(status).toUpperCase();
      if (s === "NEW") validStatus = EnquiryStatus.NEW;
      else if (s === "CONTACTED" || s === "FOLLOW_UP") validStatus = EnquiryStatus.CONTACTED;
      else if (s === "BOOKED" || s === "CONVERTED") validStatus = EnquiryStatus.BOOKED;
      else if (s === "CLOSED") validStatus = EnquiryStatus.CLOSED;
    }

    const updated = await prisma.enquiry.update({
      where: { id },
      data: {
        ...(validStatus && { status: validStatus }),
        ...(notes !== undefined && { notes }),
      },
    });

    await logAdminActivity(
      `Updated enquiry status for "${updated.name}"`,
      auth.user.name,
      `Status changed to: ${updated.status}`
    );

    return NextResponse.json(
      { success: true, message: "Enquiry status updated.", enquiry: updated },
      { status: 200 }
    );
  } catch (err: unknown) {
    console.error("[ADMIN ENQUIRY UPDATE ERROR]:", err);
    return NextResponse.json({ error: "Failed to update enquiry." }, { status: 500 });
  }
}
