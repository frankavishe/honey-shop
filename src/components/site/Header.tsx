import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { auth } from "@/auth";
import { Logo } from "./Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { CartButton } from "./CartButton";
import { MobileMenu } from "./MobileMenu";

export async function Header() {
  const t = await getTranslations("nav");
  const session = await auth();
  const links = [
    { href: "/shop", label: t("shop") },
    { href: "/about", label: t("about") },
    { href: "/blog", label: t("blog") },
    { href: "/wholesale", label: t("wholesale") },
    { href: "/contact", label: t("contact") },
  ] as const;
  const accountHref = session?.user ? (session.user.role === "ADMIN" ? "/admin" : "/account") : "/signin";
  const accountLabel = session?.user ? (session.user.role === "ADMIN" ? t("admin") : t("account")) : t("signIn");

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-wax/95 backdrop-blur">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:p-2">
        Skip to content
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
        <Link href="/" aria-label="Asali home">
          <Logo />
        </Link>
        <nav className="hidden flex-1 gap-6 text-[15px] font-medium md:flex" aria-label="Main">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-amber">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-3 md:ml-0">
          <LanguageSwitcher label={t("language")} />
          <Link href={accountHref} className="hidden text-[15px] font-medium hover:text-amber sm:block">
            {accountLabel}
          </Link>
          <CartButton label={t("cart")} />
          <MobileMenu label={t("menu")} links={[...links, { href: accountHref, label: accountLabel }]} />
        </div>
      </div>
    </header>
  );
}
