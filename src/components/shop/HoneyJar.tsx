/** Illustrated jar used when a product has no photo yet. Purely decorative. */
export function HoneyJar({ color = "#E0A100", label, className }: { color?: string; label?: string; className?: string }) {
  const id = `g${color.replace("#", "")}`;
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.85" />
          <stop offset="0.45" stopColor={color} />
          <stop offset="1" stopColor="#000" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <rect x="62" y="20" width="76" height="26" rx="5" fill="#2a1a0a" />
      <rect x="56" y="42" width="88" height="10" rx="4" fill="#5b4330" />
      <path d="M48 64c0-8 6-12 14-12h76c8 0 14 4 14 12v146c0 10-6 16-16 16H64c-10 0-16-6-16-16Z" fill="#fff" fillOpacity="0.55" stroke="#2a1a0a" strokeOpacity="0.15" strokeWidth="2" />
      <path d="M52 92h96v116c0 8-5 13-13 13H65c-8 0-13-5-13-13Z" fill={`url(#${id})`} />
      <path d="M60 100c0 30 0 70 0 100" stroke="#fff" strokeOpacity="0.45" strokeWidth="6" strokeLinecap="round" />
      <rect x="64" y="122" width="72" height="54" rx="4" fill="#fffdf6" />
      <path d="M100 132l9 5v10l-9 5-9-5v-10Z" fill="none" stroke="#2a1a0a" strokeWidth="2" />
      {label ? (
        <text x="100" y="168" textAnchor="middle" fontSize="11" fontFamily="Georgia, serif" fill="#2a1a0a">
          {label}
        </text>
      ) : null}
    </svg>
  );
}
