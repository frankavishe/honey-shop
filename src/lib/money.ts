/** All amounts are integer TZS (constitution principle I). */
export function formatTZS(amount: number, locale: string = "en"): string {
  if (!Number.isInteger(amount)) throw new Error(`TZS amount must be an integer, got ${amount}`);
  const formatted = new Intl.NumberFormat(locale === "sw" ? "sw-TZ" : "en-TZ", {
    maximumFractionDigits: 0,
  }).format(amount);
  return `TSh ${formatted}`;
}
