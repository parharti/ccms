import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle, ArrowLeft, ArrowRight, Award, BookOpen, Calendar, CheckCircle2, ChevronRight, FileText, HelpCircle, Info, Landmark,
  Mail, Phone, Play, Printer, RotateCcw, ShieldCheck, Sheet, Tag, Trash2, User, XCircle,
} from 'lucide-react';
import { useCandidateReview, useOverrideStatus } from '../../hooks/useReview';
import { useEvaluateCandidate } from '../../hooks/useScreening';
import { useJobProfile } from '../../hooks/useJobProfile';
import { useCandidates, useDeleteCandidate } from '../../hooks/useCandidates';
import { StatusBadge } from '../../components/StatusBadge';
import { CompetencyProfileCard } from '../../components/CompetencyProfileCard';
import { CandidateSkeleton } from '../../components/ui/Skeleton';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { useToast } from '../../components/ui/Toast';
import { formatDate, formatDateTime, statusLabel } from '../../lib/format';
import { BASE_URL } from '../../lib/api';
import { rankCandidates, resultGroup } from '../../lib/ranking';
import { formatSkillScore, skillScore } from '../../lib/skillScore';
import type { CandidateReviewDetail, ReviewDocument, SkillMark } from '../../types';

const LEVEL: Record<SkillMark['level'], [string, string]> = { same: ['Same skill', 'pass'], related: ['Related skill', 'review'], none: ['Not found', 'fail'] };
const SOURCE_LABEL: Record<string, string> = { sheet: 'Sheet', resume: 'Resume', both: 'Sheet + resume' };
const CRIT_NAME: Record<string, string> = { age: 'Age', education: 'Qualification', experience: 'Experience', skill: 'Skills', other: 'Other' };
const OVERRIDE_OPTIONS = ['eligible', 'not_eligible', 'needs_review'] as const;
const RING_C = 2 * Math.PI * 44;

const SkillMarksTable: React.FC<{ marks: SkillMark[]; sectionWeight?: number | null }> = ({ marks, sectionWeight }) => {
  const score = skillScore(marks, sectionWeight);
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead><tr><th>JD skill</th><th>Candidate has</th><th>Match</th><th>Found in</th><th style={{ textAlign: 'right' }}>Mark × weight</th><th style={{ textAlign: 'right' }}>Points</th></tr></thead>
        <tbody>
          {marks.map((m) => (
            <tr key={m.skill} style={m.weight === 0 ? { opacity: 0.6 } : undefined}>
              <td className="strong">{m.skill}</td>
              <td>{m.candidate_skill || '—'}{m.reason && <p className="cell-sub">{m.reason}</p>}</td>
              <td className={`${LEVEL[m.level][1]} strong`} style={{ whiteSpace: 'nowrap' }}>{LEVEL[m.level][0]}</td>
              <td className="muted">{m.source ? SOURCE_LABEL[m.source] ?? m.source : '—'}</td>
              <td style={{ textAlign: 'right' }} className="muted num">{m.weight === 0 ? 'not scored' : `${m.mark} × ${m.weight}`}</td>
              <td style={{ textAlign: 'right' }} className="strong num">{m.weight === 0 ? '—' : m.points}</td>
            </tr>
          ))}
          <tr><td colSpan={5} style={{ textAlign: 'right' }} className="strong">Skills score</td><td style={{ textAlign: 'right', whiteSpace: 'nowrap' }} className="strong num">{score ? formatSkillScore(score) : '—'}</td></tr>
        </tbody>
      </table>
    </div>
  );
};

// Gemini cites documents by file name; match a citation back to an uploaded document leniently.
function findCitedDocument(citation: string | null | undefined, documents?: ReviewDocument[]): ReviewDocument | null {
  if (!citation || !documents?.length) return null;
  const cited = citation.trim().toLowerCase();
  const bare = cited.replace(/\.[^.]+$/, '');
  return (
    documents.find((d) => d.original_filename.toLowerCase() === cited) ||
    documents.find((d) => d.original_filename.toLowerCase().replace(/\.[^.]+$/, '') === bare) ||
    documents.find((d) => { const n = d.original_filename.toLowerCase(); return n.includes(cited) || cited.includes(n.replace(/\.[^.]+$/, '')); }) ||
    null
  );
}
function findReferencedDocuments(text: string | null | undefined, documents?: ReviewDocument[]): ReviewDocument[] {
  if (!text || !documents?.length) return [];
  const t = text.toLowerCase();
  return documents.filter((d) => { const n = d.original_filename.toLowerCase(); const bare = n.replace(/\.[^.]+$/, ''); return t.includes(n) || (bare.length >= 4 && t.includes(bare)); });
}

function verdict(c: CandidateReviewDetail): { tone: 'success' | 'danger' | 'warning' | 'neutral'; node: React.ReactNode } {
  if (c.status === 'not_evaluated') return { tone: 'neutral', node: <><b>Not screened yet.</b> Press Screen this candidate to get a result.</> };
  const g = resultGroup(c);
  const must = c.evaluations.filter((e) => e.is_essential).length;
  const fails = c.evaluations.filter((e) => e.is_essential && e.result === 'fail').map((e) => CRIT_NAME[e.criterion_type] || e.criterion_type);
  const reviews = c.evaluations.filter((e) => e.is_essential && e.result === 'needs_review').map((e) => CRIT_NAME[e.criterion_type] || e.criterion_type);
  const tone = c.status === 'eligible' ? 'success' : c.status === 'not_eligible' ? 'danger' : 'warning';
  if (c.status_overridden) return { tone, node: <><b>{statusLabel(c.status)}</b>, set by HR on {formatDateTime(c.overridden_at)}. The AI decision was {statusLabel(c.computed_status)}.</> };
  if (g === 'eligible') return { tone, node: <><b>Eligible.</b> Meets all {must} must-have criteria.</> };
  if (g === 'eligible_with_exception') return { tone, node: <><b>Eligible with exception.</b> {c.review_note}</> };
  if (g === 'needs_review') return { tone, node: <><b>Needs manual review.</b> {c.review_note || (reviews.length ? `Check: ${reviews.join(', ')}.` : '')}</> };
  return { tone, node: <><b>Not eligible.</b> Failed: {fails.join(', ') || 'a must-have criterion'}.</> };
}

const TONE_IC = { success: CheckCircle2, danger: XCircle, warning: AlertTriangle, neutral: Info } as const;
type TabKey = 'overview' | 'criteria' | 'experience' | 'documents';

export const CandidatePage: React.FC = () => {
  const { profileId, candidateId } = useParams<{ profileId: string; candidateId: string }>();
  const { data: review, isLoading } = useCandidateReview(profileId, candidateId);
  const overrideStatus = useOverrideStatus(profileId, candidateId);
  const evaluate = useEvaluateCandidate(profileId);
  const { data: profile } = useJobProfile(profileId);
  const { data: allCands } = useCandidates(profileId);
  const navigate = useNavigate();
  const deleteCandidate = useDeleteCandidate(profileId);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const toast = useToast();

  const [tab, setTab] = useState<TabKey>('overview');
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [newStatus, setNewStatus] = useState<(typeof OVERRIDE_OPTIONS)[number]>('eligible');
  const [reason, setReason] = useState('');
  const [screenError, setScreenError] = useState<string | null>(null);
  const [ringOn, setRingOn] = useState(false);

  useEffect(() => { setTab('overview'); setRingOn(false); const t = setTimeout(() => setRingOn(true), 60); return () => clearTimeout(t); }, [candidateId]);

  const tabsRef = useRef<HTMLDivElement>(null);
  const indRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const sel = tabsRef.current?.querySelector<HTMLElement>('.tab[aria-selected="true"]');
    if (sel && indRef.current) { indRef.current.style.width = `${sel.offsetWidth}px`; indRef.current.style.transform = `translateX(${sel.offsetLeft}px)`; }
  }, [tab, review]);

  const ranked = useMemo(() => rankCandidates(allCands ?? []), [allCands]);
  const idx = ranked.findIndex((c) => c.id === candidateId);
  const prev = idx > 0 ? ranked[idx - 1] : undefined;
  const next = idx >= 0 ? ranked[idx + 1] : undefined;

  if (isLoading) return <CandidateSkeleton />;
  if (!review) return <p className="fail strong">Candidate not found.</p>;

  const screened = review.status !== 'not_evaluated';
  const ev = review.evaluations;
  const pass = ev.filter((e) => e.result === 'pass').length;
  const fail = ev.filter((e) => e.result === 'fail').length;
  const rev = ev.filter((e) => e.result === 'needs_review').length;
  const score = review.suitability_score;
  const v = verdict(review);
  const VIc = TONE_IC[v.tone];
  const go = (id?: string) => id && navigate(`/candidate/${profileId}/${id}`);

  const doScreen = async () => {
    if (!candidateId) return;
    setScreenError(null);
    try { await evaluate.mutateAsync(candidateId); toast('Screening finished', 'The result below is up to date.'); }
    catch (err: any) { setScreenError(err?.detail || err?.message || 'Something went wrong. Please try again or contact IT support.'); }
  };
  const doOverride = async (e: React.FormEvent) => {
    e.preventDefault();
    try { await overrideStatus.mutateAsync({ new_status: newStatus, reason }); setOverrideOpen(false); setReason(''); toast('Status updated', `Now ${statusLabel(newStatus)}.`); }
    catch (err: any) { toast('Could not save', err?.detail || err?.message || 'Please try again.', 'danger'); }
  };

  const det = (Icon: React.ElementType, label: string, value?: React.ReactNode) => (value ? <div><dt><Icon className="ic ic-xs" />{label}</dt><dd>{value}</dd></div> : null);
  const docUrl = (id: string) => `${BASE_URL}/jd/profiles/${profileId}/candidates/${candidateId}/documents/${id}/file`;
  const TABS: [TabKey, string][] = [['overview', 'Overview'], ['criteria', `Criteria (${ev.length})`], ['experience', 'Experience'], ['documents', 'Documents']];

  return (
    <div className="stack-lg">
      <div className="row-between cand-nav">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link to="/recruitment">Job profiles</Link><ChevronRight className="ic ic-sm" />
          <Link to={`/recruitment/${profileId}`}>{profile?.title ?? 'Job profile'}</Link><ChevronRight className="ic ic-sm" />
          <span>{review.name || 'Unnamed candidate'}</span>
        </nav>
        <div className="row">
          {idx >= 0 && <span className="small muted num">{idx + 1} of {ranked.length}</span>}
          <button className="btn btn-ghost btn-sm" type="button" disabled={!prev} onClick={() => go(prev?.id)}><ArrowLeft className="ic ic-sm" />Previous</button>
          <button className="btn btn-secondary btn-sm" type="button" disabled={!next} onClick={() => go(next?.id)}>Next candidate<ArrowRight className="ic ic-sm" /></button>
        </div>
      </div>

      <section className="card hero">
        <div className="stack" style={{ gap: 12, minWidth: 0 }}>
          <div>
            <h2 className="hero-name">{review.name || 'Unnamed candidate'}</h2>
            <p className="small muted num" style={{ marginTop: 4 }}>ID {review.external_id}{review.email ? ` · ${review.email}` : ''}{review.normalized_category ? ` · ${review.normalized_category}` : ''}</p>
          </div>
          <div className="cell-badges">
            <StatusBadge status={resultGroup(review)} />
            {review.gov_tag && <span className="tag tag-gov_tag">{statusLabel('gov_tag')}</span>}
            {review.review_tag && <span className="tag" title={review.review_note ?? undefined}>{statusLabel(review.review_tag)}</span>}
            {review.status_overridden && <span className="chip chip-edited">Overridden · {formatDateTime(review.overridden_at)}</span>}
          </div>
          {review.review_note && <p className="small muted">{review.review_note}</p>}
          <div className="row">
            {screened ? (
              <>
                <button className="btn btn-primary" type="button" onClick={() => setOverrideOpen(true)}><ShieldCheck className="ic" />Override status</button>
                <button className="btn btn-secondary" type="button" disabled={evaluate.isPending} onClick={doScreen}><RotateCcw className="ic" />{evaluate.isPending ? 'Screening…' : 'Re-screen'}</button>
                <Link className="btn btn-ghost" to={`/candidate/${profileId}/${candidateId}/print/hr`}><Printer className="ic" />HR report</Link>
                <Link className="btn btn-ghost" to={`/candidate/${profileId}/${candidateId}/print/brief`}><Printer className="ic" />Committee brief</Link>
              </>
            ) : (
              <>
                <button className="btn btn-primary" type="button" disabled={evaluate.isPending} onClick={doScreen}><Play className="ic" />{evaluate.isPending ? 'Screening…' : 'Screen this candidate'}</button>
                <button className="btn btn-secondary" type="button" onClick={() => setOverrideOpen(true)}><ShieldCheck className="ic" />Override status</button>
              </>
            )}
            <button className="btn btn-ghost" type="button" style={{ color: 'var(--danger)' }} onClick={() => setDeleteOpen(true)}><Trash2 className="ic" />Delete candidate</button>
          </div>
          {screenError && <div className="note note-danger" role="alert"><AlertTriangle className="ic" /><span>{screenError}</span></div>}
        </div>
        <div className="score-ring" role="img" aria-label={`Suitability score ${score ?? 'not available'} out of 100`}>
          <svg viewBox="0 0 104 104" aria-hidden="true">
            <circle cx="52" cy="52" r="44" style={{ fill: 'none', stroke: 'var(--card)', strokeWidth: 8 }} />
            <circle cx="52" cy="52" r="44" transform="rotate(-90 52 52)"
              style={{ fill: 'none', stroke: 'var(--foreground)', strokeWidth: 8, strokeLinecap: 'round', strokeDasharray: RING_C, strokeDashoffset: ringOn ? RING_C * (1 - (score || 0) / 100) : RING_C, transition: 'stroke-dashoffset .8s cubic-bezier(.2,.75,.25,1)' }} />
          </svg>
          <span><b className="num">{score ?? '—'}</b><small>Suitability</small></span>
        </div>
      </section>

      <div className="tabs" role="tablist" aria-label="Candidate sections" ref={tabsRef}>
        <span className="tab-ind" aria-hidden="true" ref={indRef} />
        {TABS.map(([k, l]) => <button key={k} className="tab" role="tab" type="button" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>)}
      </div>

      {tab === 'overview' && (
        <div className="stack-lg">
          <div className={`verdict tone-${v.tone}`}><VIc className="ic" /><span>{v.node}</span></div>
          {ev.length > 0 && (
            <div className="tri">
              <div className={`tone-${pass ? 'success' : 'neutral'}`}><CheckCircle2 className="ic" /><div><b className="num">{pass}</b><span className="small fg">Passed</span></div></div>
              <div className={`tone-${fail ? 'danger' : 'neutral'}`}><XCircle className="ic" /><div><b className="num">{fail}</b><span className="small fg">Failed</span></div></div>
              <div className={`tone-${rev ? 'warning' : 'neutral'}`}><HelpCircle className="ic" /><div><b className="num">{rev}</b><span className="small fg">Needs review</span></div></div>
            </div>
          )}
          <section className="card card-pad stack">
            <h3 className="card-title"><User className="ic" />Candidate details</h3>
            <dl className="dl">
              {det(Mail, 'Email', review.email)}
              {det(Phone, 'Phone', review.phone)}
              {det(Calendar, 'Date of birth', review.dob ? formatDate(review.dob) : null)}
              {det(User, 'Gender', review.gender)}
              {det(Tag, 'Category', review.normalized_category && <>{review.normalized_category}{review.raw_category && review.raw_category !== review.normalized_category && <span className="muted" style={{ fontWeight: 400 }}> ({review.raw_category})</span>}</>)}
              {review.ingestion_status && <div><dt>Documents</dt><dd><StatusBadge status={review.ingestion_status} /></dd></div>}
              {review.computed_status && review.status_overridden && <div><dt>AI decision</dt><dd><StatusBadge status={review.computed_status} /></dd></div>}
            </dl>
          </section>
          {profile && <CompetencyProfileCard review={review} profile={profile} />}
        </div>
      )}

      {tab === 'criteria' && (
        <div className="stack">
          {ev.length === 0 ? (
            <div className="card empty"><div className="empty-ic"><BookOpen className="ic" /></div><p className="strong">Not screened yet</p><p className="small muted">Press Screen this candidate above, or run screening from the job profile.</p></div>
          ) : ev.map((e) => {
            const cited = findCitedDocument(e.citation_document, review.documents);
            const also = findReferencedDocuments(e.reasoning, review.documents).filter((d) => d.id !== cited?.id);
            const Ic = e.result === 'pass' ? CheckCircle2 : e.result === 'fail' ? XCircle : HelpCircle;
            return (
              <article key={e.criterion_id} className={`card eval r-${e.result}`}>
                <div className="row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap', minWidth: 0 }}>
                    <Ic className={`ic ${e.result === 'pass' ? 'pass' : e.result === 'fail' ? 'fail' : 'review'}`} />
                    <div style={{ minWidth: 0 }}>
                      <div className="row" style={{ marginBottom: 4 }}><span className="ctype">{e.criterion_type}</span>{e.is_essential && <span className="cmust">Must-have</span>}</div>
                      <p className="small strong">{e.criterion_description}</p>
                    </div>
                  </div>
                  <div className="row">
                    {typeof e.match_percentage === 'number' && e.criterion_type === 'skill' && <span className={`badge tone-${e.match_percentage >= 70 ? 'success' : e.match_percentage >= 40 ? 'warning' : 'danger'}`}>Skills &amp; experience match: {e.match_percentage}%</span>}
                    {typeof e.match_percentage === 'number' && e.criterion_type !== 'skill' && <span className={`badge tone-${e.match_percentage >= 100 ? 'success' : 'danger'}`}>Required experience: {e.match_percentage}%</span>}
                    {(e.criterion_type !== 'skill' || e.is_essential) && <StatusBadge status={e.result === 'needs_review' ? 'needs_review_criterion' : e.result} />}
                  </div>
                </div>
                <div className="eval-body">
                  {e.reasoning && <p className="reason">{e.reasoning}</p>}
                  {e.skill_marks && e.skill_marks.length > 0 && <SkillMarksTable marks={e.skill_marks} sectionWeight={profile?.weight_skills} />}
                  {(e.citation_document || e.citation_page) && (
                    <p className="small">Source: {cited ? <a href={docUrl(cited.id)} target="_blank" rel="noopener noreferrer" title="Open this document in a new tab">{e.citation_document || cited.original_filename}</a> : (e.citation_document || 'document')}{e.citation_page ? `, page ${e.citation_page}` : ''}</p>
                  )}
                  {also.length > 0 && <p className="small"><span className="muted">Documents mentioned in reasoning: </span>{also.map((d, i) => <React.Fragment key={d.id}>{i > 0 && ', '}<a href={docUrl(d.id)} target="_blank" rel="noopener noreferrer">{d.original_filename}</a></React.Fragment>)}</p>}
                  {e.criterion_type === 'skill' && typeof e.match_percentage === 'number' && !e.is_essential && <p className="xs muted">This score ranks the candidate. It doesn’t decide eligibility.</p>}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {tab === 'experience' && (
        <div className="stack-lg">
          <section className="card card-pad stack">
            <div className="row-between"><h3 className="card-title"><Landmark className="ic" />Government relevant experience</h3>{review.gov_tag ? <span className="tag tag-gov_tag">{statusLabel('gov_tag')}</span> : <span className="chip">Not tagged</span>}</div>
            <p className="xs muted">A job counts only when the employer is government / GovTech <em>and</em> the role is relevant to this post.</p>
            {review.gov_experience && review.gov_experience.jobs.length > 0 ? (
              <ol className="timeline">
                {review.gov_experience.jobs.map((j, i) => {
                  const counts = j.is_government && j.role_relevant;
                  return (
                    <li key={i} className={counts ? 'counts' : ''}>
                      <div className="row-between" style={{ alignItems: 'flex-start' }}>
                        <p className="small strong">{j.designation ? `${j.designation}, ` : ''}{j.organisation}</p>
                        <span className={`xs strong ${counts ? 'pass' : 'muted'}`}>{counts ? 'Counts' : j.is_government ? 'Government, role not relevant' : 'Not government'}</span>
                      </div>
                      {j.period && <p className="xs muted">{j.period}</p>}
                      {j.reason && <p className="xs muted" style={{ marginTop: 2 }}>{j.reason}</p>}
                    </li>
                  );
                })}
              </ol>
            ) : <p className="small muted">No jobs found in the sheet or resume.</p>}
          </section>
          {review.resume_consistency && (
            <section className="card card-pad stack">
              <div className="row-between">
                <h3 className="card-title"><Sheet className="ic" />Resume vs roster check</h3>
                {review.resume_consistency.overall === 'inconsistent' ? <span className="badge tone-danger"><XCircle className="ic" />Mismatch found</span>
                  : review.resume_consistency.overall === 'consistent' ? <span className="badge tone-success"><CheckCircle2 className="ic" />Consistent</span>
                  : <span className="badge tone-neutral">Could not verify</span>}
              </div>
              <div className="tbl-wrap">
                <table className="tbl">
                  <thead><tr><th>Item</th><th>Roster</th><th>Resume</th><th>Verdict</th></tr></thead>
                  <tbody>
                    {review.resume_consistency.checks.map((k) => (
                      <tr key={k.item}>
                        <td className="strong">{k.item}{k.note && <p className="cell-sub">{k.note}</p>}</td>
                        <td>{k.roster ?? '—'}</td><td>{k.resume ?? '—'}</td>
                        <td className={`strong ${k.verdict === 'inconsistent' ? 'fail' : k.verdict === 'consistent' ? 'pass' : 'muted'}`}>{k.verdict === 'inconsistent' ? 'Mismatch' : k.verdict === 'consistent' ? 'Consistent' : 'Unverified'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>
      )}

      {tab === 'documents' && (
        <div className="stack-lg">
          <section className="card card-pad stack">
            <h3 className="card-title"><Award className="ic" />Certificates mentioned in CV</h3>
            {review.cv_certifications == null ? (
              <p className="small muted">{screened ? 'No readable CV/resume was found for this candidate, so no certificates could be extracted.' : 'Certificates are extracted from the CV when the candidate is screened.'}</p>
            ) : review.cv_certifications.length === 0 ? <p className="small muted">The CV does not mention any certificates.</p> : (
              <ul className="list-rows">{review.cv_certifications.map((x) => <li key={x.name}><p className="small strong">{x.name}</p>{(x.issuer || x.year) && <p className="xs muted">{[x.issuer, x.year].filter(Boolean).join(' · ')}</p>}</li>)}</ul>
            )}
          </section>
          <section className="card card-pad stack">
            <div className="row-between"><h3 className="card-title"><FileText className="ic" />Documents on file</h3>{review.ingestion_status && <StatusBadge status={review.ingestion_status} />}</div>
            {review.documents?.length ? (
              <ul className="list-rows">{review.documents.map((d) => <li key={d.id} className="row-between"><span className="small strong">{d.original_filename}</span><a className="btn-link" href={docUrl(d.id)} target="_blank" rel="noopener noreferrer">Open<ArrowRight className="ic ic-xs" /></a></li>)}</ul>
            ) : <p className="small muted">No documents on file.</p>}
          </section>
        </div>
      )}

      {overrideOpen && (
        <Modal title="Override status" icon={<ShieldCheck className="ic" />} onClose={() => setOverrideOpen(false)}
          footer={<><button className="btn btn-secondary" type="button" onClick={() => setOverrideOpen(false)}>Cancel</button><button className="btn btn-primary" type="submit" form="override-form" disabled={overrideStatus.isPending}>{overrideStatus.isPending ? 'Saving…' : 'Confirm override'}</button></>}>
          <form id="override-form" className="stack" onSubmit={doOverride}>
            <p className="small muted">Set the new status. The AI decision and your reason stay in the audit trail.</p>
            <div className="row" role="group" aria-label="New status">
              {OVERRIDE_OPTIONS.map((s) => <button key={s} type="button" className={`opt o-${s}`} aria-pressed={newStatus === s} onClick={() => setNewStatus(s)}>{statusLabel(s)}</button>)}
            </div>
            <textarea className="textarea" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for override (recommended; kept in the audit trail)…" aria-label="Reason for override" />
          </form>
        </Modal>
      )}
      {deleteOpen && (
        <ConfirmDialog
          title={`Delete ${review.name || 'this candidate'}?`}
          confirm="Delete candidate"
          busy={deleteCandidate.isPending}
          onClose={() => setDeleteOpen(false)}
          onConfirm={async () => {
            try {
              await deleteCandidate.mutateAsync(candidateId!);
              toast('Candidate deleted');
              navigate(`/recruitment/${profileId}`);
            } catch (err: any) {
              setDeleteOpen(false);
              toast('Could not delete', err?.detail || err?.message || 'Unknown error', 'danger');
            }
          }}
          body="Their documents and screening results are removed permanently. Other candidates stay. This cannot be undone."
        />
      )}
    </div>
  );
};

export default CandidatePage;
