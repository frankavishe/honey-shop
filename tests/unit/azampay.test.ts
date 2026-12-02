import { describe, expect, it, vi } from "vitest";
import { createAzamPayClient, AzamPayError } from "@/lib/azampay";

const config = {
  appName: "app", clientId: "id", clientSecret: "secret", apiKey: "key",
  authUrl: "https://auth.test", apiUrl: "https://api.test",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("AzamPay client", () => {
  it("gets a token once and sends an MNO checkout", async () => {
    const fetchMock = vi.fn(async (url: string | URL | Request) => {
      const u = String(url);
      if (u.endsWith("/AppRegistration/GenerateToken"))
        return json({ data: { accessToken: "tok", expire: new Date(Date.now() + 3600_000).toISOString() } });
      return json({ success: true, transactionId: "T1", message: "sent" });
    });
    const client = createAzamPayClient(config, fetchMock as unknown as typeof fetch);
    await client.mnoCheckout({ accountNumber: "255712345678", amount: 61000, externalId: "E1", provider: "Mpesa" });
    await client.mnoCheckout({ accountNumber: "255712345678", amount: 61000, externalId: "E2", provider: "Airtel" });

    const authCalls = fetchMock.mock.calls.filter(([u]) => String(u).includes("GenerateToken"));
    expect(authCalls).toHaveLength(1);
    const [, init] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok");
    expect((init.headers as Record<string, string>)["X-API-Key"]).toBe("key");
    expect(JSON.parse(init.body as string)).toEqual({
      accountNumber: "255712345678", amount: "61000", currency: "TZS", externalId: "E1", provider: "Mpesa",
    });
  });

  it("throws AzamPayError on failed checkout", async () => {
    const fetchMock = vi.fn(async (url: string | URL | Request) =>
      String(url).includes("GenerateToken")
        ? json({ data: { accessToken: "tok" } })
        : json({ success: false, message: "Invalid number" }, 400),
    );
    const client = createAzamPayClient(config, fetchMock as unknown as typeof fetch);
    await expect(
      client.mnoCheckout({ accountNumber: "1", amount: 1, externalId: "E", provider: "Mpesa" }),
    ).rejects.toBeInstanceOf(AzamPayError);
  });
});
