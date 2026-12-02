import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { localized } from "@/lib/localized";
import { uploadsEnabled } from "@/lib/uploads";
import { PageTitle } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/ProductForm";

export default async function NewProduct({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/products/new");
  const t = await getTranslations("admin");
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" } });

  return (
    <div>
      <Link href="/admin/products" className="text-sm font-semibold text-amber hover:underline">‹ {t("products.title")}</Link>
      <PageTitle>{t("products.new")}</PageTitle>
      <ProductForm
        uploadsEnabled={uploadsEnabled()}
        categories={categories.map((c) => ({ id: c.id, name: localized(c, "name", locale) }))}
        values={{
          slug: "",
          categoryId: null,
          nameEn: "",
          nameSw: "",
          descriptionEn: "",
          descriptionSw: "",
          origin: "",
          images: [],
          jarColor: "#E0A100",
          featured: false,
          isActive: true,
          variants: [],
        }}
      />
    </div>
  );
}
