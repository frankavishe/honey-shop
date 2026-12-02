/** Pure decision logic for AzamPay callbacks (constitution principle IV). */

import { z } from "zod";

export const callbackSchema = z
  .object({
    msisdn: z.string().optional(),
    amount: z.union([z.string(), z.number()]),
    message: z.string().optional().nullable(),
    utilityref: z.string().optional().nullable(),
    externalreference: z.string().optional().nullable(),
    operator: z.string().optional().nullable(),
    reference: z.string().optional().nullable(),
    transactionstatus: z.string(),
  })
  .loose();

export type CallbackPayload = z.infer<typeof callbackSchema>;

export type StoredPayment = { status: "INITIATED" | "SUCCESS" | "FAILED"; amountTzs: number };

export type CallbackDecision =
  | { action: "ignore"; reason: "alreadyFinal" }
  | { action: "reject"; reason: "amountMismatch" }
  | { action: "markSuccess" }
  | { action: "markFailed" };

export function callbackReference(p: CallbackPayload): string | null {
  return p.utilityref || p.externalreference || null;
}

export function decideCallback(payment: StoredPayment, p: CallbackPayload): CallbackDecision {
  if (payment.status !== "INITIATED") return { action: "ignore", reason: "alreadyFinal" };
  const success = p.transactionstatus.toLowerCase() === "success";
  if (!success) return { action: "markFailed" };
  const amount = Math.round(Number(p.amount));
  if (!Number.isFinite(amount) || amount !== payment.amountTzs) {
    return { action: "reject", reason: "amountMismatch" };
  }
  return { action: "markSuccess" };
}
