import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { db } from "@/lib/db";
import { getUser } from "@/lib/guards";
import { CheckoutForm } from "@/components/shop/CheckoutForm";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "checkout" });
  return { title: t("title"), robots: { index: false } };
}

export default async function CheckoutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("checkout");
  const user = await getUser();
  const [zones, address, profile] = await Promise.all([
    db.shippingZone.findMany({ select: { regions: true, feeTzs: true, isDefault: true } }),
    user ? db.address.findFirst({ where: { userId: user.id } }) : null,
    user ? db.user.findUnique({ where: { id: user.id }, select: { email: true, name: true, phone: true } }) : null,
  ]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-4xl">{t("title")}</h1>
      <CheckoutForm
        zones={zones}
        defaults={{
          fullName: address?.fullName ?? profile?.name ?? "",
          email: profile?.email ?? "",
          phone: address?.phone ?? profile?.phone ?? "",
          region: address?.region ?? "",
          district: address?.district ?? "",
          street: address?.street ?? "",
        }}
      />
    </div>
  );
}
