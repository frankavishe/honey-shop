import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { setEnquiryHandled } from "@/app/actions/admin/settings";
import { Card, PageTitle } from "@/components/admin/parts";

type P = { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string; show?: string }> };

export default async function AdminEnquiries({ params, searchParams }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/enquiries");
  const sp = await searchParams;
  const t = await getTranslations("admin");
  const type = sp.type === "CONTACT" || sp.type === "WHOLESALE" ? sp.type : undefined;
  const showAll = sp.show === "all";
  const enquiries = await db.enquiry.findMany({
    where: { ...(type ? { type } : {}), ...(showAll ? {} : { handled: false }) },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  const dateFmt = new Intl.DateTimeFormat(locale === "sw" ? "sw-TZ" : "en-GB", { dateStyle: "medium", timeStyle: "short" });
  const href = (over: { type?: string; show?: string }) => {
    const qs = new URLSearchParams();
    const m = { type, show: showAll ? "all" : undefined, ...over };
    if (m.type) qs.set("type", m.type);
    if (m.show) qs.set("show", m.show);
    const s = qs.toString();
    return `/admin/enquiries${s ? `?${s}` : ""}`;
  };
  const pill = (active: boolean) =>
    `rounded-full border px-3 py-1 text-sm font-medium ${active ? "border-propolis bg-propolis text-honey" : "border-line hover:border-propolis"}`;

  return (
    <div>
      <PageTitle>{t("enquiries.title")}</PageTitle>
      <div className="mb-4 flex flex-wrap gap-2">
        <Link href={href({ type: undefined })} className={pill(!type)}>{t("common.all")}</Link>
        <Link href={href({ type: "CONTACT" })} className={pill(type === "CONTACT")}>{t("enquiries.CONTACT")}</Link>
        <Link href={href({ type: "WHOLESALE" })} className={pill(type === "WHOLESALE")}>{t("enquiries.WHOLESALE")}</Link>
        <span className="mx-2 w-px bg-line" aria-hidden />
        <Link href={href({ show: undefined })} className={pill(!showAll)}>{t("enquiries.open")}</Link>
        <Link href={href({ show: "all" })} className={pill(showAll)}>{t("common.all")}</Link>
      </div>
      {enquiries.length === 0 ? (
        <Card><p className="text-bark">{t("common.empty")}</p></Card>
      ) : (
        <ul className="space-y-4">
          {enquiries.map((e) => (
            <li key={e.id}>
              <Card className={e.handled ? "opacity-70" : ""}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold">
                      {e.name}
                      {e.company && <span className="font-normal text-bark"> · {e.company}</span>}
                    </p>
                    <p className="text-sm">
                      {e.email && <a href={`mailto:${e.email}`} className="text-amber hover:underline">{e.email}</a>}
                      {e.email && e.phone && " · "}
                      {e.phone && <a href={`tel:${e.phone}`} className="text-amber hover:underline">{e.phone}</a>}
                    </p>
                  </div>
                  <div className="text-right text-sm text-bark">
                    <span className="rounded-full bg-comb px-2 py-0.5 text-xs font-semibold text-propolis">{t(`enquiries.${e.type}`)}</span>
                    <span className="block">{dateFmt.format(e.createdAt)}</span>
                  </div>
                </div>
                <p className="mt-3 whitespace-pre-line">{e.message}</p>
                <form action={setEnquiryHandled} className="mt-3">
                  <input type="hidden" name="id" value={e.id} />
                  <input type="hidden" name="handled" value={String(!e.handled)} />
                  <button className="text-sm font-semibold text-leaf hover:underline">
                    {e.handled ? t("enquiries.markOpen") : `✓ ${t("enquiries.markHandled")}`}
                  </button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
