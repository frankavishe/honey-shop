import { beforeEach, describe, expect, it } from "vitest";
import type { CartLine } from "@/lib/cart-store";

// the persist middleware needs a browser Storage; the test environment is node.
{
  const store = new Map<string, string>();
  const storage = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => void store.set(k, String(v)),
    removeItem: (k) => void store.delete(k),
    clear: () => store.clear(),
    key: (i) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;
  // newer Node versions ship their own localStorage accessor, so define over it
  Object.defineProperty(globalThis, "localStorage", { value: storage, configurable: true });
  // zustand's default persist storage reads window.localStorage
  Object.defineProperty(globalThis, "window", { value: globalThis, configurable: true });
}

const { useCart, cartCount, cartSubtotal } = await import("@/lib/cart-store");

const line = (variantId: string, priceTzs: number): Omit<CartLine, "quantity"> => ({
  variantId,
  slug: `p-${variantId}`,
  nameEn: "Honey",
  nameSw: "Asali",
  label: "500g",
  priceTzs,
  image: null,
  jarColor: "#E0A100",
});

const cart = () => useCart.getState();

describe("cart store", () => {
  beforeEach(() => cart().clear());

  it("adds a new line with quantity 1 by default", () => {
    cart().add(line("a", 12000));
    expect(cart().lines).toHaveLength(1);
    expect(cart().lines[0].quantity).toBe(1);
  });

  it("merges repeat adds of the same variant and caps at 50", () => {
    cart().add(line("a", 12000), 30);
    cart().add(line("a", 12000), 30);
    expect(cart().lines).toHaveLength(1);
    expect(cart().lines[0].quantity).toBe(50);
  });

  it("refreshes display data when re-adding a variant", () => {
    cart().add(line("a", 12000));
    cart().add(line("a", 13000));
    expect(cart().lines[0].priceTzs).toBe(13000);
    expect(cart().lines[0].quantity).toBe(2);
  });

  it("setQuantity clamps to 50 and removes the line at 0", () => {
    cart().add(line("a", 1000));
    cart().setQuantity("a", 99);
    expect(cart().lines[0].quantity).toBe(50);
    cart().setQuantity("a", 0);
    expect(cart().lines).toHaveLength(0);
  });

  it("remove and clear", () => {
    cart().add(line("a", 1000));
    cart().add(line("b", 2000));
    cart().remove("a");
    expect(cart().lines.map((l) => l.variantId)).toEqual(["b"]);
    cart().clear();
    expect(cart().lines).toEqual([]);
  });

  it("persists to localStorage", () => {
    cart().add(line("a", 1000), 3);
    expect(localStorage.getItem("asali-cart")).toContain('"quantity":3');
  });
});

describe("cart totals", () => {
  const lines: CartLine[] = [
    { ...line("a", 12000), quantity: 2 },
    { ...line("b", 25000), quantity: 1 },
  ];

  it("counts items", () => expect(cartCount(lines)).toBe(3));
  it("sums the subtotal in whole shillings", () => expect(cartSubtotal(lines)).toBe(49000));
  it("handles an empty cart", () => {
    expect(cartCount([])).toBe(0);
    expect(cartSubtotal([])).toBe(0);
  });
});
