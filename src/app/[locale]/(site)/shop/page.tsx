import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getCategories, getProducts } from "@/lib/catalog";
import { localized } from "@/lib/localized";
import { ProductCard } from "@/components/shop/ProductCard";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "shop" });
  return { title: t("title"), alternates: { languages: { en: "/en/shop", sw: "/sw/shop" } } };
}

export default async function ShopPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale } = await params;
  const { category } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("shop");
  const [categories, products] = await Promise.all([getCategories(), getProducts({ categorySlug: category })]);

  const pill = (active: boolean) =>
    `rounded-full px-4 py-2 text-sm font-semibold ${active ? "bg-propolis text-honey" : "border border-line hover:border-propolis"}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <h1 className="text-4xl sm:text-5xl">{t("title")}</h1>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Categories">
        <Link href="/shop" className={pill(!category)} aria-current={!category ? "page" : undefined}>
          {t("all")}
        </Link>
        {categories.map((c) => (
          <Link
            key={c.id}
            href={{ pathname: "/shop", query: { category: c.slug } }}
            className={pill(category === c.slug)}
            aria-current={category === c.slug ? "page" : undefined}
          >
            {localized(c, "name", locale)}
          </Link>
        ))}
      </nav>
      {products.length === 0 ? (
        <p className="mt-16 text-bark">{t("empty")}</p>
      ) : (
        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
