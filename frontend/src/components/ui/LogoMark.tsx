/** The Parakh mark: a "P" whose bowl is an open eye. Blue top lid, dark base. "Parakh" means to look closely and judge fairly. */
export function LogoMark({ className = 'logo-tile' }: { className?: string }) {
  return (
    <svg className={className} viewBox="-30 -10 297 320" role="img" aria-label="Parakh" style={{ background: 'transparent' }}>
      <path d="M0 0H137A100 101 0 0 1 237 101C190 101 170 54 118 54C66 54 46 101 0 101Z" fill="#22d6ff" />
      <path d="M0 109C46 109 66 157 118 157C170 157 190 109 237 109A100 101 0 0 1 137 210H79V300H0Z" fill="#2f5bff" />
    </svg>
  );
}
