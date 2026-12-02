"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/guards";
import { shippingZoneSchema } from "@/lib/validators";
import type { AdminFormState } from "./shared";

export async function saveShippingZone(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  await requireAdmin();
  const parsed = shippingZoneSchema.safeParse({
    id: String(formData.get("id") ?? "") || undefined,
    name: formData.get("name"),
    regions: formData.getAll("regions"),
    feeTzs: formData.get("feeTzs"),
    isDefault: formData.get("isDefault") === "on",
  });
  if (!parsed.success) return { ok: false, error: "invalid" };
  const { id, ...data } = parsed.data;

  await db.$transaction(async (tx) => {
    const zone = id ? await tx.shippingZone.update({ where: { id }, data }) : await tx.shippingZone.create({ data });
    // a region may only belong to one zone, and there is only one default
    const others = await tx.shippingZone.findMany({ where: { id: { not: zone.id } } });
    for (const o of others) {
      const regions = o.regions.filter((r) => !data.regions.includes(r as (typeof data.regions)[number]));
      const isDefault = data.isDefault ? false : o.isDefault;
      if (regions.length !== o.regions.length || isDefault !== o.isDefault) {
        await tx.shippingZone.update({ where: { id: o.id }, data: { regions, isDefault } });
      }
    }
  });

  revalidatePath("/[locale]/admin/shipping", "page");
  return { ok: true };
}

export async function deleteShippingZone(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (id) await db.shippingZone.delete({ where: { id } }).catch(() => null);
  revalidatePath("/[locale]/admin/shipping", "page");
}

export async function setEnquiryHandled(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const handled = formData.get("handled") === "true";
  if (id) await db.enquiry.update({ where: { id }, data: { handled } }).catch(() => null);
  revalidatePath("/[locale]/admin", "layout");
}
