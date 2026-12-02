"use client";

import { useEffect, useState } from "react";
import { Link } from "@/i18n/navigation";
import { cartCount, useCart } from "@/lib/cart-store";

export function CartButton({ label }: { label: string }) {
  const lines = useCart((s) => s.lines);
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const count = mounted ? cartCount(lines) : 0;
  return (
    <Link href="/cart" className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-honey" aria-label={`${label} (${count})`}>
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M5 8h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7Z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && (
        <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-propolis px-1 text-center text-xs font-bold leading-5 text-honey">
          {count}
        </span>
      )}
    </Link>
  );
}
