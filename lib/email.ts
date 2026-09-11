import { prisma } from "@/lib/prisma";
import { siteConfig } from "@/data/site-config";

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
          from: siteConfig.contact.email.from,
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

/**
 * Sends a server-side notification email to the SANCHARI administrator
 * whenever a new traveler creates an account.
 * NEVER transmits or logs passwords or client tokens.
 */
export async function sendAdminSignupNotificationEmail(
  userName: string,
  userEmail: string,
  phone?: string,
  registrationDate?: Date
) {
  const adminEmail = "sancharitrips2.0@gmail.com";
  const dateFormatted = (registrationDate || new Date()).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "full",
    timeStyle: "medium",
  });

  const html = `
    <div style="font-family: Arial, sans-serif; background-color: #F6F5F0; padding: 30px; color: #0F3D2E;">
      <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 20px; padding: 32px; border: 1px solid #D4AF37; box-shadow: 0 4px 20px rgba(0,0,0,0.05);">
        <div style="border-bottom: 2px solid #D4AF37; padding-bottom: 16px; margin-bottom: 20px;">
          <h1 style="color: #0F3D2E; font-size: 22px; margin: 0; font-weight: 800; letter-spacing: -0.5px;">
            SANCHARI Admin Alert
          </h1>
          <p style="color: #D4AF37; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; margin: 4px 0 0 0;">
            New User Registration
          </p>
        </div>

        <p style="font-size: 14px; line-height: 1.6; color: #333; margin-bottom: 20px;">
          A new traveler has just registered an account on the <strong>SANCHARI</strong> platform.
        </p>
        
        <div style="background-color: #0F3D2E; color: #ffffff; padding: 22px; border-radius: 14px; margin: 20px 0;">
          <table style="width: 100%; border-collapse: collapse; font-size: 13px; color: #ffffff;">
            <tr>
              <td style="padding: 6px 0; color: #D4AF37; font-weight: bold; width: 140px;">Full Name:</td>
              <td style="padding: 6px 0; font-weight: 600;">${userName}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #D4AF37; font-weight: bold;">Email Address:</td>
              <td style="padding: 6px 0; font-weight: 600;">${userEmail}</td>
            </tr>
            ${phone ? `
            <tr>
              <td style="padding: 6px 0; color: #D4AF37; font-weight: bold;">Phone Number:</td>
              <td style="padding: 6px 0; font-weight: 600;">${phone}</td>
            </tr>
            ` : ""}
            <tr>
              <td style="padding: 6px 0; color: #D4AF37; font-weight: bold;">Registration Time:</td>
              <td style="padding: 6px 0;">${dateFormatted} (IST)</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #D4AF37; font-weight: bold;">Platform:</td>
              <td style="padding: 6px 0;">SANCHARI Web Experience</td>
            </tr>
          </table>
        </div>

        <p style="font-size: 12px; color: #666; line-height: 1.5; margin-top: 24px;">
          <strong>Security Note:</strong> User passwords and confidential credentials are encrypted and never transmitted via notifications.
        </p>

        <p style="margin-top: 28px; font-size: 11px; color: #999; border-top: 1px solid #eee; padding-top: 16px;">
          Automated notification dispatched to <strong>${adminEmail}</strong>.<br />
          &copy; ${new Date().getFullYear()} SANCHARI Expeditions. All rights reserved.
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: adminEmail,
    subject: `New User Registration Alert: ${userName} (${userEmail})`,
    html,
    text: `New User Registration Alert\n\nFull Name: ${userName}\nEmail: ${userEmail}\nPhone: ${phone || "Not provided"}\nRegistration Time: ${dateFormatted} (IST)`,
    templateName: "admin_new_user_registration",
  });
}

