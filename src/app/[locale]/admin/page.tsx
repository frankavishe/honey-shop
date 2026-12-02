import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { ORDER_STATUSES } from "@/lib/order-status";
import { Card, PageTitle, StatusBadge, td, th } from "@/components/admin/parts";

const LOW_STOCK = 5;
const DAY = 24 * 60 * 60 * 1000;

export default async function AdminDashboard({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale);
  const t = await getTranslations("admin");
  const tStatus = await getTranslations("orderStatus");

  const now = new Date();
  // "today" in East Africa Time (UTC+3, no DST), regardless of the server's timezone
  const EAT = 3 * 60 * 60 * 1000;
  const startOfToday = new Date(Math.floor((now.getTime() + EAT) / DAY) * DAY - EAT);
  const paidStatuses = { notIn: ["PENDING", "CANCELLED"] as ("PENDING" | "CANCELLED")[] };
  const revenueSince = (since: Date) =>
    db.order.aggregate({ _sum: { totalTzs: true }, where: { status: paidStatuses, paidAt: { gte: since } } });

  const [today, week, month, byStatus, recent, lowStock, enquiries] = await Promise.all([
    revenueSince(startOfToday),
    revenueSince(new Date(now.getTime() - 7 * DAY)),
    revenueSince(new Date(now.getTime() - 30 * DAY)),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 8 }),
    db.productVariant.findMany({
      where: { stock: { lte: LOW_STOCK }, product: { isActive: true } },
      include: { product: { select: { id: true, nameEn: true, nameSw: true } } },
      orderBy: { stock: "asc" },
      take: 10,
    }),
    db.enquiry.findMany({ where: { handled: false }, orderBy: { createdAt: "desc" }, take: 5 }),
  ]);
  const counts = Object.fromEntries(byStatus.map((s) => [s.status, s._count._all]));
  const dateFmt = new Intl.DateTimeFormat(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" });

  const stats = [
    { label: t("dashboard.revenueToday"), value: today._sum.totalTzs ?? 0 },
    { label: t("dashboard.revenue7"), value: week._sum.totalTzs ?? 0 },
    { label: t("dashboard.revenue30"), value: month._sum.totalTzs ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <PageTitle>{t("dashboard.title")}</PageTitle>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <p className="text-sm font-medium text-bark">{s.label}</p>
            <p className="mt-1 font-display text-3xl tabular-nums">{formatTZS(s.value, locale)}</p>
          </Card>
        ))}
      </div>

      <Card title={t("dashboard.ordersByStatus")}>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {ORDER_STATUSES.map((s) => (
            <li key={s}>
              <Link href={`/admin/orders?status=${s}`} className="block rounded-xl border border-line p-3 hover:border-propolis">
                <span className="block text-2xl font-semibold tabular-nums">{counts[s] ?? 0}</span>
                <span className="text-sm text-bark">{tStatus(s)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card title={t("dashboard.recentOrders")}>
          {recent.length === 0 ? (
            <p className="text-bark">{t("common.empty")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line">
                    <th className={th}>{t("orders.number")}</th>
                    <th className={th}>{t("orders.customer")}</th>
                    <th className={th}>{t("orders.status")}</th>
                    <th className={`${th} text-right`}>{t("orders.total")}</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((o) => (
                    <tr key={o.id} className="border-b border-line/60 last:border-0">
                      <td className={td}>
                        <Link href={`/admin/orders/${o.id}`} className="font-semibold text-amber hover:underline">{o.number}</Link>
                        <span className="block text-xs text-bark">{dateFmt.format(o.createdAt)}</span>
                      </td>
                      <td className={td}>{o.fullName}</td>
                      <td className={td}><StatusBadge status={o.status} label={tStatus(o.status)} /></td>
                      <td className={`${td} text-right tabular-nums`}>{formatTZS(o.totalTzs, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Link href="/admin/orders" className="mt-3 inline-block text-sm font-semibold text-amber hover:underline">
            {t("dashboard.viewAll")} ›
          </Link>
        </Card>

        <div className="space-y-6">
          <Card title={t("dashboard.lowStock")}>
            {lowStock.length === 0 ? (
              <p className="text-bark">{t("dashboard.noLowStock")}</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {lowStock.map((v) => (
                  <li key={v.id} className="flex justify-between gap-2">
                    <Link href={`/admin/products/${v.product.id}`} className="hover:underline">
                      {locale === "sw" && v.product.nameSw ? v.product.nameSw : v.product.nameEn} · {v.label}
                    </Link>
                    <span className={`font-semibold tabular-nums ${v.stock === 0 ? "text-red-700" : "text-amber"}`}>{v.stock}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title={t("dashboard.openEnquiries")}>
            {enquiries.length === 0 ? (
              <p className="text-bark">{t("common.empty")}</p>
            ) : (
              <ul className="space-y-3 text-sm">
                {enquiries.map((e) => (
                  <li key={e.id}>
                    <span className="font-semibold">{e.name}</span>{" "}
                    <span className="text-bark">· {t(`enquiries.${e.type}`)}</span>
                    <p className="line-clamp-2 text-bark">{e.message}</p>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/admin/enquiries" className="mt-3 inline-block text-sm font-semibold text-amber hover:underline">
              {t("dashboard.viewAll")} ›
            </Link>
          </Card>
        </div>
      </div>
    </div>
  );
}
