"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { productSchema } from "@/lib/validators";
import { uploadImages, UploadError } from "@/lib/uploads";
import { adminLocale, parseJson, type AdminFormState } from "./shared";

export async function saveProduct(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "") || null;
  const locale = adminLocale(formData);

  let uploaded: string[];
  try {
    uploaded = await uploadImages(formData.getAll("upload"), "products");
  } catch (e) {
    if (e instanceof UploadError) return { ok: false, error: e.message };
    throw e;
  }
  const pasted = String(formData.get("imageUrl") ?? "").trim();
  const images = [...formData.getAll("images").map(String), ...(pasted ? [pasted] : []), ...uploaded];

  const parsed = productSchema.safeParse({
    slug: formData.get("slug"),
    categoryId: String(formData.get("categoryId") ?? "") || null,
    nameEn: formData.get("nameEn"),
    nameSw: formData.get("nameSw") ?? "",
    descriptionEn: formData.get("descriptionEn"),
    descriptionSw: formData.get("descriptionSw") ?? "",
    origin: formData.get("origin") ?? "",
    images,
    jarColor: formData.get("jarColor") || undefined,
    featured: formData.get("featured") === "on",
    isActive: formData.get("isActive") === "on",
    variants: parseJson(formData.get("variants")),
  });
  if (!parsed.success) {
    const dup = parsed.error.issues.some((i) => i.message === "duplicateSku");
    const host = parsed.error.issues.some((i) => i.message === "imageHost");
    return { ok: false, error: dup ? "duplicateSku" : host ? "imageHost" : "invalid" };
  }
  const { variants, ...data } = parsed.data;

  let productId: string;
  try {
    productId = await db.$transaction(async (tx) => {
      const product = id
        ? await tx.product.update({ where: { id }, data: { ...data, origin: data.origin || null } })
        : await tx.product.create({ data: { ...data, origin: data.origin || null } });

      const keepIds = variants.map((v) => v.id).filter((v): v is string => Boolean(v));
      // removed variants: order items keep their snapshot (variantId is set to null)
      await tx.productVariant.deleteMany({ where: { productId: product.id, id: { notIn: keepIds } } });
      for (const [sortOrder, { id: variantId, ...v }] of variants.entries()) {
        const updated = variantId
          ? await tx.productVariant.updateMany({ where: { id: variantId, productId: product.id }, data: { ...v, sortOrder } })
          : { count: 0 };
        if (updated.count === 0) {
          await tx.productVariant.create({ data: { ...v, sortOrder, productId: product.id } });
        }
      }
      return product.id;
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return { ok: false, error: "slugTaken" };
    throw e;
  }

  revalidatePath("/", "layout");
  // redirect (also on update) so the form remounts with fresh server data
  redirect(`/${locale}/admin/products/${productId}?saved=1`);
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const locale = adminLocale(formData);
  if (id) await db.product.delete({ where: { id } }).catch(() => null);
  revalidatePath("/", "layout");
  redirect(`/${locale}/admin/products`);
}
