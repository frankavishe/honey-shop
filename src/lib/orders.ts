import "server-only";
import { Prisma } from "@prisma/client";
import { db } from "./db";
import { generateOrderNumber, priceCart } from "./pricing";
import type { CheckoutData } from "./validators";
import { azamPay, isAzamPayMock, AzamPayError } from "./azampay";
import { callbackReference, decideCallback, type CallbackPayload } from "./payments";
import { sendEmail } from "./email";
import { adminNewOrderEmail, orderConfirmationEmail, orderShippedEmail } from "@/emails/templates";
import { site } from "./site";

export type CreateOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; error: "unavailable" | "outOfStock" | "paymentFailed" | "unknown"; detail?: string };

async function loadPricingInputs(variantIds: string[]) {
  const [variants, zones] = await Promise.all([
    db.productVariant.findMany({ where: { id: { in: variantIds } }, include: { product: true } }),
    db.shippingZone.findMany(),
  ]);
  return {
    variants: variants.map((v) => ({
      id: v.id,
      label: v.label,
      priceTzs: v.priceTzs,
      stock: v.stock,
      productName: v.product.nameEn,
      productActive: v.product.isActive,
    })),
    zones,
  };
}

/** Server-authoritative order creation followed by an AzamPay USSD push. */
export async function createOrderAndRequestPayment(
  data: CheckoutData,
  userId: string | null,
): Promise<CreateOrderResult> {
  const { variants, zones } = await loadPricingInputs(data.items.map((i) => i.variantId));
  const priced = priceCart(data.items, variants, zones, data.region);
  if (!priced.ok) return { ok: false, error: priced.error, detail: priced.variantId };

  let order;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      order = await db.order.create({
        data: {
          number: generateOrderNumber(),
          userId,
          email: data.email,
          phone: data.phone,
          fullName: data.fullName,
          region: data.region,
          district: data.district,
          street: data.street,
          notes: data.notes || null,
          locale: data.locale,
          subtotalTzs: priced.subtotalTzs,
          shippingTzs: priced.shippingTzs,
          totalTzs: priced.totalTzs,
          items: {
            create: priced.lines.map((l) => ({
              variantId: l.variantId,
              productName: l.productName,
              variantLabel: l.variantLabel,
              unitPriceTzs: l.unitPriceTzs,
              quantity: l.quantity,
            })),
          },
        },
      });
      break;
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") continue; // number collision
      throw e;
    }
  }
  if (!order) return { ok: false, error: "unknown" };

  const pay = await requestPayment(order.id, data.payPhone, data.provider);
  if (!pay.ok) return { ok: false, error: "paymentFailed", detail: order.id };
  return { ok: true, orderId: order.id };
}

/** Starts (or retries) a mobile-money payment for a pending order. */
export async function requestPayment(orderId: string, msisdn: string, provider: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { _count: { select: { payments: true } } } });
  if (!order || order.status !== "PENDING") return { ok: false as const, error: "notPending" };
  // limit USSD pushes per order to prevent abuse of the public retry action
  if (order._count.payments >= 6) return { ok: false as const, error: "tooManyAttempts" };

  const externalId = `${order.number}-${order._count.payments + 1}`;
  const payment = await db.payment.create({
    data: { orderId, externalId, provider, msisdn, amountTzs: order.totalTzs },
  });

  if (isAzamPayMock()) {
    console.info(`[azampay:mock] USSD push for ${externalId}. Simulate with: npm run simulate:payment -- ${externalId} success`);
    return { ok: true as const, externalId };
  }

  try {
    const res = await azamPay().mnoCheckout({
      accountNumber: msisdn,
      amount: order.totalTzs,
      externalId,
      provider,
    });
    await db.payment.update({
      where: { id: payment.id },
      data: { transactionId: res.transactionId, message: res.message },
    });
    return { ok: true as const, externalId };
  } catch (e) {
    const message = e instanceof AzamPayError ? e.message : "AzamPay request error";
    console.error("[azampay]", e);
    await db.payment.update({ where: { id: payment.id }, data: { status: "FAILED", message } });
    return { ok: false as const, error: "providerError" };
  }
}

export type CallbackResult = { status: 200 | 400 | 404; body: Record<string, unknown> };

/** Applies a verified AzamPay callback. Idempotent via status-guarded updates in one transaction. */
export async function applyPaymentCallback(payload: CallbackPayload): Promise<CallbackResult> {
  const ref = callbackReference(payload);
  if (!ref) return { status: 400, body: { error: "missing reference" } };

  const payment = await db.payment.findUnique({ where: { externalId: ref } });
  if (!payment) return { status: 404, body: { error: "unknown reference" } };

  const decision = decideCallback(payment, payload);
  if (decision.action === "ignore") return { status: 200, body: { ok: true, ignored: true } };
  if (decision.action === "reject") {
    console.warn(`[azampay] amount mismatch for ${ref}`, payload);
    return { status: 400, body: { error: "amount mismatch" } };
  }

  const raw = payload as unknown as Prisma.InputJsonValue;

  if (decision.action === "markFailed") {
    await db.payment.updateMany({
      where: { id: payment.id, status: "INITIATED" },
      data: { status: "FAILED", raw, message: payload.message ?? null, transactionId: payload.reference ?? payment.transactionId },
    });
    return { status: 200, body: { ok: true } };
  }

  const becamePaid = await db.$transaction(async (tx) => {
    const claimed = await tx.payment.updateMany({
      where: { id: payment.id, status: "INITIATED" },
      data: { status: "SUCCESS", raw, message: payload.message ?? null, transactionId: payload.reference ?? payment.transactionId },
    });
    if (claimed.count === 0) return false;
    const order = await tx.order.updateMany({
      where: { id: payment.orderId, status: "PENDING" },
      data: { status: "PAID", paidAt: new Date() },
    });
    if (order.count === 0) return false; // e.g. paid twice via two attempts; payment recorded, no double stock change
    const items = await tx.orderItem.findMany({ where: { orderId: payment.orderId } });
    for (const item of items) {
      if (!item.variantId) continue;
      await tx.productVariant.update({
        where: { id: item.variantId },
        data: { stock: { decrement: item.quantity } },
      });
    }
    // never negative; oversell is visible to admin as 0 stock
    await tx.productVariant.updateMany({ where: { stock: { lt: 0 } }, data: { stock: 0 } });
    return true;
  });

  if (becamePaid) await sendPaidEmails(payment.orderId);
  return { status: 200, body: { ok: true } };
}

async function sendPaidEmails(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  const confirm = orderConfirmationEmail(order, `${site.url}/${order.locale}/checkout/status/${order.id}`);
  await sendEmail(order.email, confirm.subject, confirm.html, { idempotencyKey: `order-confirmation/${order.id}` });
  const adminTo = process.env.ADMIN_NOTIFY_EMAIL;
  if (adminTo) {
    const admin = adminNewOrderEmail(order, `${site.url}/en/admin/orders/${order.id}`);
    await sendEmail(adminTo, admin.subject, admin.html, { idempotencyKey: `admin-new-order/${order.id}` });
  }
}

export async function sendShippedEmail(orderId: string) {
  const order = await db.order.findUnique({ where: { id: orderId }, include: { items: true } });
  if (!order) return;
  const mail = orderShippedEmail(order, `${site.url}/${order.locale}/account`);
  await sendEmail(order.email, mail.subject, mail.html, { idempotencyKey: `order-shipped/${order.id}` });
}

