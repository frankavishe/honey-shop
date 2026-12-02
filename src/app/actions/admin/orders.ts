"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { canTransition, ORDER_STATUSES, type OrderStatusValue } from "@/lib/order-status";
import { sendShippedEmail } from "@/lib/orders";
import type { AdminFormState } from "./shared";

export async function updateOrderStatus(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const to = String(formData.get("status") ?? "") as OrderStatusValue;
  if (!id || !ORDER_STATUSES.includes(to)) return { ok: false, error: "invalid" };

  const order = await db.order.findUnique({ where: { id }, select: { status: true } });
  if (!order || !canTransition(order.status, to)) return { ok: false, error: "invalidTransition" };

  // status guard: a concurrent change (e.g. a payment callback) makes this a no-op
  const now = new Date();
  const res = await db.order.updateMany({
    where: { id, status: order.status },
    data: { status: to, ...(to === "SHIPPED" ? { shippedAt: now } : {}) },
  });
  if (res.count === 0) return { ok: false, error: "invalidTransition" };

  if (to === "SHIPPED") await sendShippedEmail(id);
  revalidatePath("/[locale]/admin", "layout");
  return { ok: true };
}
