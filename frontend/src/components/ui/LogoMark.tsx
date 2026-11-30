/** The RecruitAI mark: an "R" with an AI spark. Colours follow the theme (light and dark). */
export function LogoMark({ className = 'logo-tile' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" role="img" aria-label="RecruitAI">
      <rect width="64" height="64" rx="15" fill="var(--primary)" />
      <path d="M22 47V17h13a9.5 9.5 0 0 1 0 19H22m12 0 10 11" fill="none" stroke="var(--primary-foreground)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M47 9.5c.6 3.6 1.9 4.9 5.5 5.5-3.6.6-4.9 1.9-5.5 5.5-.6-3.6-1.9-4.9-5.5-5.5 3.6-.6 4.9-1.9 5.5-5.5Z" fill="#3b82f6" />
    </svg>
  );
}
