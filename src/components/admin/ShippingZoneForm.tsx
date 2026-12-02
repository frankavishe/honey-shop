"use client";

import { useTranslations } from "next-intl";
import { saveShippingZone } from "@/app/actions/admin/settings";
import { TZ_REGIONS } from "@/lib/site";
import { FormMessage, useAdminForm } from "./ui";

type Zone = { id?: string; name: string; regions: string[]; feeTzs: number; isDefault: boolean };

export function ShippingZoneForm({ zone, takenBy }: { zone: Zone; takenBy: Record<string, string> }) {
  const t = useTranslations("admin");
  const [state, onSubmit, pending] = useAdminForm(saveShippingZone);
  const uid = zone.id ?? "new";

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {zone.id && <input type="hidden" name="id" value={zone.id} />}
      <div className="grid gap-4 sm:grid-cols-[2fr_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor={`name-${uid}`}>{t("shipping.name")}</label>
          <input id={`name-${uid}`} name="name" defaultValue={zone.name} required minLength={2} className="field" />
        </div>
        <div>
          <label className="label" htmlFor={`fee-${uid}`}>{t("shipping.fee")}</label>
          <input id={`fee-${uid}`} name="feeTzs" type="number" min={0} step={1} defaultValue={zone.feeTzs} required className="field tabular-nums" />
        </div>
        <label className="inline-flex items-center gap-2 pb-3 font-medium">
          <input type="checkbox" name="isDefault" defaultChecked={zone.isDefault} className="h-4 w-4 accent-leaf" />
          {t("shipping.default")}
        </label>
      </div>
      <fieldset>
        <legend className="label">{t("shipping.regions")}</legend>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-3 lg:grid-cols-4">
          {TZ_REGIONS.map((r) => {
            const other = takenBy[r] && takenBy[r] !== zone.id ? takenBy[r] : null;
            return (
              <label key={r} className="inline-flex items-center gap-2">
                <input type="checkbox" name="regions" value={r} defaultChecked={zone.regions.includes(r)} className="accent-leaf" />
                <span className={other ? "text-bark/60" : ""}>{r}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="flex items-center gap-4">
        <button className="btn btn-primary !py-2" disabled={pending}>{zone.id ? t("common.save") : t("shipping.add")}</button>
        <FormMessage state={state} />
      </div>
    </form>
  );
}
