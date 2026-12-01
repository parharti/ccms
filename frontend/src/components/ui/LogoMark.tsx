/** The Parakh mark: a pencil-sketch eye. "Parakh" means to look closely and judge fairly. */
export function LogoMark({ className = 'logo-tile' }: { className?: string }) {
  return <img className={className} src="/parakh-eye.png" alt="Parakh" width={64} height={64} style={{ objectFit: 'cover', borderRadius: 'inherit' }} />;
}
