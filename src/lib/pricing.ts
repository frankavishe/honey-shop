/** Pure, server-authoritative pricing (constitution principles I & III). */

export type PricingVariant = {
  id: string;
  label: string;
  priceTzs: number;
  stock: number;
  productName: string;
  productActive: boolean;
};

export type PricingZone = { regions: string[]; feeTzs: number; isDefault: boolean };

export type PricedLine = {
  variantId: string;
  productName: string;
  variantLabel: string;
  unitPriceTzs: number;
  quantity: number;
  lineTotalTzs: number;
};

export type PricingResult =
  | { ok: true; lines: PricedLine[]; subtotalTzs: number; shippingTzs: number; totalTzs: number }
  | { ok: false; error: "unavailable" | "outOfStock"; variantId: string };

export function shippingFeeFor(region: string, zones: PricingZone[]): number {
  const zone = zones.find((z) => z.regions.includes(region)) ?? zones.find((z) => z.isDefault);
  return zone?.feeTzs ?? 0;
}

export function priceCart(
  items: { variantId: string; quantity: number }[],
  variants: PricingVariant[],
  zones: PricingZone[],
  region: string,
): PricingResult {
  // merge duplicate lines
  const merged = new Map<string, number>();
  for (const i of items) merged.set(i.variantId, (merged.get(i.variantId) ?? 0) + i.quantity);

  const lines: PricedLine[] = [];
  for (const [variantId, quantity] of merged) {
    const v = variants.find((x) => x.id === variantId);
    if (!v || !v.productActive) return { ok: false, error: "unavailable", variantId };
    if (v.stock < quantity) return { ok: false, error: "outOfStock", variantId };
    lines.push({
      variantId,
      productName: v.productName,
      variantLabel: v.label,
      unitPriceTzs: v.priceTzs,
      quantity,
      lineTotalTzs: v.priceTzs * quantity,
    });
  }
  const subtotalTzs = lines.reduce((s, l) => s + l.lineTotalTzs, 0);
  const shippingTzs = shippingFeeFor(region, zones);
  return { ok: true, lines, subtotalTzs, shippingTzs, totalTzs: subtotalTzs + shippingTzs };
}

export function generateOrderNumber(date = new Date(), rand = Math.random): string {
  const y = String(date.getUTCFullYear()).slice(2);
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 5; i++) suffix += alphabet[Math.floor(rand() * alphabet.length)];
  return `ASL-${y}${m}${d}-${suffix}`;
}
