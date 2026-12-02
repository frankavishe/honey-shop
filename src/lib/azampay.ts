/** AzamPay mobile-money client. See specs/001-honey-store-v1/contracts/azampay.md */

export type AzamPayConfig = {
  appName: string;
  clientId: string;
  clientSecret: string;
  apiKey: string;
  authUrl: string;
  apiUrl: string;
};

export function azamPayConfigFromEnv(): AzamPayConfig {
  const env = process.env;
  return {
    appName: env.AZAMPAY_APP_NAME ?? "",
    clientId: env.AZAMPAY_CLIENT_ID ?? "",
    clientSecret: env.AZAMPAY_CLIENT_SECRET ?? "",
    apiKey: env.AZAMPAY_API_KEY ?? "",
    authUrl: env.AZAMPAY_AUTH_URL ?? "https://authenticator-sandbox.azampay.co.tz",
    apiUrl: env.AZAMPAY_API_URL ?? "https://sandbox.azampay.co.tz",
  };
}

export const isAzamPayMock = () => process.env.AZAMPAY_MOCK === "true";

type TokenCache = { token: string; expiresAt: number } | null;

export class AzamPayError extends Error {}

export function createAzamPayClient(config: AzamPayConfig, fetchImpl: typeof fetch = fetch) {
  let cache: TokenCache = null;

  async function getToken(): Promise<string> {
    if (cache && cache.expiresAt > Date.now() + 60_000) return cache.token;
    const res = await fetchImpl(`${config.authUrl}/AppRegistration/GenerateToken`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        appName: config.appName,
        clientId: config.clientId,
        clientSecret: config.clientSecret,
      }),
    });
    const json = (await res.json().catch(() => null)) as
      | { data?: { accessToken?: string; expire?: string }; message?: string }
      | null;
    const token = json?.data?.accessToken;
    if (!res.ok || !token) throw new AzamPayError(`AzamPay auth failed: ${json?.message ?? res.status}`);
    const parsed = json?.data?.expire ? Date.parse(json.data.expire) : NaN;
    cache = { token, expiresAt: Number.isFinite(parsed) ? parsed : Date.now() + 30 * 60_000 };
    return token;
  }

  async function mnoCheckout(input: {
    accountNumber: string;
    amount: number;
    externalId: string;
    provider: string;
  }): Promise<{ transactionId: string | null; message: string }> {
    const token = await getToken();
    const res = await fetchImpl(`${config.apiUrl}/azampay/mno/checkout`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-API-Key": config.apiKey,
      },
      body: JSON.stringify({
        accountNumber: input.accountNumber,
        amount: String(input.amount),
        currency: "TZS",
        externalId: input.externalId,
        provider: input.provider,
      }),
    });
    const json = (await res.json().catch(() => null)) as
      | { success?: boolean; transactionId?: string; message?: string }
      | null;
    if (!res.ok || json?.success === false) {
      throw new AzamPayError(`AzamPay checkout failed: ${json?.message ?? res.status}`);
    }
    return { transactionId: json?.transactionId ?? null, message: json?.message ?? "" };
  }

  return { getToken, mnoCheckout };
}

let client: ReturnType<typeof createAzamPayClient> | null = null;
export function azamPay() {
  client ??= createAzamPayClient(azamPayConfigFromEnv());
  return client;
}
