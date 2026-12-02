// Plain helpers shared by admin server actions (no "use server": not callable from the client).

export type AdminFormState = { ok: boolean; error?: string } | null;

export function adminLocale(formData: FormData): "en" | "sw" {
  return formData.get("locale") === "sw" ? "sw" : "en";
}

export function parseJson(value: FormDataEntryValue | null): unknown {
  try {
    return JSON.parse(String(value ?? ""));
  } catch {
    return undefined;
  }
}
