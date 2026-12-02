import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/PageHeader";
import { pageMeta } from "@/lib/page-meta";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: P) => pageMeta((await params).locale, "faq", "/faq");

export default async function FaqPage({ params }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("faq");
  const items = [1, 2, 3, 4, 5] as const;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((n) => ({ "@type": "Question", name: t(`q${n}`), acceptedAnswer: { "@type": "Answer", text: t(`a${n}`) } })),
  };
  return (
    <>
      <PageHeader title={t("title")} />
      <div className="mx-auto max-w-3xl px-4 py-14">
        {items.map((n) => (
          <details key={n} className="group border-b border-line py-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-xl">
              {t(`q${n}`)}
              <span className="text-2xl text-amber transition-transform group-open:rotate-45" aria-hidden="true">+</span>
            </summary>
            <p className="mt-3 max-w-prose leading-relaxed text-bark">{t(`a${n}`)}</p>
          </details>
        ))}
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
