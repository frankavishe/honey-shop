import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { localized } from "@/lib/localized";
import { Card, PageTitle, td, th } from "@/components/admin/parts";

export default async function AdminProducts({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/products");
  const t = await getTranslations("admin");
  const products = await db.product.findMany({
    include: { variants: { orderBy: { sortOrder: "asc" } }, category: true },
    orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <PageTitle action={<Link href="/admin/products/new" className="btn btn-primary !py-2">+ {t("products.new")}</Link>}>
        {t("products.title")}
      </PageTitle>
      <Card className="!p-0">
        {products.length === 0 ? (
          <p className="p-5 text-bark">{t("common.empty")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line">
                  <th className={th}>{t("products.title")}</th>
                  <th className={th}>{t("products.category")}</th>
                  <th className={th}>{t("products.variants")}</th>
                  <th className={`${th} text-right`}>{t("products.stock")}</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const prices = p.variants.map((v) => v.priceTzs);
                  const stock = p.variants.reduce((n, v) => n + v.stock, 0);
                  return (
                    <tr key={p.id} className={`border-b border-line/60 last:border-0 hover:bg-wax ${p.isActive ? "" : "opacity-60"}`}>
                      <td className={td}>
                        <span className="flex items-center gap-2">
                          <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: p.jarColor }} aria-hidden />
                          <Link href={`/admin/products/${p.id}`} className="font-semibold text-amber hover:underline">
                            {localized(p, "name", locale)}
                          </Link>
                          {p.featured && <span aria-label={t("products.featured")} title={t("products.featured")}>★</span>}
                          {!p.isActive && <span className="rounded-full bg-line px-2 text-xs">{t("products.hidden")}</span>}
                        </span>
                        <span className="block font-mono text-xs text-bark">/{p.slug}</span>
                      </td>
                      <td className={td}>{p.category ? localized(p.category, "name", locale) : "—"}</td>
                      <td className={`${td} tabular-nums`}>
                        {p.variants.length} · {prices.length ? `${t("products.from")} ${formatTZS(Math.min(...prices), locale)}` : "—"}
                      </td>
                      <td className={`${td} text-right tabular-nums ${stock === 0 ? "font-semibold text-red-700" : ""}`}>{stock}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
