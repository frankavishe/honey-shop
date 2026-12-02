import { describe, expect, it } from "vitest";
import { callbackReference, callbackSchema, decideCallback } from "@/lib/payments";

const payload = (over: Record<string, unknown> = {}) =>
  callbackSchema.parse({
    msisdn: "255712345678",
    amount: "61000",
    message: "ok",
    utilityref: "ASL-261202-AAAAA-1",
    operator: "Mpesa",
    reference: "MP123",
    transactionstatus: "success",
    ...over,
  });

describe("decideCallback", () => {
  const pending = { status: "INITIATED" as const, amountTzs: 61000 };

  it("marks success when amount matches", () => {
    expect(decideCallback(pending, payload())).toEqual({ action: "markSuccess" });
  });
  it("is idempotent for already-final payments", () => {
    expect(decideCallback({ ...pending, status: "SUCCESS" }, payload())).toMatchObject({ action: "ignore" });
    expect(decideCallback({ ...pending, status: "FAILED" }, payload())).toMatchObject({ action: "ignore" });
  });
  it("rejects amount mismatch", () => {
    expect(decideCallback(pending, payload({ amount: "100" }))).toMatchObject({ action: "reject" });
  });
  it("marks failure for non-success statuses", () => {
    expect(decideCallback(pending, payload({ transactionstatus: "failure" }))).toEqual({ action: "markFailed" });
  });
  it("reads reference from utilityref or externalreference", () => {
    expect(callbackReference(payload())).toBe("ASL-261202-AAAAA-1");
    expect(callbackReference(payload({ utilityref: null, externalreference: "X-2" }))).toBe("X-2");
  });
});
