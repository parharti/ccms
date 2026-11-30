import React, { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import type { SkillItem } from '../types';

const SKILL_WEIGHT_OPTIONS: { value: number; label: string }[] = [
  { value: 1, label: '1 (full)' },
  { value: 0.5, label: '0.5 (half)' },
  { value: 0, label: '0 (not scored)' },
];

/** Free-text mark (0-1) a RELATED skill earns; refused with a hint when out of range. */
const RelatedMarkInput: React.FC<{ value: number; onChange: (m: number) => void }> = ({ value, onChange }) => {
  const [text, setText] = useState(String(value));
  useEffect(() => setText(String(value)), [value]);
  const parsed = text.trim() === '' ? NaN : Number(text);
  const valid = Number.isFinite(parsed) && parsed >= 0 && parsed <= 1;
  const commit = () => {
    if (valid && parsed !== value) onChange(parsed);
    if (!valid) setText(String(value));
  };
  return (
    <label className="row small">
      <span className="strong">Mark for a related skill</span>
      <input className={`input input-sm ${valid ? '' : 'invalid'}`} style={{ width: 80 }} inputMode="decimal" value={text} title="Any number from 0 to 1"
        onChange={(e) => setText(e.target.value)} onBlur={commit}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); commit(); } }} />
      <span className={`xs ${valid ? 'muted' : 'fail'}`}>{valid ? 'Any value from 0 to 1, e.g. 0.2 (a similar tool, like Tableau for Power BI)' : 'Enter a number from 0 to 1'}</span>
    </label>
  );
};

/**
 * The skill criterion's individual skills. View mode is read-only pills; while a criterion is being edited
 * (`editableNames`) weights, names, the related mark and add/remove change the draft.
 */
export const SkillItemsEditor: React.FC<{
  items: SkillItem[];
  onChange?: (items: SkillItem[]) => void;
  editableNames?: boolean;
  relatedMark?: number | null;
  onRelatedMarkChange?: (mark: number) => void;
}> = ({ items, onChange, editableNames = false, relatedMark, onRelatedMarkChange }) => {
  const [newSkill, setNewSkill] = useState('');
  const rel = relatedMark ?? 0.5;
  const outOf = items.filter((i) => i.weight > 0).reduce((s, i) => s + i.weight, 0);
  const rule = `Same skill = 1 mark · related skill = ${rel} · none = 0, multiplied by the weight. Max score: ${outOf}`;

  if (!editableNames) {
    return (
      <div className="stack" style={{ gap: 6 }}>
        <p className="xs muted">{rule}</p>
        <ul className="skill-pills">{items.map((it, i) => <li key={i} className={it.weight === 0 ? 'zero' : ''}>{it.name}<span className="num">× {it.weight}</span></li>)}</ul>
      </div>
    );
  }
  const set = (next: SkillItem[]) => onChange?.(next);
  const setAt = (i: number, patch: Partial<SkillItem>) => set(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const add = () => {
    const name = newSkill.trim();
    if (!name || items.some((i) => i.name.toLowerCase() === name.toLowerCase())) return;
    set([...items, { name, weight: 1 }]);
    setNewSkill('');
  };
  return (
    <div className="stack" style={{ gap: 8 }}>
      <div className="row-between"><p className="small strong">Skills and weights</p><p className="xs muted">{rule}</p></div>
      {onRelatedMarkChange && <RelatedMarkInput value={rel} onChange={onRelatedMarkChange} />}
      {items.length === 0 && <p className="small muted">No skills listed yet.</p>}
      <ul className="skills-grid">
        {items.map((it, i) => (
          <li key={i} className={`skill-row ${it.weight === 0 ? 'zero' : ''}`}>
            <input className="input input-sm" style={{ flex: 1, minWidth: 0 }} value={it.name} aria-label="Skill name" onChange={(e) => setAt(i, { name: e.target.value })} />
            <select className="select input-sm" value={it.weight} aria-label="Weight" title="Weight of this skill in the skills score" onChange={(e) => setAt(i, { weight: Number(e.target.value) })}>
              {SKILL_WEIGHT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <button className="btn btn-ghost btn-icon btn-sm" style={{ width: 30 }} type="button" title="Remove this skill" aria-label={`Remove ${it.name}`} onClick={() => set(items.filter((_, j) => j !== i))}><X className="ic ic-sm" /></button>
          </li>
        ))}
      </ul>
      <div className="row">
        <input className="input input-sm" style={{ width: 240 }} placeholder="Add a skill, e.g. SQL" value={newSkill} onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button className="btn btn-secondary btn-sm" type="button" onClick={add}><Plus className="ic ic-sm" />Add skill</button>
      </div>
    </div>
  );
};
