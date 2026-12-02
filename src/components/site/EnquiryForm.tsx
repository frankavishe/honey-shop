"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";

export function EnquiryForm({ type }: { type: "CONTACT" | "WHOLESALE" }) {
  const t = useTranslations("contact");
  const tw = useTranslations("wholesale");
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, null);

  if (state?.ok) {
    return <p role="status" className="rounded-2xl bg-comb p-6 text-lg font-semibold">{t("sent")}</p>;
  }
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="type" value={type} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
      <div>
        <label className="label" htmlFor="name">{t("name")}</label>
        <input id="name" name="name" className="field" required minLength={2} autoComplete="name" />
      </div>
      {type === "WHOLESALE" && (
        <div>
          <label className="label" htmlFor="company">{tw("company")}</label>
          <input id="company" name="company" className="field" autoComplete="organization" />
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="email">{t("email")}</label>
          <input id="email" name="email" type="email" className="field" autoComplete="email" />
        </div>
        <div>
          <label className="label" htmlFor="phone">{t("phone")}</label>
          <input id="phone" name="phone" type="tel" className="field" autoComplete="tel" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="message">{t("message")}</label>
        <textarea id="message" name="message" rows={5} className="field" required minLength={5} />
      </div>
      {state?.error && <p role="alert" className="text-sm text-red-700">{t("error")}</p>}
      <button className="btn btn-primary" disabled={pending}>{t("send")}</button>
    </form>
  );
}
