import { describe, expect, it } from "vitest";
import { normalizeTzPhone } from "@/lib/phone";

describe("normalizeTzPhone", () => {
  it.each([
    ["0712345678", "255712345678"],
    ["+255 712 345 678", "255712345678"],
    ["255612345678", "255612345678"],
    ["712-345-678", "255712345678"],
  ])("%s → %s", (input, out) => expect(normalizeTzPhone(input)).toBe(out));

  it.each(["12345", "0812345678", "2557123456789", "abc"])("rejects %s", (input) =>
    expect(normalizeTzPhone(input)).toBeNull(),
  );
});
