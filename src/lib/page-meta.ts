import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

/** Shared metadata for simple static pages: title from a namespace + hreflang alternates. */
export async function pageMeta(locale: string, namespace: string, path: string): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace });
  return {
    title: t("title"),
    alternates: { canonical: `/${locale}${path}`, languages: { en: `/en${path}`, sw: `/sw${path}` } },
  };
}
