import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Award, Briefcase, Calendar, ChevronDown, Edit2, FileText, Plus, Save, SlidersHorizontal, Tag, Trash2 } from 'lucide-react';
import { useAddCriterion, useDeleteCriterion, useUpdateCriterion, useUpdateProfileSettings } from '../../hooks/useJobProfile';
import { SkillItemsEditor } from '../../components/SkillItemsEditor';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { ApiError } from '../../context/AuthContext';
import type { Competency, Criterion, JobProfile, SkillItem } from '../../types';

const TYPES = ['age', 'education', 'experience', 'skill', 'other'];
const TYPE_IC: Record<string, React.ComponentType<{ className?: string }>> = { age: Calendar, education: Award, experience: Briefcase, skill: SlidersHorizontal, other: Tag };

interface Draft {
  type: string;
  description: string;
  is_essential: boolean;
  required_match_percentage: number | null;
  skill_items: SkillItem[];
  related_mark: number | null;
}
const blank = (): Draft => ({ type: 'other', description: '', is_essential: true, required_match_percentage: null, skill_items: [], related_mark: null });
const fromCriterion = (c: Criterion): Draft => ({
  type: c.type, description: c.description, is_essential: c.is_essential,
  required_match_percentage: c.required_match_percentage ?? null, skill_items: c.skill_items ?? [], related_mark: c.related_mark ?? null,
});

interface Rules { tol: string; thr: string; wS: string; wD: string; comps: Competency[]; rank: boolean }
const rulesOf = (p: JobProfile): Rules => ({
  tol: String(p.experience_tolerance_years ?? 2), thr: String(p.exception_skills_threshold ?? 80),
  wS: String(p.weight_skills ?? 40), wD: String(p.weight_desirable ?? 15),
  comps: (p.competencies ?? []).map((c) => ({ ...c })), rank: p.rank_by_suitability ?? true,
});

function CriterionForm({ d, set, title, onCancel }: { d: Draft; set: (p: Partial<Draft>) => void; title: string; onCancel: () => void }) {
  return (
    <div className="stack">
      <div className="row-between"><p className="small strong">{title}</p><button className="btn btn-ghost btn-sm" type="button" onClick={onCancel}>Cancel</button></div>
      <div className="grid2">
        <label className="field"><span className="label">Type</span>
          <select className="select" style={{ width: '100%' }} value={d.type} onChange={(e) => set({ type: e.target.value, is_essential: e.target.value === 'skill' ? false : d.is_essential })}>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </label>
        <label className="check" style={{ alignSelf: 'end', minHeight: 40 }}><input type="checkbox" checked={d.is_essential} onChange={(e) => set({ is_essential: e.target.checked })} />Must-have</label>
      </div>
      {d.type === 'skill' && d.is_essential && (
        <label className="row small"><span className="strong">Minimum match % to qualify:</span>
          <input className="input input-sm" style={{ width: 90 }} type="number" min={1} max={100} placeholder="e.g. 60" value={d.required_match_percentage ?? ''}
            onChange={(e) => set({ required_match_percentage: e.target.value === '' ? null : Number(e.target.value) })} />
          <span className="xs muted">Candidates below this score will be marked not eligible.</span>
        </label>
      )}
      <label className="field"><span className="label">Description</span>
        <textarea className="textarea" value={d.description} placeholder="Describe the criterion…" required onChange={(e) => set({ description: e.target.value })} />
      </label>
      {d.type === 'skill' && <SkillItemsEditor editableNames items={d.skill_items} onChange={(skill_items) => set({ skill_items })} relatedMark={d.related_mark} onRelatedMarkChange={(related_mark) => set({ related_mark })} />}
    </div>
  );
}

/** Step 1: review the JD criteria, edit anything, optional advanced scoring rules, then confirm. One Save covers everything. */
export const CriteriaStep: React.FC<{ profile: JobProfile; onConfirm: () => void }> = ({ profile, onConfirm }) => {
  const add = useAddCriterion(profile.id);
  const update = useUpdateCriterion(profile.id);
  const remove = useDeleteCriterion(profile.id);
  const settings = useUpdateProfileSettings(profile.id);
  const toast = useToast();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(blank());
  const [adding, setAdding] = useState(false);
  const [newC, setNewC] = useState<Draft>(blank());
  const [rules, setRules] = useState<Rules>(() => rulesOf(profile));
  const [rulesDirty, setRulesDirty] = useState(false);
  const [advOpen, setAdvOpen] = useState(false);
  const [toDelete, setToDelete] = useState<Criterion | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => { if (!rulesDirty) setRules(rulesOf(profile)); }, [profile, rulesDirty]);

  const dirty = !!editingId || adding || rulesDirty;
  const total = (Number(rules.wS) || 0) + (Number(rules.wD) || 0) + rules.comps.reduce((a, c) => a + (Number(c.weight) || 0), 0);
  const badTotal = rulesDirty && total !== 100;
  const must = profile.criteria.filter((c) => c.is_essential && !(c.type === 'skill' && c.required_match_percentage == null)).length;
  const sorted = useMemo(() => profile.criteria.slice().sort((a, b) => a.display_order - b.display_order), [profile.criteria]);

  const setRule = (patch: Partial<Rules>) => { setRules((r) => ({ ...r, ...patch })); setRulesDirty(true); };
  const setComp = (i: number, patch: Partial<Competency>) => setRule({ comps: rules.comps.map((c, j) => (j === i ? { ...c, ...patch } : c)) });

  const discard = () => { setEditingId(null); setAdding(false); setNewC(blank()); setRulesDirty(false); setRules(rulesOf(profile)); };
  const normalise = (d: Draft) => (d.type === 'skill'
    ? { ...d, skill_items: d.skill_items.length ? d.skill_items : null }
    : { ...d, skill_items: null, related_mark: null, required_match_percentage: d.is_essential ? d.required_match_percentage : null });

  const save = async () => {
    if ((adding && !newC.description.trim()) || (editingId && !draft.description.trim())) {
      toast('Add a description first', 'Or press Cancel on that criterion.', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (adding) await add.mutateAsync(normalise(newC) as never);
      if (editingId) await update.mutateAsync({ criterionId: editingId, payload: normalise(draft) as never });
      if (rulesDirty) {
        await settings.mutateAsync({
          experience_tolerance_years: Number(rules.tol), exception_skills_threshold: Number(rules.thr),
          weight_skills: Number(rules.wS), weight_desirable: Number(rules.wD),
          competencies: rules.comps.filter((c) => c.name.trim()).map((c) => ({ ...c, name: c.name.trim(), weight: Number(c.weight) || 0 })),
          rank_by_suitability: rules.rank,
        });
      }
      discard();
      toast('Changes saved', 'They apply on the next screening.');
    } catch (err) {
      toast('Could not save', err instanceof ApiError ? err.detail : 'Please try again.', 'danger');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <section className="stack" style={{ minWidth: 0 }}>
        <div className="row-between">
          <div>
            <h3 className="sec-title">Criteria from the JD</h3>
            <p className="small muted">Must-have criteria decide eligibility; the rest only rank.</p>
          </div>
          <button className="btn btn-secondary" type="button" disabled={adding} onClick={() => setAdding(true)}><Plus className="ic" />Add criterion</button>
        </div>

        {adding && <div className="card card-pad editing"><CriterionForm d={newC} set={(p) => setNewC((c) => ({ ...c, ...p }))} title="New criterion" onCancel={() => { setAdding(false); setNewC(blank()); }} /></div>}

        {sorted.map((c) => {
          if (editingId === c.id) {
            return <div key={c.id} className="card card-pad editing"><CriterionForm d={draft} set={(p) => setDraft((d) => ({ ...d, ...p }))} title="Editing criterion" onCancel={() => setEditingId(null)} /></div>;
          }
          const scoredOnly = !c.is_essential || (c.type === 'skill' && c.required_match_percentage == null);
          const Icon = TYPE_IC[c.type] || Tag;
          return (
            <article key={c.id} className="card critc">
              <span className="crit-ic"><Icon className="ic" /></span>
              <div className="stack" style={{ gap: 8, minWidth: 0, flex: 1 }}>
                <div className="row-between" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
                  <div className="crit-chips">
                    <span className="ctype">{c.type}</span>
                    {!scoredOnly && <span className="cmust">Must-have</span>}
                    {c.type === 'skill' && c.is_essential && c.required_match_percentage != null && <span className="cmin">Minimum {c.required_match_percentage}% match required</span>}
                    {scoredOnly && <span className="chip" style={{ height: 22, fontSize: 12 }}>Scored, doesn’t decide eligibility</span>}
                  </div>
                  <div className="row" style={{ flex: 'none', gap: 2 }}>
                    <button className="btn btn-ghost btn-icon btn-sm" style={{ width: 34 }} type="button" title="Edit criterion" aria-label="Edit criterion" disabled={!!editingId} onClick={() => { setEditingId(c.id); setDraft(fromCriterion(c)); }}><Edit2 className="ic ic-sm" /></button>
                    <button className="btn btn-ghost btn-icon btn-sm" style={{ width: 34, color: 'var(--danger-text)' }} type="button" title="Delete criterion" aria-label="Delete criterion" onClick={() => setToDelete(c)}><Trash2 className="ic ic-sm" /></button>
                  </div>
                </div>
                <p className="fg" style={{ fontSize: 15 }}>{c.description}</p>
                {c.type === 'skill' && c.skill_items && <SkillItemsEditor items={c.skill_items} relatedMark={c.related_mark} />}
              </div>
            </article>
          );
        })}
        {sorted.length === 0 && <div className="card empty"><div className="empty-ic"><FileText className="ic" /></div><p className="strong">No criteria yet</p><p className="small muted">Add one above.</p></div>}
      </section>

      <details className="card adv-card" id="adv-rules" open={advOpen} onToggle={(e) => setAdvOpen((e.currentTarget as HTMLDetailsElement).open)}>
        <summary>
          <span className="adv-t"><SlidersHorizontal className="ic" /><span><span className="strong">Advanced scoring rules</span>
            <span className="small muted" style={{ display: 'block' }}>{profile.experience_tolerance_years ?? 2}-year tolerance · {profile.exception_skills_threshold ?? 80}% for “strong” · optional, the defaults work for most jobs</span></span></span>
          <span className="adv-chev"><ChevronDown className="ic" /></span>
        </summary>
        <div className="adv-body stack">
          <label className="field"><span className="label">Experience tolerance (years)</span>
            <input className="input" type="number" min={0} step="0.5" value={rules.tol} onChange={(e) => setRule({ tol: e.target.value })} />
            <span className="hint">Short of a must-have experience requirement by up to this much → needs review instead of rejected.</span></label>
          <label className="field"><span className="label">Skills match for “strong candidate” (%)</span>
            <input className="input" type="number" min={0} value={rules.thr} onChange={(e) => setRule({ thr: e.target.value })} />
            <span className="hint">Within the tolerance and at least this skills match → tagged “Strong candidate, with exception”.</span></label>
          <div className="stack" style={{ gap: 8 }}>
            <div className="row-between"><p className="small strong">Scoring marks</p><span className={`small strong num ${total === 100 ? 'pass' : 'fail'}`}>{total} / 100</span></div>
            <ul className="marks">
              <li><span className="name">Technical skills</span><input className="input input-sm num" type="number" min={0} max={100} value={rules.wS} aria-label="Technical skills marks" onChange={(e) => setRule({ wS: e.target.value })} /><span style={{ width: 32 }} /></li>
              <li><span className="name">Desirable items</span><input className="input input-sm num" type="number" min={0} max={100} value={rules.wD} aria-label="Desirable items marks" onChange={(e) => setRule({ wD: e.target.value })} /><span style={{ width: 32 }} /></li>
              {rules.comps.map((c, i) => (
                <li key={c.key ?? `new-${i}`}>
                  <input className="input input-sm" style={{ flex: 1, minWidth: 0 }} value={c.name} placeholder="Field name" aria-label="Field name" onChange={(e) => setComp(i, { name: e.target.value, description: '' })} />
                  <input className="input input-sm num" type="number" min={0} max={100} value={c.weight} aria-label={`${c.name || 'Field'} marks`} onChange={(e) => setComp(i, { weight: e.target.value === '' ? 0 : Number(e.target.value) })} />
                  <button className="btn btn-ghost btn-icon btn-sm" style={{ width: 32 }} type="button" aria-label={`Remove ${c.name}`} onClick={() => setRule({ comps: rules.comps.filter((_, j) => j !== i) })}><Trash2 className="ic ic-sm" /></button>
                </li>
              ))}
            </ul>
            <button className="btn-link" type="button" style={{ alignSelf: 'flex-start' }} onClick={() => setRule({ comps: [...rules.comps, { name: '', description: '', weight: 0 }] })}><Plus className="ic ic-sm" />Add field</button>
          </div>
          <label className="check"><input type="checkbox" checked={rules.rank} onChange={(e) => setRule({ rank: e.target.checked })} />Rank results by suitability score by default</label>
        </div>
      </details>

      <div className="step-pad" aria-hidden="true" />
      {dirty ? (
        <div className="card step-bar dirty" id="confirm-bar">
          <p className="small strong">{badTotal ? <span className="fail">Scoring marks add up to {total}. They must total 100.</span> : 'You have unsaved changes.'}</p>
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <button className="btn btn-ghost" type="button" onClick={discard} disabled={saving}>Discard</button>
            <button className="btn btn-primary" type="button" onClick={save} disabled={badTotal || saving}><Save className="ic" />{saving ? 'Saving…' : 'Save changes'}</button>
          </div>
        </div>
      ) : (
        <div className="card step-bar" id="confirm-bar">
          <p className="small muted">{must} must-have {must === 1 ? 'criterion' : 'criteria'} · {profile.exception_skills_threshold ?? 80}% skills match counts as “strong”</p>
          <button className="btn btn-primary" type="button" disabled={profile.criteria.length === 0} onClick={onConfirm}>Confirm criteria<ArrowRight className="ic" /></button>
        </div>
      )}

      {toDelete && (
        <ConfirmDialog title="Delete this criterion?" confirm="Delete criterion" busy={remove.isPending} onClose={() => setToDelete(null)}
          body={`“${toDelete.description}”\n\nIts results will disappear from past screening breakdowns; candidates keep their current status until re-screened.`}
          onConfirm={async () => {
            try { await remove.mutateAsync(toDelete.id); setToDelete(null); }
            catch (err) { setToDelete(null); toast('Could not delete criterion', err instanceof ApiError ? err.detail : 'Unknown error', 'danger'); }
          }} />
      )}
    </div>
  );
};
