import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { site } from "@/lib/site";
import { Logo } from "./Logo";

export async function Footer() {
  const t = await getTranslations("footer");
  const nav = await getTranslations("nav");
  return (
    <footer className="mt-24 bg-propolis text-comb">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <Logo className="text-honey" />
          <p className="mt-3 max-w-xs text-sm text-comb/80">{t("tagline")}</p>
        </div>
        <FooterCol title={t("shop")}>
          <Link href="/shop">{nav("shop")}</Link>
          <Link href="/wholesale">{nav("wholesale")}</Link>
          <Link href="/cart">{nav("cart")}</Link>
        </FooterCol>
        <FooterCol title={t("company")}>
          <Link href="/about">{nav("about")}</Link>
          <Link href="/blog">{nav("blog")}</Link>
          <Link href="/contact">{nav("contact")}</Link>
        </FooterCol>
        <FooterCol title={t("help")}>
          <Link href="/faq">{t("faq")}</Link>
          <a href={`https://wa.me/${site.whatsapp}`} rel="noopener" target="_blank">WhatsApp</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </FooterCol>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-comb/60">
        © {new Date().getFullYear()} {site.fullName}. {t("rights")}
      </div>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-display text-lg text-honey">{title}</h2>
      <div className="mt-3 flex flex-col gap-2 text-sm [&_a:hover]:text-honey">{children}</div>
    </div>
  );
}
