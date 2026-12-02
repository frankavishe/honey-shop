import { getTranslations, setRequestLocale } from "next-intl/server";
import { PageHeader } from "@/components/site/PageHeader";
import { EnquiryForm } from "@/components/site/EnquiryForm";
import { pageMeta } from "@/lib/page-meta";
import { site } from "@/lib/site";

type P = { params: Promise<{ locale: string }> };
export const generateMetadata = async ({ params }: P) => pageMeta((await params).locale, "contact", "/contact");

export default async function ContactPage({ params }: P) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("contact");
  return (
    <>
      <PageHeader title={t("title")} lead={t("lead")} />
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-14 md:grid-cols-[1fr_1.3fr]">
        <div className="space-y-6">
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener" className="btn bg-leaf text-wax hover:bg-propolis">
            {t("whatsapp")}
          </a>
          <div>
            <h2 className="text-xl">{t("visit")}</h2>
            <p className="mt-2 text-bark">{site.address}</p>
            <p className="text-bark"><a href={`mailto:${site.email}`} className="underline">{site.email}</a></p>
          </div>
        </div>
        <EnquiryForm type="CONTACT" />
      </div>
    </>
  );
}
