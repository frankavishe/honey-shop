// Pure retry policy for Resend sends (no SDK / server-only imports, so it is unit-testable).

export type SendError = { name: string; message: string; statusCode: number | null };
export type SendResult = { error: SendError | null; headers: Record<string, string> | null };

export const MAX_ATTEMPTS = 3;
const BASE_DELAY_MS = 500;
const MAX_DELAY_MS = 10_000;

/** Retry network failures, 429 and 5xx. Never retry other 4xx (validation, auth, quota...). */
export function isRetryable(error: SendError): boolean {
  if (error.statusCode === null) return error.name === "application_error"; // SDK reports fetch failures this way
  return error.statusCode === 429 || error.statusCode >= 500;
}

export function retryDelayMs(attempt: number, headers: Record<string, string> | null, random = Math.random): number {
  const retryAfter = Number(headers?.["retry-after"]);
  if (Number.isFinite(retryAfter) && retryAfter >= 0) return Math.min(retryAfter * 1000, MAX_DELAY_MS);
  const backoff = BASE_DELAY_MS * 2 ** (attempt - 1);
  return Math.min(backoff + random() * backoff * 0.5, MAX_DELAY_MS);
}

/** Runs `send` with retries; never throws. Returns the last error, or null on success. */
export async function sendWithRetry(
  send: () => Promise<SendResult>,
  sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<SendError | null> {
  let lastError: SendError | null = null;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    let headers: Record<string, string> | null = null;
    try {
      const res = await send();
      if (!res.error) return null;
      lastError = res.error;
      headers = res.headers;
    } catch (err) {
      lastError = { name: "application_error", message: err instanceof Error ? err.message : String(err), statusCode: null };
    }
    if (!isRetryable(lastError) || attempt === MAX_ATTEMPTS) break;
    await sleep(retryDelayMs(attempt, headers));
  }
  return lastError;
}
