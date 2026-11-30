/** Main stores only an email per HR user, so the greeting name is the first part of it. */
export function displayName(email?: string | null): string {
  if (!email) return 'HR';
  return email.split('@')[0].split(/[._-]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'HR';
}
export function initials(email?: string | null): string {
  return displayName(email).split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
}
