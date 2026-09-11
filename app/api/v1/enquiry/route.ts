import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawName = body.name || body.userName;
    const rawEmail = body.email || body.userEmail;
    const rawPhone = body.phone || body.userPhone;
    const tripId = body.tripId;
    const tripTitle = body.tripTitle;
    const travelDate = body.travelDate || body.preferredWeekend;
    const preferredWeekend = body.preferredWeekend || body.travelDate;
    const notes = body.notes || body.message;
    const travelers = parseInt(body.travelers || body.travelCount, 10) || 1;

    // 1. Validation: Name
    if (!rawName || typeof rawName !== "string" || rawName.trim().length < 2) {
      return NextResponse.json(
        { success: false, error: "Full Name is required and must be at least 2 characters." },
        { status: 400 }
      );
    }
    const cleanName = rawName.trim();

    // 2. Validation: Email
    if (!rawEmail || typeof rawEmail !== "string" || !EMAIL_REGEX.test(rawEmail.trim())) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required." },
        { status: 400 }
      );
    }
    const cleanEmail = rawEmail.trim().toLowerCase();

    // 3. Validation: Phone
    const digitsOnly = String(rawPhone || "").replace(/\D/g, "");
    if (!rawPhone || digitsOnly.length < 10) {
      return NextResponse.json(
        { success: false, error: "A valid phone number with at least 10 digits is required." },
        { status: 400 }
      );
    }
    const cleanPhone = String(rawPhone).trim();

    // 4. Resolve Trip foreign key safely
    let matchedTripId: string | null = null;
    let matchedTripTitle: string | null = tripTitle ? String(tripTitle).trim() : null;

    if (tripId && typeof tripId === "string" && tripId.trim()) {
      const trimmedId = tripId.trim();
      try {
        let matchedTrip = null;
        if (UUID_REGEX.test(trimmedId)) {
          matchedTrip = await prisma.trip.findUnique({
            where: { id: trimmedId },
            select: { id: true, title: true },
          });
        } else {
          matchedTrip = await prisma.trip.findUnique({
            where: { slug: trimmedId },
            select: { id: true, title: true },
          });
        }

        if (matchedTrip) {
          matchedTripId = matchedTrip.id;
          matchedTripTitle = matchedTrip.title;
        }
      } catch (err) {
        console.warn("Could not resolve tripId for enquiry:", err);
      }
    }

    // 5. Persist enquiry into Database (Enquiry model)
    const enquiry = await prisma.enquiry.create({
      data: {
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        travelDate: travelDate ? String(travelDate).trim() : null,
        travelers: travelers > 0 ? travelers : 1,
        preferredWeekend: preferredWeekend ? String(preferredWeekend).trim() : null,
        notes: notes ? String(notes).trim() : null,
        tripId: matchedTripId,
        tripTitle: matchedTripTitle,
        status: "NEW",
      },
    });

    return NextResponse.json({
      success: true,
      message: "Enquiry registered and saved successfully",
      enquiryId: enquiry.id,
      data: {
        id: enquiry.id,
        tripTitle: matchedTripTitle,
        name: enquiry.name,
        createdAt: enquiry.createdAt,
      },
    });
  } catch (error) {
    console.error("Enquiry API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to process enquiry" },
      { status: 500 }
    );
  }
}
