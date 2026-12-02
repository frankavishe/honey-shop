import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/PageHeader";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { pageMeta } from "@/lib/page-meta";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: P) => pageMeta((await params).locale, "wholesale", "/wholesale");

export default async function WholesalePage({ params }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("wholesale");
  return (
    <>
      <PageHeader title={t("title")} lead={t("lead")} />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:grid-cols-2">
        <p className="max-w-prose text-lg leading-relaxed">{t("body")}</p>
        <EnquiryForm type="WHOLESALE" />
      </div>
    </>
  );
}
