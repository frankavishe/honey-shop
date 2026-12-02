import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { Card, StatusBadge, td, th } from "@/components/admin/parts";
import { OrderStatusActions } from "@/components/admin/OrderStatusActions";

type P = { params: Promise<{ locale: string; id: string }> };

export default async function AdminOrderDetail({ params }: P) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, `/admin/orders/${id}`);
  const order = await db.order.findUnique({
    where: { id },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } }, user: { select: { email: true } } },
  });
  if (!order) notFound();
  const t = await getTranslations("admin");
  const tStatus = await getTranslations("orderStatus");
  const dateFmt = new Intl.DateTimeFormat(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const money = (n: number) => formatTZS(n, locale);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/orders" className="text-sm font-semibold text-amber hover:underline">‹ {t("orders.back")}</Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl">{order.number}</h1>
          <StatusBadge status={order.status} label={tStatus(order.status)} />
        </div>
        <p className="mt-1 text-sm text-bark">
          {t("orders.placed")}: {dateFmt.format(order.createdAt)}
          {order.paidAt && <> · {t("orders.paidAt")}: {dateFmt.format(order.paidAt)}</>}
          {order.shippedAt && <> · {t("orders.shippedAt")}: {dateFmt.format(order.shippedAt)}</>}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <Card title={t("orders.items")} className="!px-0 [&>h2]:px-5">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className={`${th} pl-5`}>{t("orders.items")}</th>
                    <th className={`${th} text-right`}>{t("orders.unitPrice")}</th>
                    <th className={`${th} text-right`}>{t("orders.quantity")}</th>
                    <th className={`${th} pr-5 text-right`}>{t("orders.total")}</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((i) => (
                    <tr key={i.id} className="border-b border-line/60">
                      <td className={`${td} pl-5`}>{i.productName} <span className="text-bark">· {i.variantLabel}</span></td>
                      <td className={`${td} text-right tabular-nums`}>{money(i.unitPriceTzs)}</td>
                      <td className={`${td} text-right tabular-nums`}>{i.quantity}</td>
                      <td className={`${td} pr-5 text-right tabular-nums`}>{money(i.unitPriceTzs * i.quantity)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="tabular-nums">
                  <tr><td colSpan={3} className={`${td} text-right`}>{t("orders.subtotal")}</td><td className={`${td} pr-5 text-right`}>{money(order.subtotalTzs)}</td></tr>
                  <tr><td colSpan={3} className={`${td} text-right`}>{t("orders.shipping")}</td><td className={`${td} pr-5 text-right`}>{money(order.shippingTzs)}</td></tr>
                  <tr className="font-semibold"><td colSpan={3} className={`${td} text-right`}>{t("orders.total")}</td><td className={`${td} pr-5 text-right`}>{money(order.totalTzs)}</td></tr>
                </tfoot>
              </table>
            </div>
          </Card>

          <Card title={t("orders.payments")}>
            {order.payments.length === 0 ? (
              <p className="text-bark">{t("orders.noPayments")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className={th}>{t("common.date")}</th>
                      <th className={th}>{t("orders.provider")}</th>
                      <th className={th}>{t("orders.reference")}</th>
                      <th className={th}>{t("orders.paymentStatus")}</th>
                      <th className={`${th} text-right`}>{t("orders.total")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order.payments.map((p) => (
                      <tr key={p.id} className="border-b border-line/60 last:border-0">
                        <td className={`${td} whitespace-nowrap`}>{dateFmt.format(p.createdAt)}</td>
                        <td className={td}>{p.provider}<span className="block text-xs text-bark">{p.msisdn}</span></td>
                        <td className={`${td} font-mono text-xs`}>
                          {p.externalId}
                          {p.transactionId && <span className="block text-bark">{p.transactionId}</span>}
                        </td>
                        <td className={td}>
                          <span className={p.status === "SUCCESS" ? "font-semibold text-leaf" : p.status === "FAILED" ? "text-red-700" : "text-bark"}>
                            {t(`paymentStatus.${p.status}`)}
                          </span>
                          {p.message && <span className="block text-xs text-bark">{p.message}</span>}
                        </td>
                        <td className={`${td} text-right tabular-nums`}>{money(p.amountTzs)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title={t("orders.changeStatus")}>
            <OrderStatusActions orderId={order.id} status={order.status} />
          </Card>
          <Card title={t("orders.contact")}>
            <p className="font-semibold">{order.fullName}</p>
            <p><a href={`mailto:${order.email}`} className="text-amber hover:underline">{order.email}</a></p>
            <p><a href={`tel:+${order.phone}`} className="text-amber hover:underline">+{order.phone}</a></p>
          </Card>
          <Card title={t("orders.delivery")}>
            <address className="not-italic">
              {order.street}<br />{order.district}<br />{order.region}
            </address>
          </Card>
          {order.notes && (
            <Card title={t("orders.notes")}>
              <p className="whitespace-pre-line">{order.notes}</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
