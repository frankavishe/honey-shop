import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { ORDER_STATUSES, type OrderStatusValue } from "@/lib/order-status";
import { Card, PageTitle, StatusBadge, td, th } from "@/components/admin/parts";

const PAGE_SIZE = 25;

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ status?: string; page?: string; q?: string }> };

export default async function AdminOrders({ params, searchParams }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/orders");
  const sp = await searchParams;
  const t = await getTranslations("admin");
  const tStatus = await getTranslations("orderStatus");

  const status = ORDER_STATUSES.includes(sp.status as OrderStatusValue) ? (sp.status as OrderStatusValue) : undefined;
  const q = sp.q?.trim().slice(0, 100) || undefined;
  const page = Math.max(1, Number.parseInt(sp.page ?? "1", 10) || 1);
  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { number: { contains: q, mode: "insensitive" as const } },
            { email: { contains: q, mode: "insensitive" as const } },
            { fullName: { contains: q, mode: "insensitive" as const } },
            { phone: { contains: q } },
          ],
        }
      : {}),
  };
  const [orders, total] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { items: { select: { quantity: true } } },
    }),
    db.order.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const dateFmt = new Intl.DateTimeFormat(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const href = (over: Record<string, string | number | undefined>) => {
    const qs = new URLSearchParams();
    const merged = { status, q, page, ...over };
    for (const [k, v] of Object.entries(merged)) if (v !== undefined && v !== "" && !(k === "page" && v === 1)) qs.set(k, String(v));
    const s = qs.toString();
    return `/admin/orders${s ? `?${s}` : ""}`;
  };

  return (
    <div>
      <PageTitle>{t("orders.title")}</PageTitle>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {[undefined, ...ORDER_STATUSES].map((s) => (
          <Link
            key={s ?? "all"}
            href={href({ status: s, page: 1 })}
            className={`rounded-full border px-3 py-1 text-sm font-medium ${
              s === status ? "border-propolis bg-propolis text-honey" : "border-line hover:border-propolis"
            }`}
          >
            {s ? tStatus(s) : t("common.all")}
          </Link>
        ))}
        <form className="ml-auto flex gap-2" action="">
          {status && <input type="hidden" name="status" value={status} />}
          <input name="q" defaultValue={q} placeholder="ASL-…, email, phone" aria-label="Search orders" className="field !py-1.5 text-sm" />
        </form>
      </div>

      <Card className="!p-0">
        {orders.length === 0 ? (
          <p className="p-5 text-bark">{t("common.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className={th}>{t("orders.number")}</th>
                  <th className={th}>{t("orders.placed")}</th>
                  <th className={th}>{t("orders.customer")}</th>
                  <th className={th}>{t("orders.items")}</th>
                  <th className={th}>{t("orders.status")}</th>
                  <th className={`${th} text-right`}>{t("orders.total")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-line/60 last:border-0 hover:bg-wax">
                    <td className={td}>
                      <Link href={`/admin/orders/${o.id}`} className="font-semibold text-amber hover:underline">{o.number}</Link>
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{dateFmt.format(o.createdAt)}</td>
                    <td className={td}>
                      {o.fullName}
                      <span className="block text-xs text-bark">{o.region}</span>
                    </td>
                    <td className={`${td} tabular-nums`}>{o.items.reduce((n, i) => n + i.quantity, 0)}</td>
                    <td className={td}><StatusBadge status={o.status} label={tStatus(o.status)} /></td>
                    <td className={`${td} text-right tabular-nums`}>{formatTZS(o.totalTzs, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {pages > 1 && (
        <nav className="mt-4 flex items-center justify-between text-sm" aria-label="Pagination">
          {page > 1 ? <Link href={href({ page: page - 1 })} className="font-semibold hover:underline">‹ {t("common.previous")}</Link> : <span />}
          <span className="text-bark">{t("common.page", { page, total: pages })}</span>
          {page < pages ? <Link href={href({ page: page + 1 })} className="font-semibold hover:underline">{t("common.next")} ›</Link> : <span />}
        </nav>
      )}
    </div>
  );
}
