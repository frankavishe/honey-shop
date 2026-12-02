"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getUser } from "@/lib/guards";
import { normalizeTzPhone } from "@/lib/phone";
import { TZ_REGIONS } from "@/lib/site";
import { signOut } from "@/auth";

const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim(),
  locale: z.enum(["en", "sw"]),
  region: z.enum(TZ_REGIONS),
  district: z.string().trim().min(2).max(100),
  street: z.string().trim().min(2).max(200),
});

export async function saveProfile(_prev: unknown, formData: FormData) {
  const user = await getUser();
  if (!user) return { ok: false };
  const parsed = profileSchema.safeParse(Object.fromEntries(formData));
  const phone = parsed.success ? normalizeTzPhone(parsed.data.phone) : null;
  if (!parsed.success || !phone) return { ok: false };
  const d = parsed.data;
  await db.$transaction([
    db.user.update({ where: { id: user.id }, data: { name: d.name, phone, locale: d.locale } }),
    db.address.deleteMany({ where: { userId: user.id } }),
    db.address.create({ data: { userId: user.id, fullName: d.name, phone, region: d.region, district: d.district, street: d.street } }),
  ]);
  revalidatePath("/[locale]/account", "page");
  return { ok: true };
}

export async function doSignOut(locale: string) {
  await signOut({ redirectTo: `/${locale === "sw" ? "sw" : "en"}` });
}
