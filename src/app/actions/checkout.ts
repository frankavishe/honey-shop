"use server";

import { z } from "zod";
import { checkoutSchema, type CheckoutInput } from "@/lib/validators";
import { createOrderAndRequestPayment, requestPayment } from "@/lib/orders";
import { normalizeTzPhone } from "@/lib/phone";
import { MNO_PROVIDERS } from "@/lib/site";
import { getUser } from "@/lib/guards";
import { db } from "@/lib/db";

export type PlaceOrderState =
  | { ok: true; orderId: string }
  | { ok: false; error: string; fields?: Record<string, string>; orderId?: string };

// region arrives as a plain string from the form; the schema validates it.
export type PlaceOrderInput = Omit<CheckoutInput, "region"> & { region: string };

export async function placeOrder(input: PlaceOrderInput): Promise<PlaceOrderState> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fields[key] ??= issue.message === "invalidPhone" ? "invalidPhone" : "invalid";
    }
    return { ok: false, error: "invalid", fields };
  }
  const user = await getUser();
  const data = parsed.data;
  const result = await createOrderAndRequestPayment(data, user?.id ?? null);

  if (user?.id) {
    // remember delivery details for next time
    await db.$transaction([
      db.address.deleteMany({ where: { userId: user.id } }),
      db.address.create({
        data: { userId: user.id, fullName: data.fullName, phone: data.phone, region: data.region, district: data.district, street: data.street },
      }),
    ]).catch((e) => console.error("[checkout] save address", e));
  }

  if (result.ok) return { ok: true, orderId: result.orderId };
  return { ok: false, error: result.error, orderId: result.error === "paymentFailed" ? result.detail : undefined };
}

const retrySchema = z.object({
  orderId: z.string().min(1),
  provider: z.enum(MNO_PROVIDERS.map((p) => p.id) as [string, ...string[]]),
  phone: z.string(),
});

export async function retryPayment(input: z.input<typeof retrySchema>) {
  const parsed = retrySchema.safeParse(input);
  const msisdn = parsed.success ? normalizeTzPhone(parsed.data.phone) : null;
  if (!parsed.success || !msisdn) return { ok: false as const, error: "invalidPhone" };
  const res = await requestPayment(parsed.data.orderId, msisdn, parsed.data.provider);
  return res.ok ? { ok: true as const } : { ok: false as const, error: "paymentFailed" };
}
