"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { updateOrderStatus } from "@/app/actions/admin/orders";
import { ORDER_TRANSITIONS, type OrderStatusValue } from "@/lib/order-status";
import { FormMessage } from "./ui";

export function OrderStatusActions({ orderId, status }: { orderId: string; status: OrderStatusValue }) {
  const t = useTranslations("admin.orders");
  const tStatus = useTranslations("orderStatus");
  const [state, action, pending] = useActionState(updateOrderStatus, null);
  const next = ORDER_TRANSITIONS[status];

  return (
    <div className="space-y-3">
      {status === "PENDING" && <p className="text-sm text-bark">{t("pendingHint")}</p>}
      {next.length === 0 ? (
        <p className="text-sm text-bark">{t("finalStatus")}</p>
      ) : (
        <div className="flex flex-wrap gap-2">
          {next.map((to) => (
            <form key={to} action={action}>
              <input type="hidden" name="id" value={orderId} />
              <input type="hidden" name="status" value={to} />
              <button
                disabled={pending}
                className={to === "CANCELLED" ? "btn border-2 border-red-700 !py-2 text-red-700" : "btn btn-primary !py-2"}
              >
                {t("markAs", { status: tStatus(to) })}
              </button>
            </form>
          ))}
        </div>
      )}
      {next.includes("SHIPPED") && <p className="text-xs text-bark">{t("shippedEmail")}</p>}
      {state && !state.ok && <FormMessage state={state} />}
    </div>
  );
}
