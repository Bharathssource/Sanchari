import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const { code, amount } = await request.json();

    if (!code) {
      return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
    }

    const uppercaseCode = code.toUpperCase().trim();

    // Check database coupon table first
    try {
      const coupon = await prisma.coupon.findUnique({
        where: { code: uppercaseCode },
      });

      if (coupon && coupon.validUntil > new Date() && coupon.usedCount < coupon.maxUses) {
        const discount = Math.round(((amount || 0) * coupon.discountPercent) / 100);

        return NextResponse.json({
          valid: true,
          code: coupon.code,
          discountType: "PERCENTAGE",
          discountValue: coupon.discountPercent,
          calculatedDiscount: discount,
          message: `Coupon '${coupon.code}' applied successfully!`,
        });
      }
    } catch {
      // Fallback
    }

    // Default fallback coupons
    if (uppercaseCode === "SANCHARI10") {
      const discount = Math.round((amount || 0) * 0.1);
      return NextResponse.json({
        valid: true,
        code: "SANCHARI10",
        discountType: "PERCENTAGE",
        discountValue: 10,
        calculatedDiscount: discount,
        message: "Coupon 'SANCHARI10' applied! 10% discount subtracted.",
      });
    }

    if (uppercaseCode === "WELCOME500") {
      const discount = Math.min(500, amount || 500);
      return NextResponse.json({
        valid: true,
        code: "WELCOME500",
        discountType: "FIXED",
        discountValue: 500,
        calculatedDiscount: discount,
        message: "Flat ₹500 discount coupon applied!",
      });
    }

    return NextResponse.json(
      {
        valid: false,
        error: "Invalid or expired coupon code.",
      },
      { status: 400 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal Server Error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
