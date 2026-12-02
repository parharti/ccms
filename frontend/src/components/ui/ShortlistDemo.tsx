import { useEffect, useRef, useState } from 'react';

/** Looping sign-in animation: score 5 sample candidates one by one, sort them vertically, shortlist the top 2. */
const SCORES = [64, 91, 48, 83, 72];
const ROW = 64;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type Cls = '' | 'top' | 'dim';
interface View { pos: number[]; score: (number | null)[]; shown: boolean[]; active: number; cls: Cls[]; status: string }

const fresh = (): View => ({
  pos: SCORES.map((_, i) => i), score: SCORES.map(() => null), shown: SCORES.map(() => false),
  active: -1, cls: SCORES.map(() => ''), status: '',
});

export function ShortlistDemo() {
  const [v, setV] = useState<View>(fresh);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (fn: (d: View) => View) => alive.current && setV((d) => fn({ ...d, pos: [...d.pos], score: [...d.score], shown: [...d.shown], cls: [...d.cls] }));
    const w = async (ms: number) => { if (alive.current) await sleep(still ? Math.min(ms, 60) : ms); };

    (async () => {
      while (alive.current) {
        set(() => fresh());
        await w(200);
        for (let i = 0; i < SCORES.length; i++) { set((d) => { d.shown[i] = true; return d; }); await w(75); }
        await w(250);
        for (let i = 0; i < SCORES.length; i++) {
          set((d) => ({ ...d, active: i, status: `Scoring Candidate ${i + 1} against the JD…` }));
          await w(750);
          const steps = still ? 1 : 12;
          for (let s = 1; s <= steps; s++) { set((d) => { d.score[i] = Math.round((SCORES[i] * s) / steps); return d; }); await w(48); }
          await w(350);
          set((d) => ({ ...d, active: -1 }));
        }
        set((d) => ({ ...d, status: 'Ranking by score…' }));
        await w(450);
        const order = SCORES.map((_, i) => i); // order[position] = candidate index
        for (let i = 1; i < order.length; i++) {
          let j = i;
          while (j > 0 && SCORES[order[j]] > SCORES[order[j - 1]]) {
            [order[j], order[j - 1]] = [order[j - 1], order[j]];
            const moved = order[j - 1];
            set((d) => { order.forEach((ci, p) => { d.pos[ci] = p; }); return { ...d, active: moved }; });
            await w(410);
            j--;
          }
        }
        set((d) => { order.forEach((ci, p) => { d.cls[ci] = p < 2 ? 'top' : 'dim'; }); return { ...d, active: -1, status: 'Shortlist ready: top 2 of 5 candidates' }; });
        await w(3400);
        set((d) => ({ ...d, shown: d.shown.map(() => false) }));
        await w(500);
      }
    })();
    return () => { alive.current = false; };
  }, []);

  return (
    <div className="sl">
      <div className="sl-status" aria-live="polite"><span className="sl-dot" /><span>{v.status}</span></div>
      <div className="sl-list" aria-hidden="true">
        {SCORES.map((_, i) => {
          const rank = v.pos[i] + 1;
          return (
            <div key={i} className={`sl-row ${v.cls[i]} ${i === v.active ? 'active' : ''} ${v.score[i] === SCORES[i] ? 'scored' : ''}`}
              style={{ transform: `translateY(${v.pos[i] * ROW}px)`, opacity: v.shown[i] ? (v.cls[i] === 'dim' ? 0.5 : 1) : 0 }}>
              <span className="sl-rk">{rank}</span>
              <span className="sl-nm">Candidate {i + 1}</span>
              <span className="sl-tag">Shortlisted</span>
              <span className="sl-sc">{v.score[i] ?? '--'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
