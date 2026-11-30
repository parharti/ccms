import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, FileArchive, FileSpreadsheet, Link2, Loader2, Upload, X } from 'lucide-react';
import { useUploadCandidates, type UploadMode } from '../hooks/useCandidates';
import { ApiError } from '../context/AuthContext';
import type { CandidateUploadSummary } from '../types';

const fmtBytes = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

const MODES: { value: UploadMode; title: string; description: string; needs: string; art: [React.ElementType, string][] }[] = [
  { value: 'roster', title: 'Roster with resume links', description: 'Just the sheet. Resumes are fetched from its links automatically, for shortlisted candidates only.', needs: 'You add: the roster', art: [[FileSpreadsheet, 'Roster'], [Link2, 'Resume links']] },
  { value: 'resumes', title: 'Resumes ZIP only', description: 'No sheet. Each resume is one candidate, and their details are read from it.', needs: 'You add: the resumes ZIP', art: [[FileArchive, 'Resumes ZIP']] },
  { value: 'roster_resumes', title: 'Roster + resumes ZIP', description: 'The sheet plus a ZIP of resumes, matched to rows by name, email or phone.', needs: 'You add: roster + resumes ZIP', art: [[FileSpreadsheet, 'Roster'], [FileArchive, 'Resumes ZIP']] },
];

interface DropProps {
  label: string; hint: string; icon: React.ElementType; accept: string;
  file: File | null; onChange: (f: File | null) => void; disabled?: boolean;
}

/** One drag-and-drop / click-to-browse slot for a single required file. */
const Drop: React.FC<DropProps> = ({ label, hint, icon: Icon, accept, file, onChange, disabled }) => {
  const [drag, setDrag] = useState(false);
  if (file) {
    return (
      <div className="drop has">
        <div className="slot-ic"><CheckCircle2 className="ic" /></div>
        <strong>{file.name}</strong>
        <span className="small muted">{fmtBytes(file.size)} · {label}</span>
        <button className="btn btn-secondary btn-sm" type="button" title="Remove file" disabled={disabled} onClick={() => onChange(null)}><X className="ic ic-sm" />Remove</button>
      </div>
    );
  }
  return (
    <label className={`drop ${drag ? 'drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }} onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); const f = e.dataTransfer.files?.[0]; if (f && !disabled) onChange(f); }}>
      <div className="slot-ic"><Icon className="ic" /></div>
      <strong>{label}</strong>
      <span className="small muted">{hint}</span>
      <span className="slot-browse">Browse or drop here</span>
      <input type="file" hidden accept={accept} disabled={disabled} onChange={(e) => { onChange(e.target.files?.[0] || null); e.target.value = ''; }} />
    </label>
  );
};

interface Props {
  profileId?: string;
  candidateCount: number;
  actionLabel?: string;
  onBack: () => void;
  onSkip: () => void;
  /** Called the moment the upload begins, so the page can switch to Results. */
  onUploadStart?: () => void;
  /** Called after a successful upload, so the page can start screening. */
  onUploaded?: (summary: CandidateUploadSummary) => void;
  onUploadError?: (message: string) => void;
}

export const CandidateUploadPanel: React.FC<Props> = ({ profileId, candidateCount, actionLabel, onBack, onSkip, onUploadStart, onUploaded, onUploadError }) => {
  const upload = useUploadCandidates(profileId);
  const [mode, setMode] = useState<UploadMode>('roster');
  const [roster, setRoster] = useState<File | null>(null);
  const [zip, setZip] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{ total: number; replaced: number; complete: number; incomplete: number; missing: number; matched: number | null; unmatched: string[] } | null>(null);

  const needsRoster = mode !== 'resumes';
  const needsZip = mode !== 'roster';
  const can = (!needsRoster || !!roster) && (!needsZip || !!zip);
  const missing = needsRoster && !roster && needsZip && !zip ? 'Add the roster and the resumes ZIP to continue' : needsRoster && !roster ? 'Add the roster to continue' : 'Add the resumes ZIP to continue';
  const busy = upload.isPending;

  const go = async () => {
    if (!can) return;
    setError(null); setSummary(null);
    onUploadStart?.();
    try {
      const r = await upload.mutateAsync({ mode, excelFile: needsRoster ? roster : null, resumesZip: needsZip ? zip : null });
      setSummary({ total: r.total_candidates_found, replaced: r.replaced_candidates ?? 0, complete: r.documents_complete, incomplete: r.documents_incomplete, missing: r.no_documents_found, matched: r.resumes_matched ?? null, unmatched: r.unmatched_files ?? [] });
      setRoster(null); setZip(null);
      onUploaded?.(r);
    } catch (err) {
      const message = err instanceof ApiError ? err.detail : 'Something went wrong uploading candidates. Please try again.';
      setError(message);
      onUploadError?.(message);
    }
  };

  return (
    <div className="stack-lg">
      <button className="back" type="button" onClick={onBack}><ArrowLeft className="ic ic-sm" />Back to criteria</button>
      <section className="stack">
        <div><h3 className="sec-title">What are you uploading?</h3><p className="small muted">Pick the option that matches the files you have.</p></div>
        <fieldset className="opts" disabled={busy}>
          <legend className="sr-only">What are you uploading?</legend>
          {MODES.map((m) => {
            const on = mode === m.value;
            return (
              <label key={m.value} className={`optc ${on ? 'on' : ''}`}>
                <input type="radio" name="upload-mode" value={m.value} checked={on} onChange={() => { setMode(m.value); setError(null); }} />
                <span className="tick" aria-hidden="true">{on && <CheckCircle2 className="ic" />}</span>
                <span className="art" aria-hidden="true">{m.art.map(([Ic, l], i) => <React.Fragment key={l}>{i > 0 && <b>+</b>}<span title={l}><Ic className="ic" /></span></React.Fragment>)}</span>
                <h3>{m.title}</h3><p>{m.description}</p><span className="needs">{m.needs}</span>
              </label>
            );
          })}
        </fieldset>
      </section>

      <section className="stack">
        <h3 className="sec-title">Add {needsRoster && needsZip ? 'the two files' : 'the file'}</h3>
        <div className="drops">
          {needsRoster && <Drop label="Candidate roster" hint="The department's sheet or Google Form export · .xlsx, .xls or .csv" icon={FileSpreadsheet} accept=".xlsx,.xls,.csv,.txt" file={roster} onChange={setRoster} disabled={busy} />}
          {needsZip && <Drop label="Resumes ZIP" hint={mode === 'resumes' ? 'PDF or Word resumes, loose or one folder per candidate · .zip' : 'Resumes named with the candidate’s name, email or phone · .zip'} icon={FileArchive} accept=".zip" file={zip} onChange={setZip} disabled={busy} />}
        </div>
        <div className="card confirm-bar">
          <span className="small muted">{candidateCount ? `${plural(candidateCount, 'candidate')} already uploaded. Re-uploading the same roster replaces them.` : 'Screening starts as soon as the upload finishes.'}</span>
          <span className="row">
            {candidateCount > 0 && <button className="btn btn-ghost" type="button" onClick={onSkip}>Skip to results</button>}
            <button className="btn btn-primary" type="button" onClick={go} disabled={!can || busy}>
              {busy ? <><Loader2 className="ic spin" />Uploading candidates…</> : <><Upload className="ic" />{can ? (actionLabel ?? 'Upload & Start Screening') : missing}</>}
            </button>
          </span>
        </div>
        {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}
        {summary && (
          <div className="note note-success" style={{ flexDirection: 'column', gap: 8 }}>
            <span className="row strong pass"><CheckCircle2 className="ic ic-sm" />Last upload: {plural(summary.total, 'candidate')}</span>
            <div className="sum-chips">
              <span className="badge tone-success">{summary.complete} ready to screen</span>
              {summary.replaced > 0 && <span className="badge tone-neutral">{summary.replaced} existing replaced (will need re-screening)</span>}
              {summary.incomplete > 0 && <span className="badge tone-warning">{summary.incomplete} incomplete documents</span>}
              {summary.missing > 0 && <span className="badge tone-danger">{summary.missing} {mode === 'resumes' ? 'without a readable resume' : 'missing documents'}</span>}
              {summary.matched !== null && <span className="badge tone-neutral">{plural(summary.matched, 'resume')} matched to the roster</span>}
            </div>
            {summary.unmatched.length > 0 && (
              <div className="small"><p className="strong review">{plural(summary.unmatched.length, 'resume file')} matched no roster row. Rename them with the candidate’s name, email or phone and upload again:</p><p>{summary.unmatched.join(', ')}</p></div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default CandidateUploadPanel;
