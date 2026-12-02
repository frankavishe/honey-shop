import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { localized } from "@/lib/localized";
import { Card, PageTitle, td, th } from "@/components/admin/parts";

export default async function AdminPosts({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/posts");
  const t = await getTranslations("admin");
  const posts = await db.post.findMany({ orderBy: [{ publishedAt: { sort: "desc", nulls: "first" } }, { createdAt: "desc" }] });
  const dateFmt = new Intl.DateTimeFormat(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium" });

  return (
    <div>
      <PageTitle action={<Link href="/admin/posts/new" className="btn btn-primary !py-2">+ {t("posts.new")}</Link>}>
        {t("posts.title")}
      </PageTitle>
      <Card className="!p-0">
        {posts.length === 0 ? (
          <p className="p-5 text-bark">{t("common.empty")}</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line">
                <th className={th}>{t("posts.title")}</th>
                <th className={th}>{t("orders.status")}</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-b border-line/60 last:border-0 hover:bg-wax">
                  <td className={td}>
                    <Link href={`/admin/posts/${p.id}`} className="font-semibold text-amber hover:underline">{localized(p, "title", locale)}</Link>
                    <span className="block font-mono text-xs text-bark">/blog/{p.slug}</span>
                  </td>
                  <td className={td}>
                    {p.publishedAt ? (
                      <span className="text-leaf">{t("posts.published")} · {dateFmt.format(p.publishedAt)}</span>
                    ) : (
                      <span className="rounded-full bg-line px-2 text-xs">{t("posts.draft")}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
