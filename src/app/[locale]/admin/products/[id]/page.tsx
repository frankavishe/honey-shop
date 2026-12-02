import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { localized } from "@/lib/localized";
import { uploadsEnabled } from "@/lib/uploads";
import { deleteProduct } from "@/app/actions/admin/products";
import { PageTitle } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";
import { ConfirmDelete } from "@/components/admin/ui";

type P = { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditProduct({ params, searchParams }: P) {
  const { locale, id } = await params;
  const { saved } = await searchParams;
  setRequestLocale(locale);
  await requireAdminPage(locale, `/admin/products/${id}`);
  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { variants: { orderBy: { sortOrder: "asc" } } } }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  const t = await getTranslations("admin");

  return (
    <div>
      <Link href="/admin/products" className="text-sm font-semibold text-amber hover:underline">‹ {t("products.title")}</Link>
      <PageTitle
        action={
          <div className="flex items-center gap-4">
            {product.isActive && (
              <Link href={`/shop/${product.slug}`} className="text-sm font-semibold hover:underline">{t("nav.viewSite")} ↗</Link>
            )}
            <ConfirmDelete action={deleteProduct} id={product.id} locale={locale} />
          </div>
        }
      >
        {localized(product, "name", locale)}
      </PageTitle>
      <ProductForm
        key={product.updatedAt.toISOString()}
        savedHint={saved === "1"}
        uploadsEnabled={uploadsEnabled()}
        categories={categories.map((c) => ({ id: c.id, name: localized(c, "name", locale) }))}
        values={{
          id: product.id,
          slug: product.slug,
          categoryId: product.categoryId,
          nameEn: product.nameEn,
          nameSw: product.nameSw,
          descriptionEn: product.descriptionEn,
          descriptionSw: product.descriptionSw,
          origin: product.origin ?? "",
          images: product.images,
          jarColor: product.jarColor,
          featured: product.featured,
          isActive: product.isActive,
          variants: product.variants.map((v) => ({ id: v.id, label: v.label, sku: v.sku, priceTzs: v.priceTzs, stock: v.stock })),
        }}
      />
      <p className="mt-6 text-xs text-bark">{t("products.deleteHint")}</p>
    </div>
  );
}
