import { describe, expect, it } from "vitest";
import { generateOrderNumber, priceCart, shippingFeeFor } from "@/lib/pricing";

const variants = [
  { id: "a", label: "500g", priceTzs: 15000, stock: 10, productName: "Forest Honey", productActive: true },
  { id: "b", label: "1kg", priceTzs: 28000, stock: 1, productName: "Forest Honey", productActive: true },
  { id: "c", label: "250g", priceTzs: 9000, stock: 5, productName: "Old", productActive: false },
];
const zones = [
  { regions: ["Dar es Salaam"], feeTzs: 3000, isDefault: false },
  { regions: [], feeTzs: 10000, isDefault: true },
];

describe("priceCart", () => {
  it("uses server prices and region shipping", () => {
    const r = priceCart([{ variantId: "a", quantity: 2 }, { variantId: "b", quantity: 1 }], variants, zones, "Dar es Salaam");
    expect(r).toMatchObject({ ok: true, subtotalTzs: 58000, shippingTzs: 3000, totalTzs: 61000 });
  });
  it("merges duplicate lines before stock check", () => {
    const r = priceCart([{ variantId: "b", quantity: 1 }, { variantId: "b", quantity: 1 }], variants, zones, "Arusha");
    expect(r).toEqual({ ok: false, error: "outOfStock", variantId: "b" });
  });
  it("rejects inactive or unknown variants", () => {
    expect(priceCart([{ variantId: "c", quantity: 1 }], variants, zones, "Arusha")).toMatchObject({ ok: false, error: "unavailable" });
    expect(priceCart([{ variantId: "zzz", quantity: 1 }], variants, zones, "Arusha")).toMatchObject({ ok: false, error: "unavailable" });
  });
  it("falls back to default zone", () => {
    expect(shippingFeeFor("Mwanza", zones)).toBe(10000);
    expect(shippingFeeFor("Mwanza", [])).toBe(0);
  });
});

describe("generateOrderNumber", () => {
  it("has the ASL-YYMMDD-XXXXX shape", () => {
    expect(generateOrderNumber(new Date("2026-12-02T10:00:00Z"), () => 0)).toBe("ASL-261202-AAAAA");
  });
});
