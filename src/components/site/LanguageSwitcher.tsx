"use client";

import { useLocale } from "next-intl";
import { useParams } from "next/navigation";
import { Link, usePathname } from "@/i18n/navigation";

export function LanguageSwitcher({ label }: { label: string }) {
  const locale = useLocale();
  const pathname = usePathname();
  const params = useParams();
  const other = locale === "en" ? "sw" : "en";
  return (
    <Link
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      href={{ pathname, params } as any}
      locale={other}
      lang={other}
      className="rounded-full border border-line px-3 py-1 text-sm font-medium hover:border-propolis"
    >
      {label}
    </Link>
  );
}
