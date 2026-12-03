import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { db } from "@/lib/db";
import { getUser } from "@/lib/guards";
import { formatTZS } from "@/lib/money";
import { ProfileForm } from "@/components/site/ProfileForm";
import { doSignOut } from "@/app/actions/account";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "account" });
  return { title: t("title"), robots: { index: false } };
}

export default async function AccountPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const user = await getUser();
  if (!user) redirect(`/${locale}/signin?callbackUrl=/${locale}/account`);
  const t = await getTranslations("account");
  const ts = await getTranslations("orderStatus");

  const [profile, address] = await Promise.all([
    db.user.findUnique({ where: { id: user.id } }),
    db.address.findFirst({ where: { userId: user.id } }),
  ]);
  // guest orders with the same email count as the customer's (spec US4)
  const orders = await db.order.findMany({
    where: { OR: [{ userId: user.id }, ...(profile?.email ? [{ email: profile.email }] : [])] },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-4xl">{t("title")}</h1>
        <form action={doSignOut.bind(null, locale)}>
          <button className="text-sm font-semibold text-amber underline">{t("signOut")}</button>
        </form>
      </div>
      <p className="mt-1 text-bark">{profile?.email}</p>

      <section className="mt-10">
        <h2 className="text-2xl">{t("orders")}</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-bark">{t("noOrders")}</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-bark">
                <tr>
                  <th className="py-2 pr-4 font-semibold">{t("order")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("date")}</th>
                  <th className="py-2 pr-4 font-semibold">{t("status")}</th>
                  <th className="py-2 text-right font-semibold">{t("total")}</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-b border-line">
                    <td className="py-3 pr-4"><Link href={`/checkout/status/${o.id}`} className="font-semibold underline">{o.number}</Link></td>
                    <td className="py-3 pr-4">{o.createdAt.toLocaleDateString(locale === "sw" ? "sw-TZ" : "en-GB")}</td>
                    <td className="py-3 pr-4">{ts(o.status)}</td>
                    <td className="py-3 text-right">{formatTZS(o.totalTzs, locale)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="mt-14 max-w-2xl">
        <h2 className="text-2xl">{t("profile")}</h2>
        <ProfileForm
          defaults={{
            name: profile?.name ?? address?.fullName ?? "",
            phone: profile?.phone ?? address?.phone ?? "",
            locale: profile?.locale ?? locale,
            region: address?.region ?? "",
            district: address?.district ?? "",
            street: address?.street ?? "",
          }}
        />
      </section>
    </div>
  );
}
