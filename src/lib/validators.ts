import { z } from "zod";
import { normalizeTzPhone } from "./phone";
import { MNO_PROVIDERS, TZ_REGIONS } from "./site";

const phone = z
  .string()
  .trim()
  .transform((v, ctx) => {
    const n = normalizeTzPhone(v);
    if (!n) {
      ctx.addIssue({ code: "custom", message: "invalidPhone" });
      return z.NEVER;
    }
    return n;
  });

export const cartLineSchema = z.object({
  variantId: z.string().min(1),
  quantity: z.number().int().min(1).max(50),
});

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().pipe(z.email()),
  phone,
  region: z.enum(TZ_REGIONS),
  district: z.string().trim().min(2).max(100),
  street: z.string().trim().min(2).max(200),
  notes: z.string().trim().max(500).optional().default(""),
  provider: z.enum(MNO_PROVIDERS.map((p) => p.id) as [string, ...string[]]),
  payPhone: phone,
  locale: z.enum(["en", "sw"]).default("en"),
  items: z.array(cartLineSchema).min(1).max(30),
});
export type CheckoutInput = z.input<typeof checkoutSchema>;
export type CheckoutData = z.output<typeof checkoutSchema>;

export const enquirySchema = z.object({
  type: z.enum(["CONTACT", "WHOLESALE"]),
  name: z.string().trim().min(2).max(100),
  email: z.union([z.string().trim().pipe(z.email()), z.literal("")]).optional(),
  phone: z.string().trim().max(30).optional(),
  company: z.string().trim().max(120).optional(),
  message: z.string().trim().min(5).max(3000),
});

export const variantSchema = z.object({
  id: z.string().optional(),
  label: z.string().trim().min(1).max(40),
  sku: z.string().trim().min(1).max(60),
  priceTzs: z.coerce.number().int().min(0),
  stock: z.coerce.number().int().min(0),
});

/** Hosts allowed by next.config.ts images.remotePatterns; anything else would break next/image. */
export function isAllowedImageUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.protocol === "https:" &&
      (u.hostname.endsWith(".public.blob.vercel-storage.com") || u.hostname === "images.unsplash.com")
    );
  } catch {
    return false;
  }
}

const imageUrl = z.string().trim().refine(isAllowedImageUrl, "imageHost");

export const productSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "slug"),
  categoryId: z.string().optional().nullable(),
  nameEn: z.string().trim().min(2),
  nameSw: z.string().trim().default(""),
  descriptionEn: z.string().trim().min(2),
  descriptionSw: z.string().trim().default(""),
  origin: z.string().trim().optional().default(""),
  images: z.array(imageUrl).max(8).default([]),
  jarColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#E0A100"),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  variants: z
    .array(variantSchema)
    .min(1)
    .max(20)
    .refine((vs) => new Set(vs.map((v) => v.sku.toLowerCase())).size === vs.length, "duplicateSku"),
});
export type ProductData = z.output<typeof productSchema>;

export const postSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9-]+$/, "slug"),
  titleEn: z.string().trim().min(2),
  titleSw: z.string().trim().default(""),
  excerptEn: z.string().trim().default(""),
  excerptSw: z.string().trim().default(""),
  bodyEn: z.string().default(""),
  bodySw: z.string().default(""),
  coverImage: z.union([imageUrl, z.literal("")]).optional(),
  published: z.boolean().default(false),
});
export type PostData = z.output<typeof postSchema>;

export const shippingZoneSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(60),
  regions: z.array(z.enum(TZ_REGIONS)).default([]),
  feeTzs: z.coerce.number().int().min(0).max(1_000_000),
  isDefault: z.boolean().default(false),
});
