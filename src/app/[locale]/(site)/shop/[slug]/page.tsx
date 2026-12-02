import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getProduct } from "@/lib/catalog";
import { localized } from "@/lib/localized";
import { site } from "@/lib/site";
import { ProductImage } from "@/components/shop/ProductImage";
import { AddToCart } from "@/components/shop/AddToCart";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = await getProduct(slug);
  if (!product) return {};
  const description = localized(product, "description", locale).slice(0, 160);
  return {
    title: localized(product, "name", locale),
    description,
    openGraph: { images: product.images[0] ? [product.images[0]] : undefined },
    alternates: { languages: { en: `/en/shop/${slug}`, sw: `/sw/shop/${slug}` } },
  };
}

export default async function ProductPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const product = await getProduct(slug);
  if (!product) notFound();
  const t = await getTranslations("shop");
  const name = localized(product, "name", locale);
  const description = localized(product, "description", locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    description,
    image: product.images,
    brand: { "@type": "Brand", name: site.fullName },
    offers: product.variants.map((v) => ({
      "@type": "Offer",
      sku: v.sku,
      name: v.label,
      price: v.priceTzs,
      priceCurrency: "TZS",
      availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${site.url}/${locale}/shop/${slug}`,
    })),
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <Link href="/shop" className="text-sm font-semibold text-amber hover:underline">‹ {t("back")}</Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div>
          <div className="hex relative aspect-[1.15] bg-comb">
            <ProductImage src={product.images[0]} alt={name} color={product.jarColor} label={product.origin ?? undefined} sizes="(max-width: 768px) 100vw, 50vw" priority />
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-4 gap-3">
              {product.images.slice(1, 5).map((src) => (
                <div key={src} className="relative aspect-square overflow-hidden rounded-xl bg-comb">
                  <ProductImage src={src} alt="" color={product.jarColor} sizes="25vw" />
                </div>
              ))}
            </div>
          )}
        </div>
        <div>
          {product.category && <p className="text-sm font-semibold text-leaf">{localized(product.category, "name", locale)}</p>}
          <h1 className="mt-1 text-4xl leading-tight sm:text-5xl">{name}</h1>
          {product.origin && (
            <p className="mt-2 text-bark">
              {t("origin")}: {product.origin}
            </p>
          )}
          <AddToCart
            product={{ slug: product.slug, nameEn: product.nameEn, nameSw: product.nameSw || product.nameEn, image: product.images[0] ?? null, jarColor: product.jarColor }}
            variants={product.variants.map((v) => ({ id: v.id, label: v.label, priceTzs: v.priceTzs, stock: v.stock }))}
          />
          <div className="mt-10 max-w-prose whitespace-pre-line text-[17px] leading-relaxed">{description}</div>
        </div>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    </div>
  );
}
