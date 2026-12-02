import type { OrderStatusValue } from "@/lib/order-status";

export function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-white p-5 ${className}`}>
      {title && <h2 className="mb-4 text-xl">{title}</h2>}
      {children}
    </section>
  );
}

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <h1 className="text-3xl">{children}</h1>
      {action}
    </div>
  );
}

const statusStyles: Record<OrderStatusValue, string> = {
  PENDING: "bg-comb text-bark",
  PAID: "bg-honey text-propolis",
  PROCESSING: "bg-amber/15 text-amber",
  SHIPPED: "bg-leaf/15 text-leaf",
  DELIVERED: "bg-leaf text-wax",
  CANCELLED: "bg-line text-bark line-through",
};

export function StatusBadge({ status, label }: { status: OrderStatusValue; label: string }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[status]}`}>{label}</span>;
}

export const th = "px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-bark";
export const td = "px-3 py-2.5 align-top";
