import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { requireAdminPage } from "@/lib/guards";
import { db } from "@/lib/db";
import { doSignOut } from "@/app/actions/account";
import { Logo } from "@/components/site/Logo";
import { LanguageSwitcher } from "@/components/site/LanguageSwitcher";
import { AdminNav } from "@/components/admin/AdminNav";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await requireAdminPage(locale);
  const [t, tNav, openEnquiries] = await Promise.all([
    getTranslations("admin.nav"),
    getTranslations("nav"),
    db.enquiry.count({ where: { handled: false } }),
  ]);

  return (
    <div className="min-h-dvh bg-wax">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-4">
          <Link href="/admin" aria-label="Admin home">
            <Logo />
          </Link>
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="hidden text-bark sm:inline">{user.email}</span>
            <LanguageSwitcher label={tNav("language")} />
            <Link href="/" className="font-medium hover:text-amber">{t("viewSite")}</Link>
            <form action={doSignOut.bind(null, locale)}>
              <button className="font-medium hover:text-amber">{t("signOut")}</button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-6 md:grid-cols-[200px_1fr]">
        <aside>
          <AdminNav openEnquiries={openEnquiries} />
        </aside>
        <main id="main" className="min-w-0">{children}</main>
      </div>
    </div>
  );
}
