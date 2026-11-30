import React from 'react';

/** Stacked bar of one post's results: eligible, needs review, not eligible, not screened. */
export function ResultBar({ counts, total }: { counts: Record<string, number>; total: number }) {
  const n = total || 1;
  const seg = (k: string, v?: number) => (v ? <i style={{ width: `${(100 * v) / n}%`, background: `var(--${k})` }} /> : null);
  return (
    <div className="dist" aria-hidden="true">
      {seg('success', counts.eligible)}{seg('warning', counts.needs_review)}{seg('danger', counts.not_eligible)}{seg('border-strong', counts.not_evaluated)}
    </div>
  );
}
