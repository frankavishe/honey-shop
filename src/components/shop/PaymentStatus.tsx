"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MNO_PROVIDERS } from "@/lib/site";
import { retryPayment } from "@/app/actions/checkout";

const POLL_MS = 3000;
const TIMEOUT_MS = 120_000;

export function PaymentStatus(props: {
  orderId: string;
  initialStatus: string;
  initialPayment: string | null;
  phone: string;
  amount: string;
  email: string;
  provider: string;
}) {
  const t = useTranslations("status");
  const tc = useTranslations("checkout");
  const [status, setStatus] = useState(props.initialStatus);
  const [payment, setPayment] = useState(props.initialPayment);
  const [timedOut, setTimedOut] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [provider, setProvider] = useState(props.provider);
  const [phone, setPhone] = useState("");
  const [retryError, setRetryError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const started = useRef(0);

  const waiting = status === "PENDING" && payment !== "FAILED" && !timedOut;

  useEffect(() => {
    if (!waiting) return;
    started.current = Date.now();
    const id = setInterval(async () => {
      if (Date.now() - started.current > TIMEOUT_MS) {
        setTimedOut(true);
        return;
      }
      const res = await fetch(`/api/orders/${props.orderId}/status`, { cache: "no-store" }).catch(() => null);
      if (!res?.ok) return;
      const data = (await res.json()) as { status: string; payment: string | null };
      setStatus(data.status);
      setPayment(data.payment);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [waiting, props.orderId, retryKey]);

  function retry(e: React.FormEvent) {
    e.preventDefault();
    setRetryError(null);
    startTransition(async () => {
      const res = await retryPayment({ orderId: props.orderId, provider, phone });
      if (!res.ok) {
        setRetryError(res.error === "invalidPhone" ? tc("errors.invalidPhone") : tc("errors.paymentFailed"));
        return;
      }
      setPayment("INITIATED");
      setTimedOut(false);
      setRetryKey((k) => k + 1);
    });
  }

  if (status !== "PENDING") {
    const paidLike = ["PAID", "PROCESSING", "SHIPPED", "DELIVERED"].includes(status);
    return (
      <div className="mt-2" role="status">
        <h1 className="text-4xl">{paidLike ? t("paidTitle") : t("cancelled")}</h1>
        {paidLike && <p className="mt-4 text-lg text-bark">{t("paidBody", { email: props.email })}</p>}
        {status === "SHIPPED" && <p className="mt-2 font-semibold">{t("shipped")}</p>}
        {status === "DELIVERED" && <p className="mt-2 font-semibold">{t("delivered")}</p>}
        <Link href="/shop" className="btn btn-primary mt-8">{t("continue")}</Link>
      </div>
    );
  }

  if (waiting) {
    return (
      <div className="mt-2" role="status" aria-live="polite">
        <div className="hex mb-6 h-16 w-[4.5rem] animate-pulse bg-honey" aria-hidden="true" />
        <h1 className="text-4xl">{t("waitingTitle")}</h1>
        <p className="mt-4 text-lg text-bark">{t("waitingBody", { phone: props.phone, amount: props.amount })}</p>
      </div>
    );
  }

  return (
    <div className="mt-2">
      <h1 className="text-4xl">{t("failedTitle")}</h1>
      <p className="mt-4 text-lg text-bark" role="alert">{timedOut ? t("timeoutBody") : t("failedBody")}</p>
      <form onSubmit={retry} className="mt-8 space-y-4">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {MNO_PROVIDERS.map((p) => (
            <label key={p.id} className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-line px-3 py-3 text-sm font-semibold has-[:checked]:border-propolis has-[:checked]:bg-honey">
              <input type="radio" name="provider" value={p.id} checked={provider === p.id} onChange={() => setProvider(p.id)} className="sr-only" />
              {p.label}
            </label>
          ))}
        </div>
        <div>
          <label className="label" htmlFor="retryPhone">{tc("payPhone")}</label>
          <input id="retryPhone" className="field" type="tel" inputMode="tel" placeholder="0712 345 678" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        {retryError && <p className="text-sm text-red-700" role="alert">{retryError}</p>}
        <button className="btn btn-primary" disabled={pending}>{pending ? tc("paying") : t("retry")}</button>
      </form>
    </div>
  );
}
