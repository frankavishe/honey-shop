"use client";

import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";

const items = [
  { href: "/admin", key: "dashboard" },
  { href: "/admin/orders", key: "orders" },
  { href: "/admin/products", key: "products" },
  { href: "/admin/posts", key: "posts" },
  { href: "/admin/shipping", key: "shipping" },
  { href: "/admin/enquiries", key: "enquiries" },
] as const;

export function AdminNav({ openEnquiries }: { openEnquiries: number }) {
  const t = useTranslations("admin.nav");
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto md:flex-col">
      {items.map((i) => {
        const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
        return (
          <Link
            key={i.href}
            href={i.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-[15px] font-medium ${
              active ? "bg-propolis text-honey" : "hover:bg-comb"
            }`}
          >
            {t(i.key)}
            {i.key === "enquiries" && openEnquiries > 0 && (
              <span className="rounded-full bg-honey px-2 text-xs font-bold text-propolis">{openEnquiries}</span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
