import React from 'react';
import { Target } from 'lucide-react';
import type { CandidateReviewDetail, JobProfile } from '../types';

interface Section {
  key: string;
  label: string;
  /** 0-100, null = could not be scored for this candidate. */
  value: number | null;
  weight: number;
  detail?: string | null;
  evidence?: string | null;
  source?: string | null;
}

/** Same rules as the backend's compute_section_scores / compute_suitability. */
function buildSections(review: CandidateReviewDetail, profile: JobProfile): Section[] {
  const skillPcts = review.evaluations
    .filter((e) => e.criterion_type === 'skill' && e.match_percentage != null)
    .map((e) => e.match_percentage as number);
  const points: Record<string, number> = { pass: 100, needs_review: 50, fail: 0 };
  const desirable = review.evaluations
    .filter((e) => !e.is_essential && (e.criterion_type === 'education' || e.criterion_type === 'other'))
    .map((e) => points[e.result] ?? 0);
  const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

  const sections: Section[] = [
    { key: 'skills', label: 'Technical skills', value: avg(skillPcts), weight: profile.weight_skills ?? 40 },
    { key: 'desirable', label: 'Desirable items', value: avg(desirable), weight: profile.weight_desirable ?? 15 },
  ];
  const scores = new Map((review.competency_scores ?? []).map((s) => [s.key, s]));
  for (const comp of profile.competencies ?? []) {
    const s = comp.key ? scores.get(comp.key) : undefined;
    sections.push({
      key: comp.key ?? comp.name,
      label: comp.name,
      value: s ? s.score * 20 : null,
      weight: comp.weight,
      detail: s ? `${s.score} / 5${s.reason ? ` — ${s.reason}` : ''}` : null,
      evidence: s?.evidence,
      source: s?.document ? `${s.document}${s.page ? `, p. ${s.page}` : ''}` : null,
    });
  }
  return sections.filter((s) => s.weight > 0);
}

/** Splits a label into lines of at most `max` characters, breaking on spaces. */
function wrapLabel(label: string, max = 14): string[] {
  const lines: string[] = [];
  for (const word of label.split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last !== undefined && `${last} ${word}`.length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

const RadarChart: React.FC<{ sections: Section[] }> = ({ sections }) => {
  // Wide canvas with generous margins so every label fits in full.
  const width = 460;
  const height = 380;
  const cx = width / 2;
  const cy = height / 2 + 6;
  const r = 110;
  const n = sections.length;
  const angle = (i: number) => -Math.PI / 2 + (2 * Math.PI * i) / n;
  const point = (i: number, v: number) => [cx + Math.cos(angle(i)) * r * v, cy + Math.sin(angle(i)) * r * v];
  const ring = (v: number) => sections.map((_, i) => point(i, v).join(',')).join(' ');
  const shape = sections.map((s, i) => point(i, (s.value ?? 0) / 100).join(',')).join(' ');

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="radar" role="img" aria-label="Candidate score by field">
      {[0.25, 0.5, 0.75, 1].map((v) => (
        <polygon key={v} points={ring(v)} fill="none" stroke="var(--border)" strokeWidth={1} />
      ))}
      {[50, 100].map((v) => (
        <text key={v} x={cx + 4} y={cy - r * (v / 100) + 11} fontSize={10} fill="var(--muted)">
          {v}%
        </text>
      ))}
      {sections.map((_, i) => {
        const [x, y] = point(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth={1} />;
      })}
      <polygon points={shape} fill="var(--foreground)" fillOpacity={0.12} stroke="var(--foreground)" strokeWidth={2} strokeLinejoin="round" />
      {sections.map((s, i) => {
        const [x, y] = point(i, (s.value ?? 0) / 100);
        return <circle key={s.key} cx={x} cy={y} r={4} fill="var(--foreground)" />;
      })}
      {sections.map((s, i) => {
        const [x, y] = point(i, 1.14);
        const cos = Math.cos(angle(i));
        const sin = Math.sin(angle(i));
        const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end';
        const lines = wrapLabel(s.label);
        const lineHeight = 14;
        const blockHeight = (lines.length + 1) * lineHeight;
        // Labels above the chart grow upward, below it downward, at the sides centred.
        const top = sin < -0.2 ? y - blockHeight + lineHeight / 2 : sin > 0.2 ? y + lineHeight / 2 : y - blockHeight / 2 + lineHeight / 2;
        return (
          <text key={s.key} x={x} y={top} textAnchor={anchor} fontSize={12} fill="var(--foreground)">
            {lines.map((line, j) => (
              <tspan key={j} x={x} dy={j === 0 ? 0 : lineHeight} fontWeight={600}>
                {line}
              </tspan>
            ))}
            <tspan x={x} dy={lineHeight} fontWeight={700} fill="var(--muted-strong)">
              {s.value != null ? `${Math.round(s.value)}%` : 'not scored'}
            </tspan>
          </text>
        );
      })}
    </svg>
  );
};

/**
 * The candidate's profile across every scored section -- skills, desirable
 * items and the post's competencies (projects, leadership, communication,
 * ...) -- as a radar chart plus a breakdown of how each section adds up to
 * the suitability score out of 100.
 */
export const CompetencyProfileCard: React.FC<{ review: CandidateReviewDetail; profile: JobProfile }> = ({ review, profile }) => {
  const sections = buildSections(review, profile);
  if (!sections.length || review.status === 'not_evaluated') return null;
  const scoredWeight = sections.filter((s) => s.value != null).reduce((a, s) => a + s.weight, 0);
  const totalWeight = sections.reduce((a, s) => a + s.weight, 0);
  const assessed = review.competency_scores != null;

  return (
    <section className="card card-pad stack">
      <div className="row-between"><h3 className="card-title"><Target className="ic" />Competency profile</h3><span className="small muted">How the suitability score adds up</span></div>
      {!assessed && <p className="small muted">Competencies are scored for eligible and needs-review candidates. Re-screen this candidate to score them.</p>}
      <div className="radar-wrap">
        {sections.length >= 3 ? <RadarChart sections={sections} /> : <div />}
        <ul className="stack" style={{ listStyle: 'none', padding: 0, minWidth: 0 }}>
          {sections.map((s) => {
            const earned = s.value != null ? (s.value * s.weight) / 100 : null;
            return (
              <li key={s.key} className="stack" style={{ gap: 4 }}>
                <div className="row-between small"><span className="strong">{s.label}</span><span className="muted num">{earned != null ? `${Number(earned.toFixed(1))} / ${s.weight}` : `not scored / ${s.weight}`}</span></div>
                <div className="sbar"><span style={{ width: `${s.value ?? 0}%` }} /></div>
                {s.detail && <p className="xs fg">{s.detail}</p>}
                {s.evidence && <p className="xs muted"><em>“{s.evidence}”</em>{s.source ? ` · ${s.source}` : ''}</p>}
              </li>
            );
          })}
        </ul>
      </div>
      {scoredWeight < totalWeight && scoredWeight > 0 && <p className="xs muted">Fields marked “not scored” are left out and the score is scaled to 100 over the rest.</p>}
    </section>
  );
};

export default CompetencyProfileCard;
