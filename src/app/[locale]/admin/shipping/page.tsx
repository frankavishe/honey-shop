import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { requireAdminPage } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { TZ_REGIONS } from "@/lib/site";
import { deleteShippingZone } from "@/app/actions/admin/settings";
import { Card, PageTitle } from "@/components/admin/parts";
import { ShippingZoneForm } from "@/components/admin/ShippingZoneForm";
import { ConfirmDelete } from "@/components/admin/ui";

export default async function AdminShipping({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireAdminPage(locale, "/admin/shipping");
  const t = await getTranslations("admin");
  const zones = await db.shippingZone.findMany({ orderBy: [{ isDefault: "asc" }, { feeTzs: "asc" }] });
  const takenBy: Record<string, string> = {};
  for (const z of zones) for (const r of z.regions) takenBy[r] = z.id;
  const unassigned = TZ_REGIONS.filter((r) => !takenBy[r]);

  return (
    <div className="space-y-6">
      <PageTitle>{t("shipping.title")}</PageTitle>
      <p className="max-w-2xl text-bark">{t("shipping.intro")}</p>
      {unassigned.length > 0 && (
        <p className="rounded-xl bg-comb p-3 text-sm">{t("shipping.unassigned", { regions: unassigned.join(", ") })}</p>
      )}
      {zones.map((z) => (
        <Card key={`${z.id}-${z.regions.join()}-${z.feeTzs}-${z.isDefault}`}>
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl">
              {z.name} <span className="text-base text-bark">· {formatTZS(z.feeTzs, locale)}</span>
            </h2>
            <ConfirmDelete action={deleteShippingZone} id={z.id} />
          </div>
          <ShippingZoneForm zone={z} takenBy={takenBy} />
        </Card>
      ))}
      <Card title={t("shipping.add")} key={`new-${zones.length}`}>
        <ShippingZoneForm zone={{ name: "", regions: [], feeTzs: 0, isDefault: zones.length === 0 }} takenBy={takenBy} />
      </Card>
    </div>
  );
}
