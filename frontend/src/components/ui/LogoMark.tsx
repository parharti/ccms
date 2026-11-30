/** The Parakh mark: a cut gem with a tick. "Parakh" is the old word for testing a gem or gold for purity. */
export function LogoMark({ className = 'logo-tile' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" role="img" aria-label="Parakh">
      <defs>
        <linearGradient id="pk-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#172554" /><stop offset="1" stopColor="#2563eb" /></linearGradient>
        <linearGradient id="pk-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".18" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
        <linearGradient id="pk-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cfe1ff" /></linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#pk-g)" />
      <rect width="64" height="30" rx="16" fill="url(#pk-s)" />
      <path d="M16.5 25.5 24.5 15h15l8 10.5L32 50.5Z" fill="url(#pk-w)" />
      <path d="M16.5 25.5h31M24.5 15l4.2 10.5L32 50.5M39.5 15l-4.2 10.5L32 50.5" fill="none" stroke="#2563eb" strokeOpacity=".28" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="m25.8 30.4 4.4 4.5 8.2-9.4" fill="none" stroke="#1d4ed8" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
