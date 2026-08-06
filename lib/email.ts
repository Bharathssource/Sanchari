import { prisma } from "@/lib/prisma";

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
  templateName?: string;
}

export async function sendEmail(options: EmailOptions): Promise<{ success: boolean; id?: string }> {
  try {
    const resendApiKey = process.env.RESEND_API_KEY;

    if (resendApiKey) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "SANCHARI <expeditions@sanchari.in>",
          to: options.to,
          subject: options.subject,
          html: options.html,
        }),
      });

      if (response.ok) {
        const data = await response.json();

        // Log to database
        try {
          await prisma.emailLog.create({
            data: {
              recipientEmail: options.to,
              subject: options.subject,
              templateName: options.templateName || "generic",
              status: "SENT",
            },
          });
        } catch {
          // Ignored
        }

        return { success: true, id: data.id };
      }
    }

    // Mock Email Fallback (Development & Free Stack)
    console.log(`[EMAIL LOGGED] To: ${options.to} | Subject: ${options.subject}`);

    try {
      await prisma.emailLog.create({
        data: {
          recipientEmail: options.to,
          subject: options.subject,
          templateName: options.templateName || "generic",
          status: "SIMULATED",
        },
      });
    } catch {
      // Ignored
    }

    return { success: true, id: `sim-${Date.now()}` };
  } catch (err: unknown) {
    console.error("Email dispatch failed:", err);
    return { success: false };
  }
}

export async function sendBookingConfirmationEmail(
  to: string,
  userName: string,
  bookingCode: string,
  tripTitle: string,
  travelDate: string,
  totalAmount: number
) {
  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #F6F5F0; padding: 30px; color: #0F3D2E;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; padding: 30px; border: 1px solid #D4AF37;">
        <h1 style="color: #0F3D2E; font-size: 24px; margin-bottom: 10px;">Expedition Confirmed! 🎒</h1>
        <p>Dear ${userName},</p>
        <p>Your booking for <strong>${tripTitle}</strong> has been successfully confirmed!</p>
        
        <div style="background-color: #0F3D2E; color: #ffffff; padding: 20px; border-radius: 12px; margin: 20px 0;">
          <p style="margin: 5px 0; color: #D4AF37; font-weight: bold;">Booking Reference: ${bookingCode}</p>
          <p style="margin: 5px 0;">Travel Date: ${travelDate}</p>
          <p style="margin: 5px 0;">Total Amount Paid: ₹${totalAmount.toLocaleString()}</p>
        </div>

        <p>Our certified trek leader will reach out to you 24 hours prior to departure with final boarding details.</p>
        
        <p style="margin-top: 30px; font-size: 12px; color: #777;">
          Warm regards,<br />
          <strong>Team Sanchari</strong><br />
          Count Memories, Not Years.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to,
    subject: `Booking Confirmed: ${tripTitle} (${bookingCode})`,
    html,
    templateName: "booking_confirmation",
  });
}
