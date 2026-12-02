"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { saveProfile } from "@/app/actions/account";
import { TZ_REGIONS } from "@/lib/site";

type D = { name: string; phone: string; locale: string; region: string; district: string; street: string };

export function ProfileForm({ defaults }: { defaults: D }) {
  const t = useTranslations("account");
  const tc = useTranslations("checkout");
  const [state, action, pending] = useActionState(saveProfile, null);
  return (
    <form action={action} className="mt-4 space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">{tc("fullName")}</label>
          <input id="name" name="name" defaultValue={defaults.name} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="phone">{tc("phone")}</label>
          <input id="phone" name="phone" type="tel" defaultValue={defaults.phone} className="field" required />
        </div>
        <div>
          <label className="label" htmlFor="region">{tc("region")}</label>
          <select id="region" name="region" defaultValue={defaults.region} className="field" required>
            <option value="">{tc("selectRegion")}</option>
            {TZ_REGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="district">{tc("district")}</label>
          <input id="district" name="district" defaultValue={defaults.district} className="field" required />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="street">{tc("street")}</label>
        <input id="street" name="street" defaultValue={defaults.street} className="field" required />
      </div>
      <div>
        <label className="label" htmlFor="locale">{t("preferredLanguage")}</label>
        <select id="locale" name="locale" defaultValue={defaults.locale} className="field sm:w-60">
          <option value="en">English</option>
          <option value="sw">Kiswahili</option>
        </select>
      </div>
      {state && (
        <p role="status" className={state.ok ? "font-semibold text-leaf" : "text-red-700"}>
          {state.ok ? t("saved") : tc("errors.invalid")}
        </p>
      )}
      <button className="btn btn-primary" disabled={pending}>{t("save")}</button>
    </form>
  );
}
