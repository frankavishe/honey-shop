"use client";

import { useEffect, useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter, Link } from "@/i18n/navigation";
import { cartSubtotal, useCart } from "@/lib/cart-store";
import { formatTZS } from "@/lib/money";
import { shippingFeeFor, type PricingZone } from "@/lib/pricing";
import { MNO_PROVIDERS, TZ_REGIONS } from "@/lib/site";
import { placeOrder } from "@/app/actions/checkout";

type Defaults = { fullName: string; email: string; phone: string; region: string; district: string; street: string };

export function CheckoutForm({ zones, defaults }: { zones: PricingZone[]; defaults: Defaults }) {
  const t = useTranslations("checkout");
  const tc = useTranslations("cart");
  const locale = useLocale();
  const router = useRouter();
  const { lines, clear } = useCart();
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const [form, setForm] = useState({ ...defaults, notes: "", provider: "Mpesa", payPhone: defaults.phone });
  const [payPhoneTouched, setPayPhoneTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, startTransition] = useTransition();

  if (!mounted) return <div className="mt-10 h-96" />;
  if (lines.length === 0) {
    return (
      <div className="mt-10">
        <p className="text-bark">{tc("empty")}</p>
        <Link href="/shop" className="btn btn-primary mt-6">{tc("continue")}</Link>
      </div>
    );
  }

  const subtotal = cartSubtotal(lines);
  const shipping = form.region ? shippingFeeFor(form.region, zones) : 0;
  const total = subtotal + shipping;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const value = e.target.value;
    setForm((f) => ({ ...f, [k]: value, ...(k === "phone" && !payPhoneTouched ? { payPhone: value } : {}) }));
    if (k === "payPhone") setPayPhoneTouched(true);
  };

  const fieldProps = (k: keyof typeof form) => ({
    id: k,
    name: k,
    value: form[k],
    onChange: set(k),
    "aria-invalid": fieldErrors[k] ? true : undefined,
    "aria-describedby": fieldErrors[k] ? `${k}-error` : undefined,
    className: `field ${fieldErrors[k] ? "border-red-600" : ""}`,
  });

  const fieldError = (k: string) =>
    fieldErrors[k] ? (
      <p id={`${k}-error`} className="mt-1 text-sm text-red-700">
        {fieldErrors[k] === "invalidPhone" ? t("errors.invalidPhone") : t("errors.invalid")}
      </p>
    ) : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});
    startTransition(async () => {
      const res = await placeOrder({
        ...form,
        locale: locale as "en" | "sw",
        items: lines.map((l) => ({ variantId: l.variantId, quantity: l.quantity })),
      });
      if (res.ok) {
        clear();
        router.push(`/checkout/status/${res.orderId}`);
        return;
      }
      if (res.fields) setFieldErrors(res.fields);
      if (res.orderId) {
        clear();
        router.push(`/checkout/status/${res.orderId}?failed=1`);
        return;
      }
      setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
      <div className="space-y-10">
        <fieldset className="space-y-4">
          <legend className="font-display text-2xl">{t("contact")}</legend>
          <div>
            <label className="label" htmlFor="fullName">{t("fullName")}</label>
            <input {...fieldProps("fullName")} autoComplete="name" required />
            {fieldError("fullName")}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="email">{t("email")}</label>
              <input {...fieldProps("email")} type="email" autoComplete="email" required />
              {fieldError("email")}
            </div>
            <div>
              <label className="label" htmlFor="phone">{t("phone")}</label>
              <input {...fieldProps("phone")} type="tel" inputMode="tel" autoComplete="tel" placeholder="0712 345 678" required />
              {fieldError("phone")}
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-2xl">{t("delivery")}</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="region">{t("region")}</label>
              <select {...fieldProps("region")} required>
                <option value="">{t("selectRegion")}</option>
                {TZ_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {fieldError("region")}
            </div>
            <div>
              <label className="label" htmlFor="district">{t("district")}</label>
              <input {...fieldProps("district")} required />
              {fieldError("district")}
            </div>
          </div>
          <div>
            <label className="label" htmlFor="street">{t("street")}</label>
            <input {...fieldProps("street")} autoComplete="street-address" required />
            {fieldError("street")}
          </div>
          <div>
            <label className="label" htmlFor="notes">{t("notes")}</label>
            <textarea {...fieldProps("notes")} rows={2} />
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="font-display text-2xl">{t("payment")}</legend>
          <div role="radiogroup" aria-label={t("network")} className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {MNO_PROVIDERS.map((p) => (
              <label
                key={p.id}
                className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-line px-3 py-3 text-center text-sm font-semibold has-[:checked]:border-propolis has-[:checked]:bg-honey has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-leaf"
              >
                <input type="radio" name="provider" value={p.id} checked={form.provider === p.id} onChange={set("provider")} className="sr-only" />
                {p.label}
              </label>
            ))}
          </div>
          <div>
            <label className="label" htmlFor="payPhone">{t("payPhone")}</label>
            <input {...fieldProps("payPhone")} type="tel" inputMode="tel" placeholder="0712 345 678" required />
            <p className="mt-1 text-sm text-bark">{t("payPhoneHint")}</p>
            {fieldError("payPhone")}
          </div>
        </fieldset>
      </div>

      <aside className="h-fit rounded-3xl bg-comb p-6 lg:sticky lg:top-24">
        <h2 className="font-display text-2xl">{t("summary")}</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {lines.map((l) => (
            <li key={l.variantId} className="flex justify-between gap-3">
              <span>{locale === "sw" ? l.nameSw : l.nameEn} ({l.label}) × {l.quantity}</span>
              <span className="shrink-0">{formatTZS(l.priceTzs * l.quantity, locale)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4">
          <div className="flex justify-between"><dt>{t("subtotal")}</dt><dd>{formatTZS(subtotal, locale)}</dd></div>
          <div className="flex justify-between"><dt>{t("deliveryFee")}</dt><dd>{form.region ? formatTZS(shipping, locale) : "—"}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-bold"><dt>{t("total")}</dt><dd>{formatTZS(total, locale)}</dd></div>
        </dl>
        {error && (
          <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {t(`errors.${error}` as "errors.unknown")}
          </p>
        )}
        <button type="submit" className="btn btn-primary mt-6 w-full" disabled={pending}>
          {pending ? t("paying") : t("pay", { amount: formatTZS(total, locale) })}
        </button>
      </aside>
    </form>
  );
}
