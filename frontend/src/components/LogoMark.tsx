import React from 'react';

/** The DIC mark: a "D" with a check inside it (a candidate, verified). Colours follow the theme. */
export const LogoMark: React.FC<{ className?: string; size?: number }> = ({ className = '', size = 34 }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="DIC" style={{ flex: 'none', display: 'block' }}>
    <rect width="64" height="64" rx="15" fill="var(--primary)" />
    <path d="M19 17h11.5a15 15 0 0 1 0 30H19z" fill="none" stroke="var(--primary-foreground)" strokeWidth="5" strokeLinejoin="round" />
    <path d="m26.5 32.5 4.5 4.5 8-9.5" fill="none" stroke="#3b82f6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
