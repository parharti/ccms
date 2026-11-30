import { useEffect, useRef } from 'react';

/** Soft dotted-glow backdrop for the sign-in page (canvas, ~30fps, paused when hidden). */
export function DotGlow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, last = 0, running = false;
    let dots: { x: number; y: number; p: number; s: number; g: boolean }[] = [];
    const rgb = () => {
      const cs = getComputedStyle(document.documentElement);
      return { dot: cs.getPropertyValue('--dot-rgb').trim() || '17,17,17', glow: cs.getPropertyValue('--glow-rgb').trim() || '59,130,246' };
    };
    let colors = rgb();
    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = 9; y < h; y += 18) for (let x = 9; x < w; x += 18) dots.push({ x, y, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.1, g: Math.random() < 0.07 });
    };
    const draw = (t: number) => {
      colors = rgb();
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy) || 1;
      for (const d of dots) {
        const fade = Math.max(0, 1 - (Math.hypot(d.x - cx, (d.y - cy) * 1.25) / md) * 1.2);
        if (fade <= 0) continue;
        const tw = 0.5 + 0.5 * Math.sin(d.p + (t / 1000) * d.s);
        if (d.g) {
          ctx.fillStyle = `rgba(${colors.glow},${(fade * tw * 0.16).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, 6.2832); ctx.fill();
          ctx.fillStyle = `rgba(${colors.glow},${(0.25 + fade * tw * 0.75).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 1.4, 0, 6.2832); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${colors.dot},${(fade * (0.12 + 0.14 * tw)).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 1.1, 0, 6.2832); ctx.fill();
        }
      }
    };
    const loop = (t: number) => { if (!running) return; raf = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(t); };
    const start = () => { if (reduced) { draw(4000); return; } running = true; raf = requestAnimationFrame(loop); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };
    const onResize = () => { size(); if (!running) draw(4000); };
    const onVis = () => { if (document.hidden) stop(); else start(); };
    size(); start();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);
    return () => { stop(); window.removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onVis); };
  }, []);
  return <canvas id="dots" ref={ref} aria-hidden="true" />;
}
