import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { localized } from "@/lib/localized";
import { formatTZS } from "@/lib/money";
import type { ProductWithVariants } from "@/lib/catalog";
import { ProductImage } from "./ProductImage";

export async function ProductCard({ product }: { product: ProductWithVariants }) {
  const locale = await getLocale();
  const t = await getTranslations("shop");
  const name = localized(product, "name", locale);
  const minPrice = Math.min(...product.variants.map((v) => v.priceTzs));
  const soldOut = product.variants.every((v) => v.stock <= 0);

  return (
    <Link href={`/shop/${product.slug}`} className="group block">
      <div className="hex relative aspect-[1.15] bg-comb transition-colors group-hover:bg-honey">
        <ProductImage src={product.images[0]} alt={name} color={product.jarColor} />
      </div>
      <div className="mt-3 px-1 text-center">
        <h3 className="font-display text-lg leading-snug group-hover:text-amber">{name}</h3>
        {product.origin && <p className="text-sm text-bark">{product.origin}</p>}
        <p className="mt-1 font-semibold">
          {soldOut ? (
            <span className="text-bark">{t("soldOut")}</span>
          ) : product.variants.length > 1 ? (
            t("from", { price: formatTZS(minPrice, locale) })
          ) : (
            formatTZS(minPrice, locale)
          )}
        </p>
      </div>
    </Link>
  );
}
