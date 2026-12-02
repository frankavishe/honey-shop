import "server-only";
import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!resend) {
    console.info(`[email:dev] to=${to} subject="${subject}"`);
    return;
  }
  try {
    const { error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? "Asali Honey <onboarding@resend.dev>",
      to,
      subject,
      html,
    });
    if (error) console.error("[email] send failed", error);
  } catch (err) {
    // Email must never break checkout or the payment callback.
    console.error("[email] send threw", err);
  }
}
