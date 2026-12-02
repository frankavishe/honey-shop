/**
 * Normalize a Tanzanian mobile number to the 2557XXXXXXXX / 2556XXXXXXXX format AzamPay expects.
 * Accepts 07XXXXXXXX, 06XXXXXXXX, +255..., 255..., with spaces or dashes.
 */
export function normalizeTzPhone(input: string): string | null {
  const digits = input.replace(/[\s\-()]/g, "").replace(/^\+/, "");
  let local: string;
  if (/^255[67]\d{8}$/.test(digits)) local = digits.slice(3);
  else if (/^0[67]\d{8}$/.test(digits)) local = digits.slice(1);
  else if (/^[67]\d{8}$/.test(digits)) local = digits;
  else return null;
  return `255${local}`;
}
