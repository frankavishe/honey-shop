export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
        <path d="M16 2l12 7v14l-12 7-12-7V9Z" fill="#2a1a0a" />
        <path d="M16 8l7 4v8l-7 4-7-4v-8Z" fill="#f2b705" />
      </svg>
      <span className="font-display text-2xl leading-none">Asali</span>
    </span>
  );
}
