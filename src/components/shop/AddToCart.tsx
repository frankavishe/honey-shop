"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useCart } from "@/lib/cart-store";
import { formatTZS } from "@/lib/money";

type Variant = { id: string; label: string; priceTzs: number; stock: number };

export function AddToCart({
  product,
  variants,
}: {
  product: { slug: string; nameEn: string; nameSw: string; image: string | null; jarColor: string };
  variants: Variant[];
}) {
  const t = useTranslations("shop");
  const locale = useLocale();
  const add = useCart((s) => s.add);
  const firstAvailable = variants.find((v) => v.stock > 0) ?? variants[0];
  const [variantId, setVariantId] = useState(firstAvailable?.id);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const v = variants.find((x) => x.id === variantId)!;
  const soldOut = !v || v.stock <= 0;

  return (
    <div className="mt-8">
      <p className="font-display text-3xl">{formatTZS(v.priceTzs, locale)}</p>
      <fieldset className="mt-6">
        <legend className="label">{t("size")}</legend>
        <div className="flex flex-wrap gap-2">
          {variants.map((x) => (
            <label
              key={x.id}
              className={`cursor-pointer rounded-full border-2 px-4 py-2 font-semibold has-[:checked]:border-propolis has-[:checked]:bg-propolis has-[:checked]:text-honey has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-leaf ${x.stock <= 0 ? "border-line text-bark/60 line-through" : "border-line"}`}
            >
              <input
                type="radio"
                name="variant"
                value={x.id}
                checked={variantId === x.id}
                onChange={() => { setVariantId(x.id); setQty(1); setAdded(false); }}
                className="sr-only"
              />
              {x.label}
            </label>
          ))}
        </div>
      </fieldset>
      <p className="mt-3 text-sm text-bark" aria-live="polite">
        {soldOut ? t("soldOut") : v.stock <= 5 ? t("lowStock", { count: v.stock }) : t("inStock", { count: v.stock })}
      </p>
      <div className="mt-6 flex items-center gap-3">
        <label className="sr-only" htmlFor="qty">{t("quantity")}</label>
        <select
          id="qty"
          className="field w-24"
          value={qty}
          onChange={(e) => setQty(Number(e.target.value))}
          disabled={soldOut}
        >
          {Array.from({ length: Math.max(1, Math.min(10, v.stock)) }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>{n}</option>
          ))}
        </select>
        <button
          type="button"
          className="btn btn-primary flex-1 sm:flex-none"
          disabled={soldOut}
          onClick={() => {
            add({ variantId: v.id, label: v.label, priceTzs: v.priceTzs, ...product }, qty);
            setAdded(true);
          }}
        >
          {soldOut ? t("soldOut") : t("addToCart")}
        </button>
      </div>
      <p className="mt-3 h-6 font-semibold text-leaf" role="status">{added ? `✓ ${t("added")}` : ""}</p>
    </div>
  );
}
