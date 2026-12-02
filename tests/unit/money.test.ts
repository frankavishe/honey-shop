import { describe, expect, it } from "vitest";
import { formatTZS } from "@/lib/money";

describe("formatTZS", () => {
  it("formats integers with grouping and no decimals", () => {
    expect(formatTZS(15000)).toBe("TSh 15,000");
    expect(formatTZS(0)).toBe("TSh 0");
  });
  it("rejects non-integer amounts", () => {
    expect(() => formatTZS(10.5)).toThrow();
  });
  it("supports Kiswahili locale", () => {
    expect(formatTZS(1234567, "sw")).toMatch(/^TSh 1.234.567$|^TSh 1,234,567$/);
  });
});
