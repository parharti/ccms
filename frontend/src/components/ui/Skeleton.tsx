import React from 'react';

const S: React.FC<{ className?: string; style?: React.CSSProperties }> = ({ className = '', style }) => <span className={`sk ${className}`} style={style} />;

/** A page-wide loading state announced once to screen readers. */
const Wrap: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="stack-lg" role="status" aria-busy="true" aria-label={label}>{children}</div>
);

const Head: React.FC<{ buttons?: number }> = ({ buttons = 0 }) => (
  <div className="home-head"><div className="sk-stack" style={{ flex: 1 }}><S className="sk-title" /><S className="sk-line" style={{ width: 180 }} /></div>
    {Array.from({ length: buttons }).map((_, i) => <S key={i} className="sk-btn" />)}</div>
);

const ListCard: React.FC<{ rows?: number; title?: boolean }> = ({ rows = 4, title = true }) => (
  <section className="card">
    {title && <div className="card-head"><S className="sk-line" style={{ width: 120 }} /></div>}
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="sk-row">
        <div className="sk-stack"><S className="sk-line" style={{ width: '60%' }} /><S className="sk-line" style={{ width: '35%', height: 10 }} /></div>
        <S className="sk-bar" /><S className="sk-line" style={{ width: 110, justifySelf: 'end' }} />
      </div>
    ))}
  </section>
);

export function HomeSkeleton() {
  return <Wrap label="Loading Home"><Head /><ListCard rows={4} /><ListCard rows={3} /></Wrap>;
}

export function ProfilesSkeleton() {
  return (
    <Wrap label="Loading job profiles">
      <Head />
      <div className="pgrid">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="card pcard" style={{ cursor: 'default' }}>
            <div className="sk-stack"><S className="sk-line" style={{ width: '70%', height: 16 }} /><S className="sk-line" style={{ width: '45%' }} /></div>
            <div className="row"><S className="sk-pill" style={{ width: 70 }} /><S className="sk-pill" style={{ width: 90 }} /></div>
            <S className="sk-bar" /><S className="sk-line" style={{ width: '50%' }} />
          </div>
        ))}
      </div>
    </Wrap>
  );
}

export function ProfileSkeleton() {
  return (
    <Wrap label="Loading job profile">
      <div className="sk-stack"><S className="sk-line" style={{ width: 200 }} /><S className="sk-title" /><S className="sk-line" style={{ width: 280 }} /></div>
      <S style={{ height: 46, width: 420, maxWidth: '100%', borderRadius: 10 }} />
      <section className="card"><div className="card-head"><S className="sk-line" style={{ width: 130 }} /></div>
        <div style={{ padding: 20 }} className="sk-stack">{Array.from({ length: 6 }).map((_, i) => <S key={i} className="sk-line" style={{ height: 16, width: `${95 - (i % 3) * 12}%` }} />)}</div></section>
    </Wrap>
  );
}

export function CandidateSkeleton() {
  return (
    <Wrap label="Loading candidate">
      <S className="sk-line" style={{ width: 320 }} />
      <section className="card hero">
        <div className="sk-stack" style={{ gap: 12 }}><S className="sk-title" /><S className="sk-line" style={{ width: 240 }} /><S className="sk-pill" /><div className="row"><S className="sk-btn" /><S className="sk-btn" /></div></div>
        <S style={{ width: 120, height: 120, borderRadius: '50%' }} />
      </section>
      <S style={{ height: 46, width: 420, maxWidth: '100%', borderRadius: 10 }} />
      <S style={{ height: 52, borderRadius: 10 }} />
      <div className="tri">{[0, 1, 2].map((i) => <S key={i} style={{ height: 70, borderRadius: 10 }} />)}</div>
    </Wrap>
  );
}

/** Shown while the first sign-in check is in flight. */
export function PageSkeleton() {
  return <div className="content" style={{ margin: '0 auto' }}><HomeSkeleton /></div>;
}
