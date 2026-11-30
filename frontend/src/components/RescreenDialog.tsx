import React from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { Modal } from './ui/Modal';
import { formatDateTime } from '../lib/format';
import { StatusBadge } from './StatusBadge';
import type { Candidate, ScreeningRun } from '../types';

interface Props {
  /** The candidates a re-screen would cover (all, or one screening's). */
  candidates: Candidate[];
  screeningRuns: ScreeningRun[];
  /** e.g. "the screening of 23 Oct 2026, 10:53" — omitted for everyone. */
  scopeLabel?: string;
  /** A stopped run that can be continued with the candidates it never reached. */
  resumableRun?: ScreeningRun;
  busy: boolean;
  onContinue: (runId: string) => void;
  onRescreenOutdated: () => void;
  onRescreenAll: () => void;
  onClose: () => void;
}

interface Group {
  key: string;
  label: string;
  run?: ScreeningRun;
  count: number;
  outdated: number;
}

/**
 * Asked before a re-screen: where the current results come from (one row
 * per screening session), whether the criteria changed since, and the
 * cheapest way forward — continue a stopped run, re-screen only outdated
 * results, or (after an explicit yes) re-screen everyone again.
 */
export const RescreenDialog: React.FC<Props> = ({
  candidates, screeningRuns, scopeLabel, resumableRun, busy,
  onContinue, onRescreenOutdated, onRescreenAll, onClose,
}) => {
  const runsById = new Map(screeningRuns.map((r) => [r.id, r]));
  const groups = new Map<string, Group>();
  for (const c of candidates) {
    const run = c.last_screening_run_id ? runsById.get(c.last_screening_run_id) : undefined;
    const key = c.results_outdated == null ? 'unscreened' : run ? run.id : 'untracked';
    const label =
      key === 'unscreened' ? 'Not screened yet'
      : run ? `Screening of ${formatDateTime(run.started_at)}`
      : 'Screened individually / before sessions were tracked';
    const g = groups.get(key) ?? { key, label, run, count: 0, outdated: 0 };
    g.count += 1;
    if (c.results_outdated) g.outdated += 1;
    groups.set(key, g);
  }
  // Newest session first; the two catch-all rows last.
  const rank = (g: Group) => (g.run ? -new Date(g.run.started_at).getTime() : g.key === 'untracked' ? 1 : 2);
  const rows = [...groups.values()].sort((a, b) => rank(a) - rank(b));

  const total = candidates.length;
  const outdated = candidates.filter((c) => c.results_outdated).length;
  const remaining = resumableRun?.remaining_candidates ?? 0;

  // One recommended action as the primary button: outdated first, then continuing a stopped run, then (after an explicit yes) everyone.
  let lead: React.ReactNode;
  let primary: React.ReactNode;
  if (outdated) {
    lead = <><span className="strong">{outdated} result{outdated === 1 ? ' was' : 's were'}</span> produced before the criteria were last edited. Re-screening only {outdated === 1 ? 'that one' : 'those'} brings every result up to date.</>;
    primary = <button className="btn btn-primary" type="button" disabled={busy} onClick={onRescreenOutdated}><RotateCcw className="ic" />Re-screen the {outdated} outdated</button>;
  } else if (remaining > 0 && resumableRun) {
    lead = <>The screening of <span className="strong">{formatDateTime(resumableRun.started_at)}</span> was stopped after {resumableRun.processed_count} of {resumableRun.total_candidates}. <span className="strong">{remaining}</span> candidate{remaining === 1 ? ' was' : 's were'} never reached.</>;
    primary = <button className="btn btn-primary" type="button" disabled={busy} onClick={() => onContinue(resumableRun.id)}><Play className="ic" />Continue with the remaining {remaining}</button>;
  } else {
    lead = <>Every result already reflects the current criteria. Re-screening checks every candidate again, which takes time.</>;
    primary = <button className="btn btn-primary" type="button" disabled={busy || total === 0} onClick={onRescreenAll}><RotateCcw className="ic" />Yes, re-screen all {total}</button>;
  }
  const others: React.ReactNode[] = [];
  if (outdated && remaining && resumableRun) others.push(<button key="c" className="btn btn-secondary" type="button" disabled={busy} onClick={() => onContinue(resumableRun.id)}><Play className="ic" />Continue the stopped screening ({remaining} remaining)</button>);
  if (outdated || remaining) others.push(<button key="a" className="btn btn-secondary" type="button" disabled={busy || total === 0} onClick={onRescreenAll}><RotateCcw className="ic" />Re-screen all {total}</button>);

  return (
    <Modal wide title={`Re-screen${scopeLabel ? ` candidates from ${scopeLabel}` : ' candidates'}`} icon={<RotateCcw className="ic" />} onClose={onClose}
      footer={<><button className="btn btn-secondary" type="button" onClick={onClose}>Cancel</button>{primary}</>}>
      <p className="fg">{lead}</p>
      <details className="other-opts">
        <summary>Other options</summary>
        <div className="stack" style={{ gap: 12, marginTop: 12 }}>
          {others.length > 0 && <div className="row">{others}</div>}
          <p className="small strong">Where the current {total} results come from</p>
          <div className="card" style={{ boxShadow: 'none', overflow: 'hidden' }}>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Session</th><th className="r">Candidates</th><th className="r">Outdated</th></tr></thead>
                <tbody>
                  {rows.map((g) => (
                    <tr key={g.key}>
                      <td>
                        <div className="row">{g.label}{g.run && g.run.status !== 'completed' && <StatusBadge status={g.run.status} />}</div>
                        {g.run && g.run.status !== 'completed' && <p className="cell-sub">reached {g.run.processed_count} of {g.run.total_candidates} planned</p>}
                      </td>
                      <td className="r strong num">{g.count}</td>
                      <td className={`r strong num ${g.outdated ? 'review' : 'muted'}`}>{g.key === 'unscreened' ? '—' : g.outdated}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="xs muted">Changes to the tolerance, thresholds and weights apply to existing results straight away, so they never need a re-screen.</p>
        </div>
      </details>
    </Modal>
  );
};

export default RescreenDialog;
