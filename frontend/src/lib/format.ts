export function formatDate(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function formatDateTime(value?: string | null): string {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

// Plain-language labels — spelled out for non-technical HR users.
const STATUS_LABEL: Record<string, string> = {
  eligible: 'Eligible',
  not_eligible: 'Not eligible',
  needs_review: 'Needs manual review',
  eligible_with_exception: 'Eligible with exception',
  not_evaluated: 'Not screened yet',
  strong_exception: 'Strong candidate, with exception',
  awaiting_resume: 'Near miss: awaiting resume',
  close_miss: 'Not eligible, but scores well',
  resume_unavailable: 'Resume not retrieved',
  data_mismatch: 'Sheet–resume mismatch',
  gov_tag: 'Government experience',
  roster_only: 'Roster row only',
  resume_only: 'Resume only (no roster)',
  pending: 'Resume not fetched yet',
  fetching: 'Fetching resume…',
  fetched: 'Resume fetched',
  no_link: 'No resume link',
  documents_complete: 'Documents complete',
  documents_incomplete: 'Some documents missing',
  no_documents_found: 'No documents found',
  excel_row_not_found: 'Not found in roster',
  corrupt_zip: 'ZIP file unreadable',
  pass: 'Pass',
  fail: 'Fail',
  needs_review_criterion: 'Needs manual review',
  running: 'In progress',
  stopping: 'Stopping',
  stopped: 'Stopped',
  completed: 'Completed',
  failed: 'Failed',
};

export function statusLabel(status?: string | null): string {
  if (!status) return 'Unknown';
  return STATUS_LABEL[status] || status.replace(/_/g, ' ');
}

export type Tone = 'success' | 'warning' | 'danger' | 'neutral' | 'info';

const TONE: Record<string, Tone> = {
  eligible: 'success', pass: 'success', matched: 'success', verified: 'success', completed: 'success', fetched: 'success',
  strong_exception: 'success', eligible_with_exception: 'success', documents_complete: 'success',
  not_eligible: 'danger', fail: 'danger', mismatch: 'danger', rejected: 'danger', failed: 'danger', no_documents_found: 'danger',
  needs_review: 'warning', close_miss: 'warning', data_mismatch: 'warning', low_confidence: 'warning', documents_incomplete: 'warning',
  stopped: 'warning', no_link: 'warning', needs_review_criterion: 'warning',
  // In-progress states are blue, never amber, so they can't be mistaken for Needs review.
  running: 'info', stopping: 'info', fetching: 'info',
};

export function statusToneName(status?: string | null): Tone {
  return (status && TONE[status]) || 'neutral';
}

/** Badge tone class (see redesign.css .tone-*). */
export function statusTone(status?: string | null): string {
  return `tone-${statusToneName(status)}`;
}
