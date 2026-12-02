import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import sw from "../../messages/sw.json";

const keys = (o: object, p = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? keys(v, `${p}${k}.`) : [`${p}${k}`]));

describe("translations (constitution II)", () => {
  it("en and sw have identical keys", () => {
    expect(keys(sw).sort()).toEqual(keys(en).sort());
  });
  it("no empty strings", () => {
    for (const m of [en, sw]) {
      const flat = JSON.stringify(m);
      expect(flat).not.toMatch(/:""/);
    }
  });
});
