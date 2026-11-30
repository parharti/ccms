import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, FileSpreadsheet, Loader2, Plus, Trash2 } from 'lucide-react';
import { ConfirmDialog } from './ui/ConfirmDialog';
import {
  useCreateDepartmentTemplate,
  useDeleteDepartmentTemplate,
  useDepartmentTemplates,
  useInspectSheet,
} from '../hooks/useDepartmentTemplates';
import { ApiError } from '../context/AuthContext';
import { TEMPLATE_FIELDS, type EvidenceMode, type SheetInspection } from '../types';

const NONE = '';

/**
 * Lists the department templates and lets an admin add one: upload a blank
 * or sample sheet, pick which column plays which role. No AI involved --
 * the admin knows the department's sheet.
 */
export const TemplateManager: React.FC = () => {
  const { data: templates } = useDepartmentTemplates();
  const inspect = useInspectSheet();
  const create = useCreateDepartmentTemplate();
  const remove = useDeleteDepartmentTemplate();

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [sheet, setSheet] = useState<SheetInspection | null>(null);
  const [fieldMap, setFieldMap] = useState<Record<string, string>>({});
  const [evidenceMode, setEvidenceMode] = useState<EvidenceMode>('declared_primary');
  const [resumePatterns, setResumePatterns] = useState('resume, cv');
  const [error, setError] = useState<string | null>(null);
  const [sheetName, setSheetName] = useState('');
  const [toDelete, setToDelete] = useState<{ id: string; name: string } | null>(null);

  const reset = () => {
    setOpen(false);
    setName('');
    setSheet(null);
    setFieldMap({});
    setEvidenceMode('declared_primary');
    setResumePatterns('resume, cv');
    setError(null);
    setSheetName('');
  };

  const errorText = (err: unknown) => (err instanceof ApiError ? err.detail : 'Something went wrong. Please try again.');

  const handleSheet = async (file: File | null) => {
    if (!file) return;
    setError(null);
    try {
      setSheet(await inspect.mutateAsync(file));
    } catch (err) {
      setError(errorText(err));
    }
  };

  const handleSave = async () => {
    setError(null);
    try {
      await create.mutateAsync({
        name: name.trim(),
        field_map: Object.fromEntries(TEMPLATE_FIELDS.map((f) => [f.key, fieldMap[f.key] || null])),
        header_row: sheet?.header_row ?? null,
        document_columns: {},
        resume_filename_patterns: resumePatterns.split(',').map((s) => s.trim()).filter(Boolean),
        evidence_mode: evidenceMode,
      });
      reset();
    } catch (err) {
      setError(errorText(err));
    }
  };

  const canSave = name.trim() && sheet && fieldMap.external_id && resumePatterns.trim();

  return (
    <section className="card card-pad stack">
      <div className="row-between">
        <h2 className="card-title"><FileSpreadsheet className="ic" />Department templates</h2>
        {!open && <button className="btn btn-secondary btn-sm" type="button" onClick={() => setOpen(true)}><Plus className="ic ic-sm" />New template</button>}
      </div>
      <p className="small muted">A template tells the system how a department's candidate sheet is laid out, so each department can keep its own column names.</p>

      <ul className="stack" style={{ listStyle: 'none', padding: 0, gap: 8 }}>
        {templates?.map((t) => (
          <li key={t.id} className="tmpl">
            <div style={{ minWidth: 0 }}>
              <p className="small strong">{t.name}</p>
              <p className="small muted">
                {t.evidence_mode === 'declared_primary' ? 'Application data + resume are the evidence' : 'Uploaded documents are the proof'}
                {t.description ? ` · ${t.description}` : ''}
              </p>
            </div>
            <button className="btn btn-ghost btn-icon" type="button" title="Delete template" aria-label={`Delete ${t.name}`} onClick={() => setToDelete({ id: t.id, name: t.name })}>
              <Trash2 className="ic" />
            </button>
          </li>
        ))}
      </ul>

      {open && (
        <div className="panel-soft">
          <label className="field"><span className="label">Template name</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Ministry of X" />
          </label>

          <div className="field"><span className="label">Blank or sample sheet</span>
            {sheet ? (
              <div className="slot-file" style={{ padding: '10px 12px' }}>
                <div className="slot-ic"><CheckCircle2 className="ic" /></div>
                <div className="slot-text"><strong>{sheetName}</strong><span>{sheet.headers.length} columns found</span></div>
              </div>
            ) : (
              <label className="slot">
                <div className="slot-ic"><FileSpreadsheet className="ic" /></div>
                <div className="slot-text"><strong>Choose a sheet</strong><span>.xlsx, .xls, .csv or .txt</span></div>
                <span className="slot-browse">Browse or drop</span>
                <input type="file" className="sr-only" accept=".xlsx,.xls,.csv,.txt" onChange={(e) => { setSheetName(e.target.files?.[0]?.name ?? ''); handleSheet(e.target.files?.[0] ?? null); }} />
              </label>
            )}
            {inspect.isPending && <span className="small muted row"><Loader2 className="ic ic-sm spin" />Reading columns…</span>}
          </div>

          {sheet && (
            <>
              <div className="stack" style={{ gap: 10 }}>
                {TEMPLATE_FIELDS.map((f) => (
                  <label key={f.key} className="map-row">
                    <span className="small strong">{f.label}{f.required ? ' *' : ''}</span>
                    <select className="select" value={fieldMap[f.key] ?? NONE} onChange={(e) => setFieldMap((m) => ({ ...m, [f.key]: e.target.value }))}>
                      <option value={NONE}>— not in this sheet —</option>
                      {sheet.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <p className="small muted">Every other column is still sent to the screening as application data.</p>
              <label className="field"><span className="label">Resume file name contains</span>
                <input className="input" value={resumePatterns} onChange={(e) => setResumePatterns(e.target.value)} />
                <span className="hint">Comma-separated. Identifies the resume inside each candidate's folder.</span>
              </label>
              <label className="field"><span className="label">What counts as evidence?</span>
                <select className="select" style={{ width: '100%' }} value={evidenceMode} onChange={(e) => setEvidenceMode(e.target.value as EvidenceMode)}>
                  <option value="declared_primary">Application data + resume (no proof documents collected)</option>
                  <option value="documents_primary">Uploaded certificates and letters are the proof</option>
                </select>
              </label>
            </>
          )}

          {error && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{error}</span></div>}

          <div className="row" style={{ justifyContent: 'flex-end' }}>
            <button className="btn btn-secondary" type="button" onClick={reset}>Cancel</button>
            <button className="btn btn-primary" type="button" onClick={handleSave} disabled={!canSave || create.isPending}>{create.isPending ? 'Saving…' : 'Save template'}</button>
          </div>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog title={`Delete "${toDelete.name}"?`} body="Already uploaded candidates are not affected." confirm="Delete template"
          busy={remove.isPending} onClose={() => setToDelete(null)}
          onConfirm={() => remove.mutate(toDelete.id, { onSettled: () => setToDelete(null) })} />
      )}
    </section>
  );
};

export default TemplateManager;
