import { describe, expect, it } from "vitest";
import { isUndeliverableTestAddress } from "@/lib/email-domains";

describe("isUndeliverableTestAddress", () => {
  it("flags reserved example domains and subdomains", () => {
    expect(isUndeliverableTestAddress("admin@example.com")).toBe(true);
    expect(isUndeliverableTestAddress("a@EXAMPLE.org")).toBe(true);
    expect(isUndeliverableTestAddress("a@mail.example.net")).toBe(true);
  });
  it("flags reserved top-level domains", () => {
    expect(isUndeliverableTestAddress("a@shop.test")).toBe(true);
    expect(isUndeliverableTestAddress("a@foo.invalid")).toBe(true);
    expect(isUndeliverableTestAddress("a@app.localhost")).toBe(true);
    expect(isUndeliverableTestAddress("a@corp.example")).toBe(true);
  });
  it("lets real addresses through", () => {
    expect(isUndeliverableTestAddress("hello@asali.co.tz")).toBe(false);
    expect(isUndeliverableTestAddress("a@notexample.com")).toBe(false);
    expect(isUndeliverableTestAddress("delivered@resend.dev")).toBe(false);
    expect(isUndeliverableTestAddress("a@gmail.com")).toBe(false);
  });
});
