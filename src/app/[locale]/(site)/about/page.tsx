import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMeta } from "@/lib/page-meta";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: P) => pageMeta((await params).locale, "about", "/about");

export default async function AboutPage({ params }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("about");
  const values = [1, 2, 3] as const;
  return (
    <>
      <PageHeader title={t("title")} lead={t("lead")} />
      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="max-w-[65ch] space-y-5 text-lg leading-relaxed">
          <p>{t("p1")}</p>
          <p>{t("p2")}</p>
        </div>
        <h2 className="mt-16 text-3xl">{t("valuesTitle")}</h2>
        <div className="mt-8 grid gap-8 md:grid-cols-3">
          {values.map((n) => (
            <div key={n} className="border-t-4 border-honey pt-4">
              <h3 className="text-xl">{t(`v${n}Title`)}</h3>
              <p className="mt-2 text-bark">{t(`v${n}Body`)}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
