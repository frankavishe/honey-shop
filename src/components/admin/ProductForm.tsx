"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { saveProduct } from "@/app/actions/admin/products";
import { ImageInput } from "./ImageInput";
import { FormMessage, useAdminForm } from "./ui";

type Variant = { key: string; id?: string; label: string; sku: string; priceTzs: string; stock: string };

export type ProductFormValues = {
  id?: string;
  slug: string;
  categoryId: string | null;
  nameEn: string;
  nameSw: string;
  descriptionEn: string;
  descriptionSw: string;
  origin: string;
  images: string[];
  jarColor: string;
  featured: boolean;
  isActive: boolean;
  variants: { id?: string; label: string; sku: string; priceTzs: number; stock: number }[];
};

let seq = 0;
const newKey = () => `v${++seq}`;
const slugify = (s: string) =>
  s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);

export function ProductForm({
  values,
  categories,
  uploadsEnabled,
  savedHint,
}: {
  values: ProductFormValues;
  categories: { id: string; name: string }[];
  uploadsEnabled: boolean;
  savedHint?: boolean;
}) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const [state, onSubmit, pending] = useAdminForm(saveProduct);
  const [slug, setSlug] = useState(values.slug);
  const [slugTouched, setSlugTouched] = useState(Boolean(values.id));
  const [variants, setVariants] = useState<Variant[]>(() =>
    (values.variants.length ? values.variants : [{ label: "", sku: "", priceTzs: 0, stock: 0 }]).map((v) => ({
      key: newKey(),
      id: v.id,
      label: v.label,
      sku: v.sku,
      priceTzs: String(v.priceTzs),
      stock: String(v.stock),
    })),
  );
  const update = (key: string, patch: Partial<Variant>) =>
    setVariants((vs) => vs.map((v) => (v.key === key ? { ...v, ...patch } : v)));
  const variantsJson = JSON.stringify(
    variants.map(({ id, label, sku, priceTzs, stock }) => ({ id, label, sku, priceTzs, stock })),
  );

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <input type="hidden" name="locale" value={locale} />
      {values.id && <input type="hidden" name="id" value={values.id} />}
      <input type="hidden" name="variants" value={variantsJson} />

      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="nameEn">{t("products.nameEn")}</label>
          <input
            id="nameEn"
            name="nameEn"
            defaultValue={values.nameEn}
            required
            minLength={2}
            className="field"
            onChange={(e) => !slugTouched && setSlug(slugify(e.target.value))}
          />
        </div>
        <div>
          <label className="label" htmlFor="nameSw">{t("products.nameSw")}</label>
          <input id="nameSw" name="nameSw" defaultValue={values.nameSw} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="descriptionEn">{t("products.descriptionEn")}</label>
          <textarea id="descriptionEn" name="descriptionEn" defaultValue={values.descriptionEn} required rows={5} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="descriptionSw">{t("products.descriptionSw")}</label>
          <textarea id="descriptionSw" name="descriptionSw" defaultValue={values.descriptionSw} rows={5} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="slug">{t("products.slug")}</label>
          <input
            id="slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
            required
            pattern="[a-z0-9-]+"
            className="field font-mono text-sm"
          />
        </div>
        <div>
          <label className="label" htmlFor="categoryId">{t("products.category")}</label>
          <select id="categoryId" name="categoryId" defaultValue={values.categoryId ?? ""} className="field">
            <option value="">{t("products.noCategory")}</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="origin">{t("products.origin")}</label>
          <input id="origin" name="origin" defaultValue={values.origin} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="jarColor">{t("products.jarColor")}</label>
          <input id="jarColor" name="jarColor" type="color" defaultValue={values.jarColor} className="h-11 w-20 cursor-pointer rounded-lg border border-line" />
        </div>
        <div className="flex flex-wrap gap-6 sm:col-span-2">
          <label className="inline-flex items-center gap-2 font-medium">
            <input type="checkbox" name="isActive" defaultChecked={values.isActive} className="h-4 w-4 accent-leaf" />
            {t("products.active")}
          </label>
          <label className="inline-flex items-center gap-2 font-medium">
            <input type="checkbox" name="featured" defaultChecked={values.featured} className="h-4 w-4 accent-leaf" />
            {t("products.featured")}
          </label>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <h2 className="mb-4 text-xl">{t("products.variants")}</h2>
        <div className="space-y-3">
          {variants.map((v, i) => (
            <div key={v.key} className="grid grid-cols-2 items-end gap-3 sm:grid-cols-[1fr_1.3fr_1fr_0.7fr_auto]">
              <div>
                <label className="text-xs font-semibold" htmlFor={`label-${v.key}`}>{t("products.variantLabel")}</label>
                <input id={`label-${v.key}`} value={v.label} onChange={(e) => update(v.key, { label: e.target.value })} required placeholder="500g" className="field" />
              </div>
              <div>
                <label className="text-xs font-semibold" htmlFor={`sku-${v.key}`}>{t("products.sku")}</label>
                <input id={`sku-${v.key}`} value={v.sku} onChange={(e) => update(v.key, { sku: e.target.value })} required className="field font-mono text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold" htmlFor={`price-${v.key}`}>{t("products.price")}</label>
                <input id={`price-${v.key}`} value={v.priceTzs} onChange={(e) => update(v.key, { priceTzs: e.target.value })} required type="number" min={0} step={1} inputMode="numeric" className="field tabular-nums" />
              </div>
              <div>
                <label className="text-xs font-semibold" htmlFor={`stock-${v.key}`}>{t("products.stock")}</label>
                <input id={`stock-${v.key}`} value={v.stock} onChange={(e) => update(v.key, { stock: e.target.value })} required type="number" min={0} step={1} inputMode="numeric" className="field tabular-nums" />
              </div>
              <button
                type="button"
                disabled={variants.length === 1}
                onClick={() => setVariants((vs) => vs.filter((x) => x.key !== v.key))}
                className="pb-3 text-sm font-semibold text-red-700 hover:underline disabled:opacity-40"
                aria-label={`${t("common.remove")} ${v.label || i + 1}`}
              >
                {t("common.remove")}
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setVariants((vs) => [...vs, { key: newKey(), label: "", sku: "", priceTzs: "", stock: "0" }])}
          className="mt-4 text-sm font-semibold text-amber hover:underline"
        >
          + {t("products.addVariant")}
        </button>
      </section>

      <section className="rounded-2xl border border-line bg-white p-5">
        <ImageInput initial={values.images} uploadsEnabled={uploadsEnabled} label={t("products.images")} />
      </section>

      <div className="flex items-center gap-4">
        <button className="btn btn-primary" disabled={pending}>{pending ? "…" : t("common.save")}</button>
        <FormMessage state={state} savedHint={savedHint && !state} />
      </div>
    </form>
  );
}
