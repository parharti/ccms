import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, LayoutGrid, Table2, Upload } from 'lucide-react';
import { useJobProfiles } from '../../hooks/useJobProfiles';
import { useDashboardSummary } from '../../hooks/useDashboard';
import { UploadJDModal } from '../../components/UploadJDModal';
import { ProfilesSkeleton } from '../../components/ui/Skeleton';
import { ResultBar } from '../../components/ResultBar';
import type { ProfileOverview } from '../../types';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

function stateText(o?: ProfileOverview): React.ReactNode {
  if (!o) return <span className="muted">—</span>;
  const c = o.status_counts;
  if (o.active_run) return <span className="hs hs-info">Screening {o.active_run.processed_count}/{o.active_run.total_candidates}</span>;
  if (!o.candidate_count) return <span className="hs">No candidates yet</span>;
  if (c.needs_review) return <span className="hs hs-warn">{c.needs_review} {c.needs_review === 1 ? 'needs' : 'need'} review</span>;
  if (c.not_evaluated) return <span className="hs">{c.not_evaluated} not screened</span>;
  return <span className="hs hs-ok">{c.eligible || 0} eligible</span>;
}

export const JobProfilesPage: React.FC = () => {
  const { data: profiles, isLoading, isError } = useJobProfiles();
  const { data: summary } = useDashboardSummary();
  const [view, setView] = useState<'cards' | 'list'>(() => {
    try { return localStorage.getItem('profiles_view') === 'list' ? 'list' : 'cards'; } catch { return 'cards'; }
  });
  const [jd, setJd] = useState(false);
  const navigate = useNavigate();
  const setV = (v: 'cards' | 'list') => { setView(v); try { localStorage.setItem('profiles_view', v); } catch { /* ignore */ } };
  const overview = new Map((summary?.job_profiles || []).map((o) => [o.id, o]));

  if (isLoading) return <ProfilesSkeleton />;

  return (
    <div className="stack-lg">
      <div className="page-head">
        <div><h2>Job profiles</h2><p>Posts, criteria and age relaxation rules come from the JD you upload.</p></div>
        {!!profiles?.length && (
          <div className="seg" role="group" aria-label="Layout">
            <button type="button" aria-pressed={view === 'cards'} onClick={() => setV('cards')}><LayoutGrid className="ic ic-sm" />Cards</button>
            <button type="button" aria-pressed={view === 'list'} onClick={() => setV('list')}><Table2 className="ic ic-sm" />List</button>
          </div>
        )}
      </div>

      {isError && <div className="note note-danger" role="alert"><span>Failed to load job profiles.</span></div>}

      {profiles && profiles.length === 0 && (
        <section className="stack" style={{ maxWidth: 640, margin: '0 auto', width: '100%', textAlign: 'center' }}>
          <p className="strong">No job profiles yet</p>
          <p className="small muted">Upload a recruitment JD PDF to create your first job profile and its screening criteria.</p>
          <button className="drop drop-big" type="button" onClick={() => setJd(true)}>
            <div className="slot-ic"><Upload className="ic" /></div>
            <strong>Drop the JD PDF here</strong>
            <span className="small muted">One job profile is created per post in the JD.</span>
            <span className="slot-browse">Browse</span>
          </button>
        </section>
      )}

      {profiles && profiles.length > 0 && view === 'list' && (
        <section className="card" style={{ overflow: 'hidden' }}>
          <div className="tbl-wrap">
            <table className="tbl tbl-rows">
              <thead><tr><th>Post</th><th>Candidates</th><th style={{ width: '28%' }}>Results</th><th>Status</th><th /></tr></thead>
              <tbody>
                {profiles.map((p) => {
                  const o = overview.get(p.id);
                  return (
                    <tr key={p.id} onClick={() => navigate(`/recruitment/${p.id}`)}>
                      <td className="nowrap"><Link className="cell-link" to={`/recruitment/${p.id}`} onClick={(e) => e.stopPropagation()}>{p.title}</Link><div className="cell-sub">{p.method_of_recruitment || ''}</div></td>
                      <td className="strong num">{o?.candidate_count ?? 0}</td>
                      <td>{o?.candidate_count ? <ResultBar counts={o.status_counts} total={o.candidate_count} /> : <span className="muted">—</span>}</td>
                      <td>{stateText(o)}</td>
                      <td className="r"><span className="act-cta">Open<ArrowRight className="ic ic-sm" /></span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {profiles && profiles.length > 0 && view === 'cards' && (
        <div className="pgrid">
          {profiles.map((p) => {
            const o = overview.get(p.id);
            return (
              <Link key={p.id} to={`/recruitment/${p.id}`} className="card pcard" aria-label={`Open ${p.title}`}>
                <div style={{ minWidth: 0 }}>
                  <h3>{p.title}</h3>
                  {p.method_of_recruitment && <p className="small muted" style={{ marginTop: 2 }}>{p.method_of_recruitment}</p>}
                </div>
                <div className="row">
                  {p.base_age_min != null && p.base_age_max != null && <span className="chip">Age {p.base_age_min}–{p.base_age_max}</span>}
                  <span className="chip">{plural(p.criteria.length, 'criterion', 'criteria')}</span>
                  {p.age_relaxation_rules.length > 0 && <span className="chip">{plural(p.age_relaxation_rules.length, 'relaxation rule')}</span>}
                </div>
                {o?.candidate_count ? (
                  <div className="stack" style={{ gap: 6 }}>
                    <p className="small strong">{plural(o.candidate_count, 'candidate')}</p>
                    <ResultBar counts={o.status_counts} total={o.candidate_count} />
                    <p className="xs muted num">{o.status_counts.eligible || 0} eligible · {o.status_counts.needs_review || 0} review · {o.status_counts.not_eligible || 0} not eligible{o.status_counts.not_evaluated ? ` · ${o.status_counts.not_evaluated} not screened` : ''}</p>
                  </div>
                ) : <p className="small muted">No candidates yet.</p>}
                <span className="open">Open profile <ArrowRight className="ic ic-sm" /></span>
              </Link>
            );
          })}
        </div>
      )}
      {jd && <UploadJDModal onClose={() => setJd(false)} />}
    </div>
  );
};

export default JobProfilesPage;
