import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("common");
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <div className="hex mx-auto h-20 w-24 bg-honey" aria-hidden="true" />
      <h1 className="mt-6 text-4xl">{t("notFound")}</h1>
      <Link href="/" className="btn btn-primary mt-8">{t("home")}</Link>
    </div>
  );
}
