import { describe, expect, it } from "vitest";
import { isAllowedImageUrl, postSchema, productSchema, shippingZoneSchema } from "@/lib/validators";

const product = {
  slug: "miombo-wild-honey",
  categoryId: null,
  nameEn: "Miombo Wild Honey",
  nameSw: "Asali Pori",
  descriptionEn: "Dark honey",
  descriptionSw: "Asali nzito",
  origin: "Tabora",
  images: ["https://abc123.public.blob.vercel-storage.com/products/jar.jpg"],
  jarColor: "#B8650B",
  featured: true,
  isActive: true,
  variants: [
    { label: "250g", sku: "MWH-250", priceTzs: "12000", stock: "10" },
    { label: "500g", sku: "MWH-500", priceTzs: 22000, stock: 5 },
  ],
};

describe("productSchema", () => {
  it("accepts a valid product and coerces form numbers to integers", () => {
    const r = productSchema.parse(product);
    expect(r.variants[0].priceTzs).toBe(12000);
    expect(r.variants[0].stock).toBe(10);
  });
  it("rejects fractional or negative TZS prices (constitution I)", () => {
    const bad = (priceTzs: unknown) =>
      productSchema.safeParse({ ...product, variants: [{ ...product.variants[0], priceTzs }] }).success;
    expect(bad("12000.5")).toBe(false);
    expect(bad(-1)).toBe(false);
  });
  it("rejects duplicate SKUs (case-insensitive)", () => {
    const r = productSchema.safeParse({
      ...product,
      variants: [product.variants[0], { ...product.variants[1], sku: "mwh-250" }],
    });
    expect(r.success).toBe(false);
  });
  it("requires at least one variant and a url-safe slug", () => {
    expect(productSchema.safeParse({ ...product, variants: [] }).success).toBe(false);
    expect(productSchema.safeParse({ ...product, slug: "Wild Honey" }).success).toBe(false);
  });
  it("rejects image hosts next/image is not configured for", () => {
    expect(productSchema.safeParse({ ...product, images: ["https://evil.example.com/a.jpg"] }).success).toBe(false);
  });
});

describe("isAllowedImageUrl", () => {
  it("allows Vercel Blob and Unsplash over https only", () => {
    expect(isAllowedImageUrl("https://x.public.blob.vercel-storage.com/a.png")).toBe(true);
    expect(isAllowedImageUrl("https://images.unsplash.com/photo-1")).toBe(true);
    expect(isAllowedImageUrl("http://images.unsplash.com/photo-1")).toBe(false);
    expect(isAllowedImageUrl("https://public.blob.vercel-storage.com.evil.com/a.png")).toBe(false);
    expect(isAllowedImageUrl("not a url")).toBe(false);
  });
});

describe("postSchema", () => {
  it("allows an empty cover image", () => {
    expect(postSchema.safeParse({ slug: "a-post", titleEn: "A post", coverImage: "" }).success).toBe(true);
  });
});

describe("shippingZoneSchema", () => {
  it("accepts known regions and integer fees", () => {
    const r = shippingZoneSchema.parse({ name: "Dar", regions: ["Dar es Salaam"], feeTzs: "5000", isDefault: true });
    expect(r.feeTzs).toBe(5000);
  });
  it("rejects unknown regions and fractional fees", () => {
    expect(shippingZoneSchema.safeParse({ name: "X", regions: ["Nairobi"], feeTzs: 1000 }).success).toBe(false);
    expect(shippingZoneSchema.safeParse({ name: "Dar", regions: [], feeTzs: 99.5 }).success).toBe(false);
  });
});
