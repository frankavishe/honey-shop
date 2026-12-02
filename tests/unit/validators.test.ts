import { describe, expect, it } from "vitest";
import { checkoutSchema } from "@/lib/validators";

const base = {
  fullName: "Amina Juma",
  email: "Amina@Example.com ",
  phone: "0712 345 678",
  region: "Dar es Salaam",
  district: "Kinondoni",
  street: "Mikocheni B, near the market",
  provider: "Mpesa",
  payPhone: "+255754000111",
  locale: "sw",
  items: [{ variantId: "v1", quantity: 2 }],
};

describe("checkoutSchema", () => {
  it("normalizes phone and email", () => {
    const r = checkoutSchema.parse(base);
    expect(r.phone).toBe("255712345678");
    expect(r.payPhone).toBe("255754000111");
    expect(r.email).toBe("amina@example.com");
  });
  it("rejects bad phone, unknown region, unknown network, empty cart", () => {
    expect(checkoutSchema.safeParse({ ...base, phone: "123" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, region: "Nairobi" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, provider: "Visa" }).success).toBe(false);
    expect(checkoutSchema.safeParse({ ...base, items: [] }).success).toBe(false);
  });
  it("rejects fractional quantities", () => {
    expect(checkoutSchema.safeParse({ ...base, items: [{ variantId: "v1", quantity: 1.5 }] }).success).toBe(false);
  });
});
