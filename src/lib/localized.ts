export type Locale = "en" | "sw";

/** Pick the Kiswahili or English field, falling back to English if the Kiswahili text is empty. */
export function localized<T extends Record<string, unknown>>(
  record: T,
  field: string,
  locale: string,
): string {
  const en = record[`${field}En`];
  const sw = record[`${field}Sw`];
  if (locale === "sw" && typeof sw === "string" && sw.trim()) return sw;
  return typeof en === "string" ? en : "";
}
