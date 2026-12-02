import { describe, expect, it, vi } from "vitest";
import { isRetryable, retryDelayMs, sendWithRetry, MAX_ATTEMPTS, type SendResult } from "@/lib/email-retry";

const ok: SendResult = { error: null, headers: {} };
const err = (statusCode: number | null, name = "application_error", headers: Record<string, string> = {}): SendResult => ({
  error: { name, message: "x", statusCode },
  headers,
});
const noSleep = vi.fn(async () => {});

describe("isRetryable", () => {
  it("retries 5xx, 429 and network failures", () => {
    expect(isRetryable({ name: "internal_server_error", message: "", statusCode: 500 })).toBe(true);
    expect(isRetryable({ name: "rate_limit_exceeded", message: "", statusCode: 429 })).toBe(true);
    expect(isRetryable({ name: "application_error", message: "", statusCode: null })).toBe(true);
  });
  it("does not retry other 4xx or local validation errors", () => {
    expect(isRetryable({ name: "validation_error", message: "", statusCode: 422 })).toBe(false);
    expect(isRetryable({ name: "invalid_api_key", message: "", statusCode: 403 })).toBe(false);
    expect(isRetryable({ name: "missing_required_field", message: "", statusCode: null })).toBe(false);
  });
});

describe("retryDelayMs", () => {
  it("honours retry-after seconds", () => {
    expect(retryDelayMs(1, { "retry-after": "2" })).toBe(2000);
  });
  it("backs off exponentially without retry-after", () => {
    expect(retryDelayMs(1, null, () => 0)).toBe(500);
    expect(retryDelayMs(3, null, () => 0)).toBe(2000);
  });
});

describe("sendWithRetry", () => {
  it("retries a 500 then succeeds", async () => {
    const send = vi.fn<() => Promise<SendResult>>().mockResolvedValueOnce(err(500)).mockResolvedValueOnce(ok);
    expect(await sendWithRetry(send, noSleep)).toBeNull();
    expect(send).toHaveBeenCalledTimes(2);
  });
  it("retries a 429 using retry-after", async () => {
    const sleep = vi.fn(async () => {});
    const send = vi.fn<() => Promise<SendResult>>().mockResolvedValueOnce(err(429, "rate_limit_exceeded", { "retry-after": "1" })).mockResolvedValueOnce(ok);
    expect(await sendWithRetry(send, sleep)).toBeNull();
    expect(sleep).toHaveBeenCalledWith(1000);
  });
  it("does not retry a 422", async () => {
    const send = vi.fn<() => Promise<SendResult>>().mockResolvedValue(err(422, "validation_error"));
    expect((await sendWithRetry(send, noSleep))?.statusCode).toBe(422);
    expect(send).toHaveBeenCalledTimes(1);
  });
  it("gives up after MAX_ATTEMPTS and never throws", async () => {
    const send = vi.fn<() => Promise<SendResult>>().mockRejectedValue(new Error("ECONNRESET"));
    const result = await sendWithRetry(send, noSleep);
    expect(result?.message).toBe("ECONNRESET");
    expect(send).toHaveBeenCalledTimes(MAX_ATTEMPTS);
  });
});
