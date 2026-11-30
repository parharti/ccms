import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle, Download, Info, LayoutGrid, Loader2, Play, RotateCcw, Search, SlidersHorizontal, Square, Table2, Upload, Users, XCircle,
} from 'lucide-react';
import { StatusBadge } from '../../components/StatusBadge';
import { Num } from '../../components/ui/Num';
import { useFetchResumes, useResumeFetchStatus } from '../../hooks/useCandidates';
import { BASE_URL } from '../../lib/api';
import { formatDateTime, statusLabel } from '../../lib/format';
import { rankCandidates, resultGroup } from '../../lib/ranking';
import type { Candidate, JobProfile, ScreeningRun } from '../../types';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const isActive = (r?: ScreeningRun | null) => !!r && (r.status === 'running' || r.status === 'stopping');

const STATUS_OPTS: [string, string][] = [
  ['all', 'All statuses'], ['eligible', 'Eligible'], ['needs_review', 'Needs manual review'],
  ['eligible_with_exception', '· of which eligible with exception'], ['not_eligible', 'Not eligible'], ['not_evaluated', 'Not screened yet'],
];
const COLS: [string, string][] = [
  ['eligible', 'Ranked by suitability score'], ['needs_review', 'Strong exceptions first, then by score'], ['not_eligible', 'Ranked by suitability score'],
];

/** A short plain reason for a resume link that couldn't be opened. */
function failReason(c: Candidate): string {
  const e = (c.resume_fetch_error || '').toLowerCase();
  if (/permission|access|share|forbidden|403|denied|login/.test(e)) return 'Link not shared';
  if (/404|not found|no such|missing/.test(e)) return 'File not found';
  if (/time/.test(e)) return 'Timed out';
  return 'Fetch failed';
}

interface Filters { q: string; status: string; resume: string; min: string; max: string; order: 'ranked' | 'roster' | null; gov: boolean }
const NO_FILTERS: Filters = { q: '', status: 'all', resume: 'all', min: '', max: '', order: null, gov: false };

interface Props {
  profile: JobProfile;
  candidates: Candidate[];
  run?: ScreeningRun;
  screeningRuns: ScreeningRun[];
  runFilter: string;
  uploadPhase: 'idle' | 'uploading' | 'error';
  uploadError: string | null;
  screeningError: string | null;
  starting: boolean;
  onStart: () => void;
  onStop: (runId: string) => void;
  onContinue: (runId: string) => void;
  onOpenRescreen: () => void;
  onBackToUpload: () => void;
  onGoUpload: () => void;
  onSetRunFilter: (id: string) => void;
}

export const ResultsStep: React.FC<Props> = (p) => {
  const { profile, candidates, run, screeningRuns } = p;
  const navigate = useNavigate();
  const [f, setF] = useState<Filters>(NO_FILTERS);
  const [popOpen, setPopOpen] = useState(false);
  const [viewPick, setViewPick] = useState<'board' | 'table' | null>(null);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const popRef = useRef<HTMLDivElement>(null);

  const active = isActive(run);
  const view = viewPick ?? (active ? 'board' : 'table');

  /* ---- automatic resume fetching ---- */
  const { data: fetchStatus } = useResumeFetchStatus(profile.id);
  const fetchResumes = useFetchResumes(profile.id);
  const flag = (k: string) => { try { return sessionStorage.getItem(`${k}:${profile.id}`); } catch { return null; } };
  const setFlag = (k: string, v: string) => { try { sessionStorage.setItem(`${k}:${profile.id}`, v); } catch { /* ignore */ } };
  const [, bump] = useState(0);
  const idle = !active && p.uploadPhase === 'idle' && !p.starting;
  const fetching = (fetchStatus?.fetching ?? 0) > 0 || fetchResumes.isPending;

  useEffect(() => {
    if (!fetchStatus || !idle || fetching) return;
    const key = run?.id ?? 'none';
    if (fetchStatus.shortlisted_waiting > 0 && flag('autofetch') !== key) {
      setFlag('autofetch', key);
      fetchResumes.mutate({});
    } else if (fetchStatus.failed > 0 && flag('autofetch') === key && flag('autoretry') !== key && flag('manualretry') !== key) {
      setFlag('autoretry', key); // one silent retry
      fetchResumes.mutate({ retryFailed: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fetchStatus, idle, fetching, run?.id]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (popRef.current && !popRef.current.contains(e.target as Node)) setPopOpen(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  /* ---- derived data ---- */
  const scoped = useMemo(() => candidates.filter((c) => p.runFilter === 'all' || c.last_screening_run_id === p.runFilter), [candidates, p.runFilter]);
  const counts = useMemo(() => scoped.reduce<Record<string, number>>((a, c) => { a[c.status] = (a[c.status] ?? 0) + 1; return a; }, {}), [scoped]);
  const unscreened = candidates.filter((c) => c.status === 'not_evaluated').length;
  const outdated = candidates.filter((c) => c.results_outdated).length;
  const resumable = [run, ...screeningRuns].find((r) => r?.remaining_candidates) ?? undefined;
  const failedList = candidates.filter((c) => c.resume_fetch_status === 'failed');
  const ranked = (f.order ?? (profile.rank_by_suitability === false ? 'roster' : 'ranked')) === 'ranked';
  const q = f.q.trim().toLowerCase();
  const list = useMemo(() => {
    const base = ranked ? rankCandidates(scoped) : scoped;
    return base
      .filter((c) => f.status === 'all' || (f.status === 'eligible_with_exception' ? resultGroup(c) === f.status : c.status === f.status))
      .filter((c) => f.resume === 'all' || c.resume_fetch_status === f.resume)
      .filter((c) => !f.gov || c.gov_tag)
      .filter((c) => f.min === '' || (c.suitability_score != null && c.suitability_score >= Number(f.min)))
      .filter((c) => f.max === '' || (c.suitability_score != null && c.suitability_score <= Number(f.max)))
      .filter((c) => !q || (c.name ?? '').toLowerCase().includes(q) || (c.external_id ?? '').toLowerCase().includes(q) || (c.email ?? '').toLowerCase().includes(q));
  }, [scoped, ranked, f, q]);
  const resumeCounts = scoped.reduce<Record<string, number>>((a, c) => { if (c.resume_fetch_status) a[c.resume_fetch_status] = (a[c.resume_fetch_status] ?? 0) + 1; return a; }, {});
  const activeFilterCount = (f.resume !== 'all' ? 1 : 0) + (f.min !== '' ? 1 : 0) + (f.max !== '' ? 1 : 0) + (p.runFilter !== 'all' ? 1 : 0) + (f.order != null ? 1 : 0) + (f.gov ? 1 : 0);
  const clearFilters = () => { setF(NO_FILTERS); p.onSetRunFilter('all'); };
  const open = (c: Candidate) => navigate(`/candidate/${profile.id}/${c.id}`);

  /* ---- export (same filters as the table) ---- */
  const doExport = async () => {
    setExporting(true); setExportError(null);
    try {
      const params = new URLSearchParams();
      if (f.status !== 'all' && f.status !== 'eligible_with_exception') params.set('status', f.status);
      if (p.runFilter !== 'all') params.set('run_id', p.runFilter);
      params.set('sort', ranked ? 'skill_match' : 'roster');
      if (f.gov) params.set('gov_only', 'true');
      const res = await fetch(`${BASE_URL}/jd/profiles/${profile.id}/results/export?${params.toString()}`, { credentials: 'include' });
      if (!res.ok) { setExportError('Could not download the report. Please try again.'); return; }
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement('a');
      a.href = url;
      a.download = (res.headers.get('content-disposition') || '').match(/filename=(.+)/)?.[1] ?? 'results.xlsx';
      a.click();
      URL.revokeObjectURL(url);
    } catch { setExportError('Could not download the report. Please try again.'); }
    finally { setExporting(false); }
  };

  /* ---- the one slim action line ---- */
  let ic: React.ReactNode = <Info className="ic" />;
  let tone = '', text = '', action: React.ReactNode = null, bar: number | null = null;
  const runPct = run && run.total_candidates ? run.processed_count / run.total_candidates : 0;
  const manualDone = flag('manualretry') !== null;
  if (p.uploadPhase === 'uploading') { ic = <Loader2 className="ic spin" />; text = 'Uploading candidates and matching documents… Screening starts automatically.'; }
  else if (p.uploadPhase === 'error') { ic = <AlertTriangle className="ic" />; tone = 'danger'; text = `Upload failed. ${p.uploadError ?? ''}`; action = <button className="btn btn-primary" type="button" onClick={p.onBackToUpload}>Back to upload</button>; }
  else if (active && run) {
    ic = <Loader2 className="ic spin" />; bar = runPct;
    text = run.status === 'stopping' ? 'Stopping. Candidates already in progress finish first.' : `Screening candidates… ${run.processed_count} of ${run.total_candidates} done${run.failed_count ? ` · ${run.failed_count} failed` : ''}`;
    action = <button className="btn btn-danger" type="button" disabled={run.status === 'stopping'} onClick={() => p.onStop(run.id)}><Square className="ic" />{run.status === 'stopping' ? 'Stopping…' : 'Stop'}</button>;
  } else if (fetching) { ic = <Loader2 className="ic spin" />; text = 'Finishing screening: checking resumes of shortlisted candidates…'; }
  else if (resumable) {
    ic = <Square className="ic" />; tone = 'warning';
    text = `Screening stopped at ${resumable.processed_count} of ${resumable.total_candidates}. The rest keep their previous result.`;
    action = <button className="btn btn-primary" type="button" onClick={() => p.onContinue(resumable.id)}><Play className="ic" />Continue ({resumable.remaining_candidates} remaining)</button>;
  } else if (unscreened) {
    ic = <Play className="ic" />; text = `${plural(unscreened, 'candidate is', 'candidates are')} not screened yet.`;
    action = <button className="btn btn-primary" type="button" disabled={p.starting} onClick={p.onStart}><Play className="ic" />Screen unscreened ({unscreened})</button>;
  } else if (outdated) {
    ic = <AlertTriangle className="ic" />; tone = 'warning';
    text = `${plural(outdated, 'result')} ${outdated === 1 ? 'was' : 'were'} produced before the criteria were last edited.`;
    action = <button className="btn btn-primary" type="button" onClick={p.onOpenRescreen}><RotateCcw className="ic" />Re-screen outdated ({outdated})</button>;
  } else if (failedList.length) {
    const show = <button className="btn btn-ghost" type="button" onClick={() => { setF({ ...NO_FILTERS, resume: 'failed' }); setViewPick('table'); }}>Show them</button>;
    if (!manualDone) {
      ic = <AlertTriangle className="ic" />; tone = 'warning';
      text = `${plural(failedList.length, 'resume link')} couldn’t be opened, even after an automatic retry. ${failedList.length === 1 ? 'That candidate is' : 'Those candidates are'} in manual review.`;
      action = <>{show}<button className="btn btn-secondary" type="button" onClick={() => { setFlag('manualretry', run?.id ?? 'none'); bump((n) => n + 1); fetchResumes.mutate({ retryFailed: true }); }}><RotateCcw className="ic" />Retry failed resumes ({failedList.length})</button></>;
    } else {
      tone = 'warning';
      text = `${plural(failedList.length, 'resume link')} still can’t be opened. The file is probably not shared or the link is wrong. Ask ${failedList.length === 1 ? 'the candidate' : 'these candidates'} for a working link, or decide manually.`;
      action = show;
    }
  }
  const errs = [p.screeningError, fetchResumes.error ? (fetchResumes.error as Error).message : null].filter(Boolean) as string[];

  return (
    <div className="stack-lg">
      <div>
        {text && (
          <section className={`card actbar ${tone ? `actbar-${tone}` : ''}`} aria-live="polite">
            <div className="actbar-row">
              <span className="actbar-ic">{ic}</span>
              <p className="actbar-text">{text}</p>
              {bar != null && <span className="small strong num actbar-pct">{Math.round(bar * 100)}%</span>}
              <span className="actbar-act row">{action}</span>
            </div>
            {bar != null && <div className="bar"><span style={{ width: `${Math.round(bar * 100)}%` }} /></div>}
          </section>
        )}
        {errs.length > 0 && <div className="stack" style={{ marginTop: 12 }}>{errs.map((e) => <div key={e} className="note note-danger"><XCircle className="ic" /><span>{e}</span></div>)}</div>}
      </div>

      <section className="card">
        <div className="card-head">
          <h2 className="card-title"><Users className="ic" />Candidates {candidates.length > 0 && <span className="chip">{candidates.length}</span>}</h2>
          {candidates.length > 0 && (
            <div className="row">
              <div className="seg" role="group" aria-label="View">
                <button type="button" aria-pressed={view === 'board'} onClick={() => setViewPick('board')}><LayoutGrid className="ic ic-sm" />Live board</button>
                <button type="button" aria-pressed={view === 'table'} onClick={() => setViewPick('table')}><Table2 className="ic ic-sm" />Table</button>
              </div>
              <button className="btn btn-secondary btn-sm" type="button" disabled={exporting} onClick={doExport} title="Download exactly what the table shows, with the same filters">
                {exporting ? <Loader2 className="ic ic-sm spin" /> : <Download className="ic ic-sm" />}{exporting ? 'Exporting…' : 'Export to Excel'}
              </button>
            </div>
          )}
        </div>
        {exportError && <div className="note note-danger" style={{ margin: '12px 20px 0' }}><AlertTriangle className="ic" /><span>{exportError}</span></div>}

        {candidates.length > 0 && view === 'table' && (
          <div className="filterbar">
            <label className="search"><span className="sr-only">Search candidates</span><Search className="ic" />
              <input className="input" type="search" placeholder="Search by name, ID or email…" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} /></label>
            <select className="select" aria-label="Status" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
              {STATUS_OPTS.map(([v, l]) => {
                const n = v === 'all' ? scoped.length : v === 'eligible_with_exception' ? scoped.filter((c) => resultGroup(c) === v).length : counts[v] ?? 0;
                return <option key={v} value={v}>{l} ({n})</option>;
              })}
            </select>
            <div className="pop-wrap" ref={popRef}>
              <button className="btn btn-secondary" type="button" aria-expanded={popOpen} onClick={() => setPopOpen((o) => !o)}>
                <SlidersHorizontal className="ic ic-sm" />More filters{activeFilterCount ? <> · <span className="num">{activeFilterCount}</span></> : null}
              </button>
              {popOpen && (
                <div className="popover" role="dialog" aria-label="More filters">
                  <div className="stack" style={{ gap: 14 }}>
                    <label className="field"><span className="label">Resume</span>
                      <select className="select" style={{ width: '100%' }} value={f.resume} onChange={(e) => setF({ ...f, resume: e.target.value })}>
                        <option value="all">Any resume state</option>
                        {[['fetched', 'Resume fetched'], ['pending', 'Not fetched yet'], ['failed', 'Fetch failed'], ['no_link', 'No resume link']].map(([v, l]) => <option key={v} value={v}>{l} ({resumeCounts[v] ?? 0})</option>)}
                      </select></label>
                    <div className="field"><span className="label">Ranking score</span>
                      <span className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>
                        <input className="input num" type="number" min={0} max={100} placeholder="Min" aria-label="Minimum score" value={f.min} onChange={(e) => setF({ ...f, min: e.target.value })} />
                        <span className="muted">–</span>
                        <input className="input num" type="number" min={0} max={100} placeholder="Max" aria-label="Maximum score" value={f.max} onChange={(e) => setF({ ...f, max: e.target.value })} />
                      </span></div>
                    {screeningRuns.some((r) => r.current_candidates !== 0) && (
                      <label className="field"><span className="label">Screening run</span>
                        <select className="select" style={{ width: '100%' }} value={p.runFilter} onChange={(e) => p.onSetRunFilter(e.target.value)}>
                          <option value="all">All screenings</option>
                          {screeningRuns.filter((r) => r.current_candidates !== 0).map((r) => <option key={r.id} value={r.id}>{formatDateTime(r.started_at)} ({plural(r.current_candidates ?? r.total_candidates, 'candidate')})</option>)}
                        </select><span className="hint">Re-screen or delete one run from More actions.</span></label>
                    )}
                    <label className="field"><span className="label">Order</span>
                      <select className="select" style={{ width: '100%' }} value={ranked ? 'ranked' : 'roster'} onChange={(e) => setF({ ...f, order: e.target.value as 'ranked' | 'roster' })}>
                        <option value="ranked">Ranked: best first</option><option value="roster">Roster order</option></select></label>
                    <label className="check"><input type="checkbox" checked={f.gov} onChange={(e) => setF({ ...f, gov: e.target.checked })} />Government experience only ({scoped.filter((c) => c.gov_tag).length})</label>
                    <div className="row-between"><button className="btn btn-ghost btn-sm" type="button" onClick={clearFilters}>Clear filters</button><button className="btn btn-primary btn-sm" type="button" onClick={() => setPopOpen(false)}>Done</button></div>
                  </div>
                </div>
              )}
            </div>
            {(activeFilterCount > 0 || f.status !== 'all' || f.q) && <button className="btn-link" type="button" onClick={clearFilters}>Clear</button>}
          </div>
        )}

        {candidates.length === 0 ? (
          <div className="empty"><div className="empty-ic"><Users className="ic" /></div><p className="strong">No candidates yet</p><p className="small muted">Upload the candidate roster to start.</p>
            <button className="btn btn-secondary" type="button" onClick={p.onGoUpload}><Upload className="ic" />Upload candidates</button></div>
        ) : view === 'board' ? (
          <Board candidates={scoped.filter((c) => c.status !== 'not_evaluated')} waiting={active} onOpen={open} />
        ) : list.length === 0 ? (
          <div className="empty"><p className="small fg">No candidates match your search or filters.</p><button className="btn-link" type="button" onClick={clearFilters}>Clear filters</button></div>
        ) : (
          <div className="tbl-wrap">
            <table className="tbl tbl-rows">
              <thead><tr><th>{ranked ? 'Rank' : 'Row'}</th><th>Candidate</th><th>Status</th><th title="Ranks candidates within their group. It does not decide eligibility.">Ranking score</th><th>Skills</th><th>Resume</th></tr></thead>
              <tbody>
                {list.map((c, i) => (
                  <tr key={c.id} onClick={() => open(c)}>
                    <td className="muted strong num">{ranked ? i + 1 : candidates.indexOf(c) + 1}</td>
                    <td className="nowrap"><button className="cell-link" type="button" onClick={(e) => { e.stopPropagation(); open(c); }}>{c.name || 'Unnamed candidate'}</button><div className="cell-sub num">{c.external_id}</div></td>
                    <td>
                      <div className="cell-badges">
                        <StatusBadge status={resultGroup(c)} title={c.review_note ?? undefined} />
                        {c.gov_tag && <span className="tag tag-gov_tag">{statusLabel('gov_tag')}</span>}
                        {c.review_tag && resultGroup(c) === c.status && <span className="tag" title={c.review_note ?? undefined}>{statusLabel(c.review_tag)}</span>}
                        {c.status_overridden && <span className="chip chip-edited">edited</span>}
                      </div>
                      {c.review_note && c.review_tag && <p className="cell-note">{c.review_note}</p>}
                    </td>
                    <td className="strong num">{c.suitability_score != null ? c.suitability_score : '—'}</td>
                    <td className="strong num">{c.skill_match_percentage != null ? `${c.skill_match_percentage}%` : '—'}</td>
                    <td className="nowrap">
                      {c.resume_fetch_status === 'failed'
                        ? <span className="badge tone-danger" title={c.resume_fetch_error ?? undefined}><XCircle className="ic" />{failReason(c)}</span>
                        : <StatusBadge status={c.resume_fetch_status || c.ingestion_status} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};

function Board({ candidates, waiting, onOpen }: { candidates: Candidate[]; waiting: boolean; onOpen: (c: Candidate) => void }) {
  const list = rankCandidates(candidates);
  return (
    <>
      <p className="xs muted" style={{ padding: '12px 20px 0' }}>Showing every screened candidate. Select a card to see why.</p>
      <div className="board">
        {COLS.map(([k, sub]) => {
          const items = list.filter((c) => c.status === k);
          return (
            <section key={k} className="col" aria-label={statusLabel(k)}>
              <div className="col-head"><StatusBadge status={k} /><span className="col-count"><Num value={items.length} /></span></div>
              <p className="col-sub">{sub}</p>
              {items.length > 0 ? (
                <ul className="col-list">
                  {items.map((c) => {
                    const g = resultGroup(c);
                    return (
                      <motion.li key={c.id} layout="position" initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.26, ease: [0.2, 0.75, 0.25, 1] }}>
                        <button className="cand" type="button" onClick={() => onOpen(c)}>
                          <span className="cand-top">
                            <span style={{ minWidth: 0 }}><span className="cand-name">{c.name || 'Unnamed candidate'}</span><span className="cand-id num">{c.external_id}{c.normalized_category ? ` · ${c.normalized_category}` : ''}</span></span>
                            {c.status === 'not_eligible'
                              ? <span className="why">{c.review_note ? c.review_note : 'Did not meet a must-have'}</span>
                              : <span className="score"><b className="num">{c.suitability_score ?? '—'}</b><span>Score</span></span>}
                          </span>
                          <span className="cell-badges">
                            {g !== c.status && <StatusBadge status={g} />}
                            {c.gov_tag && <span className="tag tag-gov_tag">{statusLabel('gov_tag')}</span>}
                            {c.review_tag && g === c.status && <span className="tag">{statusLabel(c.review_tag)}</span>}
                            {c.status_overridden && <span className="chip chip-edited">edited</span>}
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              ) : <p className="col-empty">{waiting ? 'Waiting for results…' : 'No candidates in this group.'}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}

export default ResultsStep;
