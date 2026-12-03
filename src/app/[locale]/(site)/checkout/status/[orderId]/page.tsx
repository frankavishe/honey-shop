import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { formatTZS } from "@/lib/money";
import { PaymentStatus } from "@/components/shop/PaymentStatus";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; orderId: string }>;
}): Promise<Metadata> {
  const { locale, orderId } = await params;
  const order = await db.order.findUnique({ where: { id: orderId }, select: { number: true } });
  const t = await getTranslations({ locale, namespace: "status" });
  return { ...(order && { title: t("title", { number: order.number }) }), robots: { index: false } };
}

export default async function StatusPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; orderId: string }>;
  searchParams: Promise<{ failed?: string }>;
}) {
  const { locale, orderId } = await params;
  const { failed } = await searchParams;
  setRequestLocale(locale);
  const order = await db.order.findUnique({
    where: { id: orderId },
    include: { items: true, payments: { orderBy: { createdAt: "desc" }, take: 1 } },
  });
  if (!order) notFound();
  const t = await getTranslations("checkout");
  const ts = await getTranslations("status");
  const lastPayment = order.payments[0];
  const maskedPhone = lastPayment ? `${lastPayment.msisdn.slice(0, 6)}•••${lastPayment.msisdn.slice(-3)}` : "";

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <p className="text-sm font-semibold text-bark">{ts("title", { number: order.number })}</p>
      <PaymentStatus
        orderId={order.id}
        initialStatus={order.status}
        initialPayment={failed ? "FAILED" : (lastPayment?.status ?? null)}
        phone={maskedPhone}
        amount={formatTZS(order.totalTzs, locale)}
        email={order.email}
        provider={lastPayment?.provider ?? "Mpesa"}
      />
      <section className="mt-10 rounded-3xl bg-comb p-6">
        <h2 className="font-display text-xl">{t("summary")}</h2>
        <ul className="mt-3 space-y-1 text-sm">
          {order.items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3">
              <span>{i.productName} ({i.variantLabel}) × {i.quantity}</span>
              <span>{formatTZS(i.unitPriceTzs * i.quantity, locale)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
          <div className="flex justify-between"><dt>{t("deliveryFee")}</dt><dd>{formatTZS(order.shippingTzs, locale)}</dd></div>
          <div className="flex justify-between font-bold"><dt>{t("total")}</dt><dd>{formatTZS(order.totalTzs, locale)}</dd></div>
        </dl>
      </section>
    </div>
  );
}
