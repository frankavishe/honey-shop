import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Young_Serif, Figtree } from "next/font/google";
import { routing } from "@/i18n/routing";
import { site } from "@/lib/site";
import "../globals.css";

const display = Young_Serif({ subsets: ["latin"], weight: "400", variable: "--font-young-serif" });
const sans = Figtree({ subsets: ["latin"], variable: "--font-figtree" });

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: "#f2b705" };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(site.url),
    title: { default: t("title"), template: `%s · ${site.fullName}` },
    description: t("description"),
    openGraph: { siteName: site.fullName, locale: locale === "sw" ? "sw_TZ" : "en_TZ", type: "website" },
    alternates: { languages: { en: "/en", sw: "/sw" } },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html lang={locale} className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh">
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
      </body>
    </html>
  );
}
