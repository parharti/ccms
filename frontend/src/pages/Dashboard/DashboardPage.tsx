import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Briefcase, ChevronRight, FileText, Loader2, Play, Upload, XCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useDashboardSummary } from '../../hooks/useDashboard';
import { useAuth } from '../../context/AuthContext';
import { StatusBadge } from '../../components/StatusBadge';
import { UploadJDModal } from '../../components/UploadJDModal';
import { Num } from '../../components/ui/Num';
import { ResultBar } from '../../components/ResultBar';
import { useToast } from '../../components/ui/Toast';
import { formatDateTime } from '../../lib/format';
import { displayName } from '../../lib/user';
import { api } from '../../lib/api';
import type { ProfileOverview } from '../../types';

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const isActive = (s: string) => s === 'running' || s === 'stopping';

/** One plain status line per post. Only amber (needs review) and blue (screening) use colour. */
function homeStatus(p: ProfileOverview): React.ReactNode {
  const c = p.status_counts;
  if (p.active_run)
    return <span className="hs hs-info"><Loader2 className="ic ic-xs spin" />Screening {p.active_run.processed_count}/{p.active_run.total_candidates}</span>;
  if (!p.candidate_count) return <span className="hs">No candidates yet</span>;
  if (c.needs_review) return <span className="hs hs-warn num"><Num value={c.needs_review} /> {c.needs_review === 1 ? 'needs' : 'need'} review</span>;
  if (c.not_evaluated) return <span className="hs num"><Num value={c.not_evaluated} /> not screened</span>;
  return <span className="hs hs-ok num"><Num value={c.eligible || 0} /> eligible</span>;
}

export const DashboardPage: React.FC = () => {
  const { data, isLoading, isError, error } = useDashboardSummary();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();
  const [jd, setJd] = useState(false);
  const [resuming, setResuming] = useState<string | null>(null);

  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const head = (
    <div className="home-head"><div><h2>{greet}, {displayName(user?.email).split(' ')[0]}</h2><p className="muted">{today}</p></div></div>
  );

  if (isLoading) return <div className="stack-lg">{head}<div className="card" style={{ height: 240 }} aria-busy="true" /></div>;
  if (isError)
    return (
      <div className="stack-lg">{head}
        <div className="note note-danger" role="alert"><XCircle className="ic" /><div><b>Could not load Home</b><p className="small">{(error as Error)?.message || 'Unknown error'}</p></div></div>
      </div>
    );

  const profiles = (data!.job_profiles || []).slice(0, 6);
  // Running runs first, then the newest; a cap of 5, not a target.
  const runs = [...data!.recent_screening_runs]
    .sort((a, b) => Number(isActive(b.status)) - Number(isActive(a.status)) || +new Date(b.started_at) - +new Date(a.started_at))
    .slice(0, 5);

  if (!data!.job_profiles?.length) {
    return (
      <div className="stack-lg">
        {head}
        <section className="card empty home-empty">
          <div className="empty-ic"><FileText className="ic" /></div>
          <p className="strong">Upload your first JD</p>
          <p className="small muted">We read the job description and set up the criteria for you.</p>
          <button className="btn btn-primary" type="button" onClick={() => setJd(true)}><Upload className="ic ic-sm" />Upload JD</button>
        </section>
        {jd && <UploadJDModal onClose={() => setJd(false)} />}
      </div>
    );
  }

  const resume = async (profileId: string, runId: string) => {
    setResuming(runId);
    try {
      await api.post(`/jd/profiles/${profileId}/screening-runs/${runId}/continue`);
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      navigate(`/recruitment/${profileId}`);
    } catch {
      toast('Could not resume', 'Something went wrong. Please try again.', 'danger');
    } finally {
      setResuming(null);
    }
  };

  return (
    <div className="stack-lg">
      {head}
      <section className="card">
        <div className="card-head"><h3 className="card-title"><Briefcase className="ic" />Job profiles</h3></div>
        <ul className="plist">
          {profiles.map((p) => (
            <li key={p.id}>
              <Link className="hrow" to={`/recruitment/${p.id}`}>
                <span className="hrow-main"><b>{p.title}</b><small>{p.candidate_count ? plural(p.candidate_count, 'candidate') : p.method_of_recruitment || 'Job profile'}</small></span>
                <span className="hrow-res">{p.candidate_count ? <span className="hrow-bar"><ResultBar counts={p.status_counts} total={p.candidate_count} /></span> : null}</span>
                <span className="hrow-cta">{homeStatus(p)}<ChevronRight className="ic muted" /></span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="home-foot"><Link className="btn-link" to="/recruitment">View all job profiles <ArrowRight className="ic ic-sm" /></Link></div>
      </section>

      <section className="card">
        <div className="card-head"><h3 className="card-title"><Play className="ic" />Recent activity</h3></div>
        {runs.length ? (
          <ul className="alist">
            {runs.map((r) => (
              <li key={r.id} className="xrow">
                <Link className="xrow-main" to={`/recruitment/${r.job_profile_id}`}>
                  <b>{r.job_profile_title}</b><StatusBadge status={r.status} />
                  <span className="small muted num">{r.processed_count}/{r.total_candidates} · {formatDateTime(r.started_at)}</span>
                </Link>
                {r.status === 'stopped' && !!r.remaining_candidates && (
                  <button className="btn btn-secondary btn-sm" type="button" disabled={resuming === r.id} onClick={() => resume(r.job_profile_id, r.id)}>
                    {resuming === r.id ? <Loader2 className="ic ic-sm spin" /> : <Play className="ic ic-sm" />}{resuming === r.id ? 'Resuming…' : 'Resume'}
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : <div className="empty"><p className="small muted">No screening runs yet.</p></div>}
      </section>
    </div>
  );
};

export default DashboardPage;
