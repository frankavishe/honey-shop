import "server-only";
import { Resend } from "resend";
import { sendWithRetry } from "./email-retry";
import { isUndeliverableTestAddress } from "./email-domains";

const apiKey = process.env.RESEND_API_KEY;
const resend = apiKey ? new Resend(apiKey) : null;

export type SendEmailOptions = {
  /** `<event>/<entity-id>`, e.g. `order-confirmation/<orderId>`. Resend dedupes for 24h. */
  idempotencyKey?: string;
};

export async function sendEmail(to: string, subject: string, html: string, opts: SendEmailOptions = {}): Promise<void> {
  if (!resend || isUndeliverableTestAddress(to)) {
    console.info(`[email:dev] to=${to} subject="${subject}"`);
    return;
  }
  // Email must never break checkout or the payment callback: sendWithRetry never throws.
  const error = await sendWithRetry(() =>
    resend.emails.send(
      {
        from: process.env.EMAIL_FROM || "Asali Honey <onboarding@resend.dev>",
        to,
        subject,
        html,
      },
      opts.idempotencyKey ? { idempotencyKey: opts.idempotencyKey } : undefined,
    ),
  );
  if (error) console.error("[email] send failed", { subject, idempotencyKey: opts.idempotencyKey, error });
}
