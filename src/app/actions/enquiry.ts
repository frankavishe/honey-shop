"use server";

import { enquirySchema } from "@/lib/validators";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export type EnquiryState = { ok: boolean; error?: string } | null;

export async function submitEnquiry(_prev: EnquiryState, formData: FormData): Promise<EnquiryState> {
  // honeypot
  if (formData.get("website")) return { ok: true };
  const parsed = enquirySchema.safeParse({
    type: formData.get("type"),
    name: formData.get("name"),
    email: formData.get("email") ?? "",
    phone: formData.get("phone") ?? "",
    company: formData.get("company") ?? "",
    message: formData.get("message"),
  });
  if (!parsed.success) return { ok: false, error: "invalid" };
  const e = await db.enquiry.create({
    data: { ...parsed.data, email: parsed.data.email || null, phone: parsed.data.phone || null, company: parsed.data.company || null },
  });
  const to = process.env.ADMIN_NOTIFY_EMAIL;
  if (to) {
    const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
    await sendEmail(to, `New ${e.type.toLowerCase()} enquiry from ${e.name}`, `<p>${esc(e.message)}</p><p>${esc(e.email ?? "")} ${esc(e.phone ?? "")} ${esc(e.company ?? "")}</p>`, { idempotencyKey: `enquiry-notify/${e.id}` });
  }
  return { ok: true };
}
