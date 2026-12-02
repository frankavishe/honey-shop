"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { formatTZS } from "@/lib/money";
import { ProductImage } from "./ProductImage";

export function CartView() {
  const t = useTranslations("cart");
  const locale = useLocale();
  const { lines, setQuantity, remove } = useCart();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="mt-10 h-40" />;
  if (lines.length === 0) {
    return (
      <div className="mt-10">
        <p className="text-bark">{t("empty")}</p>
        <Link href="/shop" className="btn btn-primary mt-6">{t("continue")}</Link>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <ul className="divide-y divide-line border-y border-line">
        {lines.map((l) => {
          const name = locale === "sw" ? l.nameSw : l.nameEn;
          return (
            <li key={l.variantId} className="flex items-center gap-4 py-4">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-comb">
                <ProductImage src={l.image} alt="" color={l.jarColor} sizes="80px" />
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/shop/${l.slug}`} className="font-display text-lg hover:text-amber">{name}</Link>
                <p className="text-sm text-bark">{l.label} · {formatTZS(l.priceTzs, locale)}</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" className="h-8 w-8 rounded-full border border-line" aria-label={t("decrease")} onClick={() => setQuantity(l.variantId, l.quantity - 1)}>−</button>
                  <span className="w-6 text-center" aria-live="polite">{l.quantity}</span>
                  <button type="button" className="h-8 w-8 rounded-full border border-line" aria-label={t("increase")} onClick={() => setQuantity(l.variantId, l.quantity + 1)}>+</button>
                  <button type="button" className="ml-3 text-sm text-amber underline" onClick={() => remove(l.variantId)}>{t("remove")}</button>
                </div>
              </div>
              <p className="font-semibold">{formatTZS(l.priceTzs * l.quantity, locale)}</p>
            </li>
          );
        })}
      </ul>
      <div className="mt-6 flex items-center justify-between text-lg">
        <span>{t("subtotal")}</span>
        <span className="font-display text-2xl">{formatTZS(cartSubtotal(lines), locale)}</span>
      </div>
      <p className="mt-1 text-sm text-bark">{t("deliveryNote")}</p>
      <Link href="/checkout" className="btn btn-primary mt-6 w-full sm:w-auto">{t("checkout")}</Link>
    </div>
  );
}
