import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BarChart3, Check, ChevronRight, MoreHorizontal, RotateCcw, Trash2, Upload, UserPlus } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import { useJobProfile } from '../../hooks/useJobProfile';
import { useDeleteProfile } from '../../hooks/useJobProfiles';
import { useCandidates, useResetCandidates } from '../../hooks/useCandidates';
import { useContinueScreening, useScreeningRun, useScreeningRuns, useStartScreening, useStopScreening } from '../../hooks/useScreening';
import { CandidateUploadPanel } from '../../components/CandidateUploadPanel';
import { AddCandidateModal } from '../../components/AddCandidateModal';
import { RescreenDialog } from '../../components/RescreenDialog';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { formatDateTime } from '../../lib/format';
import { CriteriaStep } from './CriteriaStep';
import { ResultsStep } from './ResultsStep';

type Step = 1 | 2 | 3;
const STEPS: [Step, string][] = [[1, 'JD criteria'], [2, 'Upload candidates'], [3, 'Results']];
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const ProfileDetailPage: React.FC = () => {
  const { profileId } = useParams<{ profileId: string }>();
  const { data: profile, isLoading } = useJobProfile(profileId);
  const { data: candidates, isLoading: candidatesLoading } = useCandidates(profileId);
  const startScreening = useStartScreening(profileId);
  const resetCandidates = useResetCandidates(profileId);
  const deleteProfile = useDeleteProfile();
  const stopScreening = useStopScreening(profileId);
  const continueScreening = useContinueScreening(profileId);
  const { data: screeningRuns } = useScreeningRuns(profileId);
  const navigate = useNavigate();
  const toast = useToast();
  const qc = useQueryClient();

  const [runId, setRunId] = useState<string | null>(null);
  const [screeningError, setScreeningError] = useState<string | null>(null);
  const { data: run } = useScreeningRun(profileId, runId);
  const runActive = run?.status === 'running' || run?.status === 'stopping';

  // Until the user picks a step, a profile with candidates opens on Results; a fresh JD starts at the criteria.
  const [stepOverride, setStepOverride] = useState<Step | null>(null);
  const hasCandidates = (candidates?.length ?? 0) > 0;
  const step: Step = stepOverride ?? (hasCandidates ? 3 : 1);

  const [uploadPhase, setUploadPhase] = useState<'idle' | 'uploading' | 'error'>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [runFilter, setRunFilter] = useState('all');
  const [rescreen, setRescreen] = useState<{ runId?: string } | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [confirm, setConfirm] = useState<'all' | 'these' | 'profile' | null>(null);
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const outdatedCount = (candidates ?? []).filter((c) => c.results_outdated).length;
  const outdatedPrompted = useRef(false);
  useEffect(() => {
    if (outdatedCount === 0) outdatedPrompted.current = false;
    else if (step === 3 && !runActive && !outdatedPrompted.current) { outdatedPrompted.current = true; setRescreen({}); }
  }, [outdatedCount, step, runActive]);

  // Refresh the table and Home when a run ends, and stream results in while it runs.
  useEffect(() => {
    if (run?.status === 'completed' || run?.status === 'stopped' || run?.status === 'failed') {
      qc.invalidateQueries({ queryKey: ['candidates', profileId] });
      qc.invalidateQueries({ queryKey: ['dashboard-summary'] });
      qc.invalidateQueries({ queryKey: ['screening-runs', profileId] });
      qc.invalidateQueries({ queryKey: ['resume-fetch-status', profileId] });
    }
  }, [run?.status, profileId, qc]);
  useEffect(() => {
    if (runActive && run && run.processed_count > 0) qc.invalidateQueries({ queryKey: ['candidates', profileId] });
  }, [run?.processed_count, run?.status, profileId, qc, runActive, run]);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false); };
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  // Sliding pill under the selected step tab.
  const tabsRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const sel = tabsRef.current?.querySelector<HTMLElement>('.tab[aria-selected="true"]');
    if (sel && indRef.current) { indRef.current.style.width = `${sel.offsetWidth}px`; indRef.current.style.transform = `translateX(${sel.offsetLeft}px)`; }
  }, [step, profile, hasCandidates]);

  if (isLoading || candidatesLoading) return <p className="small muted">Loading job profile…</p>;
  if (!profile) return <p className="small fail">Job profile not found.</p>;

  const all = candidates ?? [];
  const scoped = all.filter((c) => runFilter === 'all' || c.last_screening_run_id === runFilter);
  const selectedRun = runFilter === 'all' ? undefined : screeningRuns?.find((r) => r.id === runFilter);
  const resumableRun = [run, ...(screeningRuns ?? [])].find((r) => r?.remaining_candidates) ?? undefined;
  const busy = runActive || uploadPhase === 'uploading' || startScreening.isPending;

  const start = async (force = false, scopeRunId?: string, outdated = false) => {
    setScreeningError(null); setRunId(null); setRescreen(null);
    try {
      const r = await startScreening.mutateAsync({ force, runId: scopeRunId, outdated });
      setRunId(r.id);
      if (scopeRunId) setRunFilter('all');
      qc.invalidateQueries({ queryKey: ['screening-runs', profileId] });
      setStepOverride(3);
    } catch (err: any) {
      setScreeningError(err?.detail || err?.message || 'Something went wrong while starting screening. Please try again, or contact IT support if it keeps happening.');
    }
  };
  const doContinue = async (id: string) => {
    setScreeningError(null); setRescreen(null);
    try { const r = await continueScreening.mutateAsync(id); setRunId(r.id); }
    catch (err: any) { setScreeningError(err?.detail || err?.message || 'Could not continue the screening. Please try again.'); }
  };

  const doDelete = async () => {
    const kind = confirm;
    try {
      if (kind === 'profile') { await deleteProfile.mutateAsync(profile.id); navigate('/recruitment'); return; }
      if (kind === 'all') { await resetCandidates.mutateAsync(undefined); setRunId(null); setStepOverride(2); toast('Candidates deleted', 'The JD and its criteria stay saved.'); }
      if (kind === 'these' && selectedRun) { await resetCandidates.mutateAsync(selectedRun.id); setRunFilter('all'); toast('Candidates deleted'); }
    } catch (err: any) {
      toast('Could not delete', err?.detail || err?.message || 'Unknown error', 'danger');
    } finally { setConfirm(null); }
  };

  const reachable = (n: Step) => (n === 3 ? hasCandidates || !!runId || uploadPhase !== 'idle' || step === 3 : true);
  const stepDone = (n: Step) => step > n || (n < 3 && hasCandidates && step !== n);
  const item = (label: string, Icon: React.ElementType, onClick: () => void, o: { danger?: boolean; disabled?: boolean } = {}) => (
    <button className={`menu-item ${o.danger ? 'danger' : ''}`} role="menuitem" type="button" disabled={o.disabled} onClick={() => { setMenu(false); onClick(); }}>
      <Icon className="ic ic-sm" /><span>{label}</span>
    </button>
  );

  return (
    <div className="stack-lg">
      <div className="stack" style={{ gap: 10 }}>
        <nav className="crumbs" aria-label="Breadcrumb"><Link to="/recruitment">Job profiles</Link><ChevronRight className="ic ic-sm" /><span>{profile.title}</span></nav>
        <div className="page-head">
          <div>
            <h2>{profile.title}</h2>
            <p>{profile.method_of_recruitment || 'Job profile'}{profile.pay_scale ? ` · ${profile.pay_scale}` : ''}{all.length ? ` · ${plural(all.length, 'candidate')}` : ''}</p>
          </div>
          <div className="row">
            <div className="menu-wrap" ref={menuRef}>
              <button className="btn btn-secondary" type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((m) => !m)}><MoreHorizontal className="ic" />More actions</button>
              {menu && (
                <div className="menu" role="menu">
                  <Link className="menu-item" role="menuitem" to={`/reports/${profile.id}`} onClick={() => setMenu(false)}><BarChart3 className="ic ic-sm" /><span>Full report</span></Link>
                  {item(hasCandidates ? 'Upload more' : 'Upload candidates', Upload, () => setStepOverride(2), { disabled: busy })}
                  {item('Add candidate', UserPlus, () => setAddOpen(true))}
                  {item('Re-screen all', RotateCcw, () => setRescreen({}), { disabled: busy || !hasCandidates })}
                  {selectedRun && item(`Re-screen these (${scoped.length})`, RotateCcw, () => setRescreen({ runId: selectedRun.id }), { disabled: busy || !scoped.length })}
                  <div className="menu-sep" role="separator" />
                  {selectedRun && item(`Delete these (${scoped.length})`, Trash2, () => setConfirm('these'), { danger: true, disabled: busy || !scoped.length })}
                  {item('Delete all candidates', Trash2, () => setConfirm('all'), { danger: true, disabled: busy || !hasCandidates })}
                  {item('Delete JD', Trash2, () => setConfirm('profile'), { danger: true })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <div className="tabs" role="tablist" aria-label="Job profile steps" ref={tabsRef}>
          <span className="tab-ind" aria-hidden="true" ref={indRef} />
          {STEPS.map(([n, label]) => (
            <button key={n} className="tab" role="tab" type="button" aria-selected={step === n} disabled={!reachable(n)} title={reachable(n) ? undefined : 'Upload candidates first'} onClick={() => setStepOverride(n)}>
              <span className={`step ${stepDone(n) ? 'done' : ''}`}>{stepDone(n) ? <Check className="ic" /> : n}</span>{label}
            </button>
          ))}
        </div>
      </div>

      {step === 1 && <CriteriaStep profile={profile} onConfirm={() => setStepOverride(2)} />}

      {step === 2 && (
        <CandidateUploadPanel
          profileId={profileId}
          candidateCount={all.length}
          onBack={() => setStepOverride(1)}
          onSkip={() => setStepOverride(3)}
          onUploadStart={() => { setUploadError(null); setScreeningError(null); setRunId(null); setUploadPhase('uploading'); setStepOverride(3); }}
          onUploaded={async () => { setUploadPhase('idle'); await start(false); }}
          onUploadError={(m) => { setUploadPhase('error'); setUploadError(m); }}
        />
      )}

      {step === 3 && (
        <ResultsStep
          profile={profile}
          candidates={all}
          run={run}
          screeningRuns={screeningRuns ?? []}
          runFilter={runFilter}
          uploadPhase={uploadPhase}
          uploadError={uploadError}
          screeningError={screeningError}
          starting={startScreening.isPending}
          onStart={() => start(false)}
          onStop={(id) => stopScreening.mutate(id)}
          onContinue={doContinue}
          onOpenRescreen={() => setRescreen({})}
          onBackToUpload={() => { setUploadPhase('idle'); setStepOverride(2); }}
          onGoUpload={() => setStepOverride(2)}
          onSetRunFilter={setRunFilter}
        />
      )}

      {addOpen && <AddCandidateModal profileId={profileId} onClose={() => setAddOpen(false)} />}
      {rescreen && (
        <RescreenDialog
          candidates={all.filter((c) => !rescreen.runId || c.last_screening_run_id === rescreen.runId)}
          screeningRuns={screeningRuns ?? []}
          scopeLabel={rescreen.runId && selectedRun ? `the screening of ${formatDateTime(selectedRun.started_at)}` : undefined}
          resumableRun={rescreen.runId ? undefined : resumableRun}
          busy={busy || continueScreening.isPending}
          onContinue={doContinue}
          onRescreenOutdated={() => start(true, rescreen.runId, true)}
          onRescreenAll={() => start(true, rescreen.runId)}
          onClose={() => setRescreen(null)}
        />
      )}
      {confirm && (
        <ConfirmDialog
          title={confirm === 'profile' ? `Delete "${profile.title}"?` : confirm === 'all' ? `Delete all ${plural(all.length, 'candidate')}?` : `Delete ${plural(scoped.length, 'candidate')}?`}
          confirm={confirm === 'profile' ? 'Delete JD' : 'Delete candidates'}
          busy={deleteProfile.isPending || resetCandidates.isPending}
          onClose={() => setConfirm(null)} onConfirm={doDelete}
          body={confirm === 'profile'
            ? 'This permanently removes the JD profile along with ALL its candidates, documents and screening results. This cannot be undone.'
            : confirm === 'all'
              ? 'Their documents and screening results are removed permanently. The JD and its criteria stay saved, so you can upload a fresh batch right away.'
              : `The candidates from the screening of ${selectedRun ? formatDateTime(selectedRun.started_at) : 'this run'} are removed permanently. Everyone else stays.`}
        />
      )}
      
    </div>
  );
};

export default ProfileDetailPage;
