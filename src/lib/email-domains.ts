// Reserved, never-deliverable domains (RFC 2606 / RFC 6761). Resend rejects them with a 422,
// so mail to them (e.g. the seeded admin@example.com) is logged instead of sent.
const RESERVED_DOMAINS = new Set(["example.com", "example.net", "example.org"]);
const RESERVED_TLDS = ["example", "test", "invalid", "localhost"];

export function isUndeliverableTestAddress(to: string): boolean {
  const domain = to.trim().toLowerCase().split("@").pop()?.replace(/\.$/, "") ?? "";
  if (!domain) return false;
  if (RESERVED_DOMAINS.has(domain)) return true;
  if ([...RESERVED_DOMAINS].some((d) => domain.endsWith(`.${d}`))) return true;
  const tld = domain.split(".").pop() ?? "";
  return RESERVED_TLDS.includes(tld);
}
