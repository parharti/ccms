/* RecruitAI redesign mockup: every current screen and flow, restyled per docs/ui-redesign-plan.md.
   Wording, buttons, steps, filters and dialogs follow frontend/src as it is today. */
(() => {
  'use strict';
  const M = window.MOCK;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many || one + 's'}`;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); fn(); }, ms); timers.add(t); return t; };
  const wait = (ms) => new Promise((r) => later(r, ms));

  /* ---------- icons (lucide geometry) ---------- */
  const P = {
    dashboard: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
    briefcase: '<path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" x2="3" y1="12" y2="12"/>',
    ok: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    no: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.219-8.56"/>',
    square: '<rect width="14" height="14" x="5" y="5" rx="2"/>',
    play: '<polygon points="7 4 19 12 7 20 7 4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    panel: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    replay: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    back: '<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    sheet: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 13h2"/><path d="M14 13h2"/><path d="M8 17h2"/><path d="M14 17h2"/>',
    zip: '<path d="M10 12v-1"/><path d="M10 18v-2"/><path d="M10 7V6"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M15.5 22H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v16a2 2 0 0 0 .274 1.01"/><circle cx="10" cy="20" r="2"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    edit: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
    save: '<path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7"/><path d="M7 3v4a1 1 0 0 0 1 1h7"/>',
    sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    userplus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    tag: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
    landmark: '<line x1="3" x2="21" y1="22" y2="22"/><line x1="6" x2="6" y1="18" y2="11"/><line x1="10" x2="10" y1="18" y2="11"/><line x1="14" x2="14" y1="18" y2="11"/><line x1="18" x2="18" y1="18" y2="11"/><polygon points="12 2 20 7 4 7"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    book: '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>',
    printer: '<polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    badgecheck: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    filedown: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M12 18v-6"/><path d="m9 15 3 3 3-3"/>',
    board: '<path d="M6 5v11"/><path d="M12 5v6"/><path d="M18 5v14"/>',
    table: '<path d="M12 3v18"/><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/>',
    bug: '<path d="m8 2 1.88 1.88"/><path d="M14.12 3.88 16 2"/><path d="M9 7.13v-1a3.003 3.003 0 1 1 6 0v1"/><path d="M12 20c-3.3 0-6-2.7-6-6v-3a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v3c0 3.3-2.7 6-6 6"/><path d="M12 20v-9"/>',
  };
  const icon = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${P[n] || ''}</svg>`;
  const TONE_ICON = { success: 'ok', warning: 'warn', danger: 'no', neutral: 'info', info: 'loader' };
  const toneOf = (s) => M.TONE[s] || 'neutral';
  const badgeIcon = (s) => (s === 'running' || s === 'fetching' ? icon('loader', 'spin') : s === 'stopping' ? icon('square') : icon(TONE_ICON[toneOf(s)]));
  const badge = (s, extra = '') => `<span class="badge tone-${toneOf(s)}" ${extra}>${badgeIcon(s)}${esc(M.label(s))}</span>`;
  const evalBadge = (r) => badge(r === 'needs_review' ? 'needs_review_criterion' : r);
  const tag = (t, title) => `<span class="tag tag-${t}"${title ? ` title="${esc(title)}"` : ''}>${esc(M.label(t))}</span>`;
  const statusBadges = (c) => {
    const g = M.resultGroup(c);
    let h = badge(g, g !== c.status && c.review_note ? `title="${esc(c.review_note)}"` : '');
    if (c.gov_tag) h += tag('gov_tag');
    if (c.review_tag && g === c.status) h += tag(c.review_tag, c.review_note);
    if (c.status_overridden) h += '<span class="chip chip-edited">edited</span>';
    return `<div class="cell-badges">${h}</div>`;
  };

  /* ---------- state ---------- */
  let S, UI;
  function now() {
    const d = new Date();
    return `22 Nov 2026, ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }
  function reset() {
    timers.forEach(clearTimeout); timers.clear();
    S = M.seed();
    const p2 = S.profiles[1];
    p2.runs[0].t = 2; p2.runs[1].t = 1;
    p2.runs[0].queue = p2.candidates.filter((c) => c.last_screening_run_id === 'r2a').map((c) => c.id);
    UI = {
      route: 'login', pid: 'p1', cid: null, report: 'hr', collapsed: false, errors: false,
      step: {}, view: {}, runId: {}, boardRun: {}, uploadPhase: {}, uploadError: {}, files: {}, prompted: {}, screeningError: {}, showSummary: {},
      tf: {}, rf: { status: undefined, ranked: null, gov: false, run: 'all' },
      crit: { adding: false, editing: null, draft: null, newc: null }, rules: {}, rulesSaved: {},
      override: { open: false, status: 'eligible', reason: '' }, screenError: null, tmpl: null,
      jdResult: null, jdError: null, jdBusy: false, jdNames: [], loginError: null, freshCandidate: false, fetchError: {},
    };
    const first = M.rankCandidates(p2.candidates).find((c) => c.status === 'eligible' && c.gov_tag) || p2.candidates[0];
    UI.cid = first.id;
  }
  const prof = (id) => S.profiles.find((p) => p.id === id);
  const curP = () => prof(UI.pid);
  const stepOf = (p) => UI.step[p.id] || (p.candidates.length ? 3 : 1);
  const runOf = (p) => p.runs.find((r) => r.id === UI.runId[p.id]);
  const isActive = (r) => !!r && (r.status === 'running' || r.status === 'stopping');
  const runActive = (p) => isActive(runOf(p));
  const countBy = (list) => list.reduce((a, c) => { a[c.status] = (a[c.status] || 0) + 1; return a; }, {});
  const findCand = (p, id) => p && p.candidates.find((c) => c.id === id);
  const tf = (p) => UI.tf[p.id] || (UI.tf[p.id] = { q: '', status: 'all', resume: 'all', order: null, run: 'all', min: '', max: '' });

  /* ---------- toasts (Sonner style) ---------- */
  function toast(title, desc = '', tone = 'success') {
    const t = document.createElement('div');
    t.className = 'toast';
    const ic = tone === 'success' ? 'ok' : tone === 'warning' ? 'warn' : tone === 'danger' ? 'no' : 'info';
    const cls = tone === 'success' ? 'pass' : tone === 'warning' ? 'review' : tone === 'danger' ? 'fail' : 'muted';
    t.innerHTML = `<span class="${cls}">${icon(ic)}</span><div><strong>${esc(title)}</strong>${desc ? `<span class="d">${esc(desc)}</span>` : ''}</div>`;
    $('#toasts').appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 200); }, 4200);
  }

  /* ---------- number roll (stands in for @number-flow/react) ---------- */
  function roll(el, value, instant) {
    const str = String(value);
    el.setAttribute('aria-label', str);
    if (el.dataset.str === undefined || el.dataset.str.length !== str.length) {
      el.innerHTML = [...str].map((ch) => (/\d/.test(ch) ? `<span class="nf-d" aria-hidden="true"><span class="nf-s">${'0123456789'.split('').map((n) => `<span>${n}</span>`).join('')}</span></span>` : `<span aria-hidden="true">${ch}</span>`)).join('');
      if (!instant) void el.offsetHeight;
    }
    el.dataset.str = str;
    const strips = $$('.nf-s', el);
    let i = 0;
    [...str].forEach((ch) => { if (/\d/.test(ch)) { strips[i].style.transform = `translateY(${-Number(ch) * 1.1}em)`; i++; } });
  }
  function rollFromZero(el, value) {
    roll(el, '0'.repeat(String(value).length), true);
    requestAnimationFrame(() => requestAnimationFrame(() => roll(el, value)));
  }

  /* ---------- Dotted Glow Background ---------- */
  const Dots = (() => {
    let canvas, ctx, w = 0, h = 0, dots = [], raf = 0, last = 0, running = false, dotRgb = '17,17,17', glowRgb = '59,130,246';
    function colors() { const cs = getComputedStyle(document.documentElement); dotRgb = cs.getPropertyValue('--dot-rgb').trim() || dotRgb; glowRgb = cs.getPropertyValue('--glow-rgb').trim() || glowRgb; }
    function size() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = [];
      for (let y = 9; y < h; y += 18) for (let x = 9; x < w; x += 18) dots.push({ x, y, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.1, g: Math.random() < 0.07 });
    }
    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2, md = Math.hypot(cx, cy) || 1;
      for (const d of dots) {
        const fade = Math.max(0, 1 - (Math.hypot(d.x - cx, (d.y - cy) * 1.25) / md) * 1.2);
        if (fade <= 0) continue;
        const tw = 0.5 + 0.5 * Math.sin(d.p + (t / 1000) * d.s);
        if (d.g) {
          ctx.fillStyle = `rgba(${glowRgb},${(fade * tw * 0.16).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 4.5, 0, 6.2832); ctx.fill();
          ctx.fillStyle = `rgba(${glowRgb},${(0.25 + fade * tw * 0.75).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 1.4, 0, 6.2832); ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${dotRgb},${(fade * (0.12 + 0.14 * tw)).toFixed(3)})`; ctx.beginPath(); ctx.arc(d.x, d.y, 1.1, 0, 6.2832); ctx.fill();
        }
      }
    }
    function loop(t) { if (!running) return; raf = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(t); }
    return {
      start() { canvas = $('#dots'); if (!canvas) return; ctx = canvas.getContext('2d'); colors(); size(); cancelAnimationFrame(raf); if (reduced()) { running = false; draw(4000); return; } running = true; raf = requestAnimationFrame(loop); },
      stop() { running = false; cancelAnimationFrame(raf); },
      refresh() { if (canvas && document.body.contains(canvas)) { colors(); if (!running) draw(4000); } },
      resize() { if (canvas && document.body.contains(canvas)) { size(); if (!running) draw(4000); } },
    };
  })();
  window.addEventListener('resize', () => { Dots.resize(); placeStepInd(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) Dots.stop(); else if (UI.route === 'login') Dots.start(); });

  /* ---------- theme ---------- */
  // Always opens in light (the Cal.com look) whatever the OS setting; dark is only the manual toggle, remembered per browser.
  const isDark = () => document.documentElement.dataset.theme === 'dark';
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('mock-theme'); } catch (e) { /* storage may be blocked */ }
  document.documentElement.dataset.theme = savedTheme === 'dark' ? 'dark' : 'light';

  /* ======================================================================
     Shell
     ====================================================================== */
  const TITLES = {
    dashboard: ['Dashboard', 'Live overview of all screening activity.'],
    profiles: ['Job profiles', 'All active job profiles and JD uploads.'],
    profile: ['Job profile', 'Manage criteria, upload candidates, and run screening.'],
    candidate: ['Candidate review', 'Criterion evaluations and HR override.'],
    results: ['Screening results', 'Filtered candidate results and Excel export.'],
    settings: ['Preferences', 'Account and appearance settings.'],
  };
  function shellHTML() {
    return `<div id="shell" class="${UI.collapsed ? 'collapsed' : ''}">
      <aside class="sidebar" aria-label="Main navigation">
        <div class="sb-brand">
          <div class="logo-tile" aria-hidden="true">DIC</div>
          <div class="sb-brand-text"><strong>RecruitAI Validator</strong><span>DIC screening</span></div>
          <button class="btn btn-ghost btn-icon sb-toggle" type="button" data-act="collapse" aria-label="${UI.collapsed ? 'Expand' : 'Collapse'} sidebar" aria-expanded="${!UI.collapsed}" title="${UI.collapsed ? 'Expand' : 'Collapse'} sidebar">${icon('panel')}</button>
        </div>
        <nav class="sb-nav">
          <span class="sb-section">Main</span>
          <a class="sb-link" href="#dashboard" data-nav="dashboard" title="Dashboard">${icon('dashboard')}<span class="sb-label">Dashboard</span></a>
          <a class="sb-link" href="#profiles" data-nav="profiles" title="Job Profiles">${icon('briefcase')}<span class="sb-label">Job Profiles</span></a>
        </nav>
        <div class="sb-foot">
          <div class="sb-user"><div class="avatar" aria-hidden="true">HR</div><div class="sb-user-text"><strong>hr.desk</strong><span>hr.desk@dic.gov.in</span></div></div>
          <a class="sb-link" href="#settings" data-nav="settings" title="Preferences">${icon('settings')}<span class="sb-label">Preferences</span></a>
          <a class="sb-link danger" href="#login" title="Sign out">${icon('logout')}<span class="sb-label">Sign out</span></a>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <div class="topbar-text"><h1 id="tb-title"></h1><p id="tb-sub"></p></div>
          <span class="conn">Connected</span>
          <button class="btn btn-secondary" type="button" data-act="theme" id="theme-btn"></button>
          <div class="avatar" aria-hidden="true">hr</div>
        </header>
        <main class="content" id="page"></main>
      </div>
    </div>`;
  }
  function paintTheme() {
    const b = $('#theme-btn'); if (!b) return;
    const d = isDark();
    b.innerHTML = `${icon(d ? 'sun' : 'moon')}<span class="theme-label">${d ? 'Light mode' : 'Dark mode'}</span>`;
    b.title = d ? 'Switch to light mode' : 'Switch to dark mode';
  }

  /* ======================================================================
     Router
     ====================================================================== */
  const ROUTES = ['login', 'dashboard', 'profiles', 'profile', 'candidate', 'results', 'report', 'settings'];
  function go(route) { if (location.hash === `#${route}`) render(); else location.hash = route; }
  function render() {
    let r = location.hash.replace('#', '');
    if (!ROUTES.includes(r)) r = 'login';
    const entering = r !== UI.route;
    UI.route = r;
    closeOverlay(true);
    $$('#mock-bar a').forEach((a) => { if (a.dataset.mock === r) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (r === 'login') { Dots.stop(); $('#root').innerHTML = loginHTML(); Dots.start(); return; }
    Dots.stop();
    if (r === 'report') { $('#root').innerHTML = reportHTML(); window.scrollTo(0, 0); return; }
    if (!$('#shell')) $('#root').innerHTML = shellHTML();
    paintTheme();
    $('#tb-title').textContent = TITLES[r][0];
    $('#tb-sub').textContent = TITLES[r][1];
    const nav = r === 'dashboard' ? 'dashboard' : r === 'settings' ? 'settings' : 'profiles';
    $$('.sb-link[data-nav]').forEach((a) => { if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    if (entering && r === 'profile') UI.prompted[UI.pid] = false;
    if (entering && r === 'candidate') { UI.freshCandidate = true; UI.override.open = false; UI.screenError = null; }
    renderPage();
    if (entering) window.scrollTo(0, 0);
  }
  function renderPage() {
    const page = $('#page'); if (!page) return;
    const r = UI.route;
    page.innerHTML = r === 'dashboard' ? dashboardHTML() : r === 'profiles' ? profilesHTML() : r === 'profile' ? profileHTML() : r === 'candidate' ? candidateHTML() : r === 'results' ? resultsHTML() : settingsHTML();
    afterRender();
  }
  function afterRender() {
    if (UI.route === 'dashboard') {
      $$('#page .nf').forEach((el, i) => later(() => rollFromZero(el, Number(el.dataset.to)), i * 70));
      $$('.kpi').forEach((k) => {
        k.addEventListener('pointermove', (e) => { const b = k.getBoundingClientRect(); k.style.setProperty('--mx', `${e.clientX - b.left}px`); k.style.setProperty('--my', `${e.clientY - b.top}px`); });
        k.addEventListener('pointerleave', () => { k.style.setProperty('--mx', '-400px'); k.style.setProperty('--my', '-400px'); });
      });
    }
    if (UI.route === 'profile') {
      placeStepInd(true);
      $$('#page .col-count .nf').forEach((el) => roll(el, Number(el.dataset.to), true));
      const p = curP();
      if (p && stepOf(p) === 3) {
        const outdated = p.candidates.filter((c) => c.results_outdated).length;
        if (outdated > 0 && !runActive(p) && !UI.prompted[p.id] && UI.uploadPhase[p.id] !== 'uploading') { UI.prompted[p.id] = true; later(() => openRescreen(p, {}), 250); }
      }
    }
    if (UI.route === 'candidate' && UI.freshCandidate) {
      UI.freshCandidate = false;
      // Text Generate Effect: plays once when the candidate page opens; never on later re-renders.
      if (!reduced()) $$('#page .reason[data-gen]').forEach((p) => textGenerate(p));
    }
  }
  function textGenerate(el) {
    const text = el.textContent;
    el.setAttribute('aria-label', text);
    el.innerHTML = text.split(' ').map((w) => `<span aria-hidden="true">${esc(w)} </span>`).join('');
    $$('span', el).forEach((s, i) => s.animate([{ opacity: 0, filter: 'blur(6px)' }, { opacity: 1, filter: 'blur(0)' }], { duration: 260, delay: 80 + i * 18, easing: 'ease-out', fill: 'backwards' }));
  }

  /* ======================================================================
     Login
     ====================================================================== */
  function loginHTML() {
    return `<section id="login" aria-label="Sign in">
      <canvas id="dots" aria-hidden="true"></canvas>
      <div class="login-card">
        <div class="login-head">
          <div class="logo-tile" aria-hidden="true">DIC</div>
          <div><h1>RecruitAI Validator</h1><p>DIC HR screening system</p></div>
        </div>
        <form class="stack" id="login-form" data-form="login" novalidate>
          <div class="field"><label class="label" for="login-email">HR email</label><input class="input" id="login-email" type="email" autocomplete="username" placeholder="hr@example.gov.in" value="hr.desk@dic.gov.in" required></div>
          <div class="field"><label class="label" for="login-password">Password</label><input class="input" id="login-password" type="password" autocomplete="current-password" placeholder="••••••••" value="sample-password" required></div>
          ${UI.loginError ? `<div class="note note-danger" role="alert">${icon('no')}<span>${esc(UI.loginError)}</span></div>` : ''}
          <button class="btn btn-primary" type="submit" id="login-btn" style="width:100%">${icon('login')}Sign in</button>
        </form>
        <p class="login-note">HR accounts are provisioned by an admin via <code>scripts/create_hr_user.py</code>. There's no self-signup by design.</p>
      </div>
    </section>`;
  }
  async function doLogin() {
    const btn = $('#login-btn');
    btn.disabled = true; btn.innerHTML = `${icon('loader', 'spin')}Signing in…`;
    await wait(700);
    if (UI.errors) { UI.loginError = 'Invalid email or password.'; render(); return; }
    btn.innerHTML = `${icon('check')}Signed in`;
    await wait(350);
    UI.loginError = null;
    go('dashboard');
  }

  /* ======================================================================
     Dashboard
     ====================================================================== */
  function dashboardHTML() {
    const all = S.profiles.flatMap((p) => p.candidates);
    const c = countBy(all);
    const screened = (c.eligible || 0) + (c.needs_review || 0) + (c.not_eligible || 0);
    const pct = (n) => (screened ? `${Math.round((100 * n) / screened)}%` : '—');
    const runs = S.profiles.flatMap((p) => p.runs.map((r) => ({ r, p }))).sort((a, b) => b.r.t - a.r.t);
    const kpi = (ic, cls, label, n, sub) => `<div class="kpi"><span class="kpi-label">${icon(ic, cls)}${label}</span><span class="kpi-value"><span class="nf" data-to="${n}">${n}</span></span><span class="kpi-sub">${sub}</span></div>`;
    return `<div class="stack-lg">
      <div class="kpis">
        ${kpi('briefcase', '', 'Job profiles', S.profiles.length, 'All job profiles')}
        ${kpi('users', '', 'Candidates', all.length, `<span class="num">${c.not_evaluated || 0}</span> not screened yet`)}
        ${kpi('ok', 'pass', 'Eligible', c.eligible || 0, `<span class="num">${pct(c.eligible || 0)}</span> of screened`)}
        ${kpi('warn', 'review', 'Needs manual review', c.needs_review || 0, `<span class="num">${pct(c.needs_review || 0)}</span> of screened`)}
        ${kpi('no', 'fail', 'Not eligible', c.not_eligible || 0, `<span class="num">${pct(c.not_eligible || 0)}</span> of screened`)}
      </div>
      <section class="card">
        <div class="card-head"><h2 class="card-title">${icon('play')}Previous screening runs</h2><span class="xs muted">Newest first</span></div>
        ${runs.length === 0 ? `<div class="empty"><div class="empty-ic">${icon('play')}</div><p class="strong">No screening runs yet</p><p class="small muted">Upload candidates to a job profile and run screening to see results here.</p><a class="btn-link" href="#profiles">Go to Job Profiles ${icon('arrow', 'ic-sm')}</a></div>` : `
        <ul class="runs">${runs.map(({ r, p }) => `<li><button class="run" type="button" data-act="open-profile" data-pid="${p.id}">
          <div style="min-width:0"><p class="run-title">${esc(p.title)}</p><p class="run-meta num">${r.started_at} · ${r.processed_count}/${r.total_candidates} processed${r.failed_count ? ` <span class="fail">· ${r.failed_count} failed</span>` : ''}</p></div>
          ${isActive(r) ? `<span class="mini-bar" aria-hidden="true"><span style="width:${Math.round((100 * r.processed_count) / Math.max(1, r.total_candidates))}%"></span></span>` : '<span></span>'}
          <span class="row">${badge(r.status)}${icon('chev', 'muted')}</span></button></li>`).join('')}</ul>`}
      </section>
    </div>`;
  }

  /* ======================================================================
     Job profiles
     ====================================================================== */
  function profilesHTML() {
    return `<div class="stack-lg">
      <div class="page-head">
        <div><h2>Job profiles</h2><p>Upload a JD PDF. Gemini extracts posts, criteria, and age relaxation rules automatically.</p></div>
        <div>
          <input type="file" id="jd-file" accept="application/pdf" class="sr-only" hidden data-file="jd">
          <button class="btn btn-primary" type="button" data-act="pick-jd" ${UI.jdBusy ? 'disabled' : ''}>${UI.jdBusy ? `${icon('loader', 'spin')}Parsing JD…` : `${icon('upload')}Upload JD PDF`}</button>
        </div>
      </div>
      ${UI.jdError ? `<div class="note note-danger" role="alert">${icon('warn')}<span>${esc(UI.jdError)}</span></div>` : ''}
      ${UI.jdResult ? `<div class="note note-success">${icon('ok')}<div>${esc(UI.jdResult.text)}${UI.jdResult.warnings.length ? `<ul style="padding-left:18px;margin-top:4px" class="review">${UI.jdResult.warnings.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : ''}</div></div>` : ''}
      ${S.profiles.length === 0 ? `<div class="card empty"><div class="empty-ic">${icon('file')}</div><p class="strong">No job profiles yet</p><p class="small muted">Upload a recruitment JD PDF above to auto-create your first job profile and its screening criteria.</p></div>` : `
      <div class="pgrid">${S.profiles.map((p) => `
        <article class="card pcard" data-act="open-profile" data-pid="${p.id}" tabindex="0" role="link" aria-label="Open ${esc(p.title)}">
          <div class="row-between" style="align-items:flex-start">
            <div style="min-width:0"><h3>${esc(p.title)}</h3>${p.method_of_recruitment ? `<p class="small muted" style="margin-top:2px">${esc(p.method_of_recruitment)}</p>` : ''}</div>
            <button class="btn btn-danger btn-sm" type="button" data-act="delete-profile" data-pid="${p.id}" title="Delete this JD and all its data" aria-label="Delete job profile">${icon('trash', 'ic-sm')}Delete</button>
          </div>
          <div class="row">
            ${p.base_age_min != null && p.base_age_max != null ? `<span class="chip">Age ${p.base_age_min}–${p.base_age_max}</span>` : ''}
            <span class="chip chip-dark">${plural(p.criteria.length, 'criterion', 'criteria')}</span>
            ${p.age_relaxation_rules.length ? `<span class="chip">${plural(p.age_relaxation_rules.length, 'relaxation rule')}</span>` : ''}
            ${p.candidates.length ? `<span class="chip">${plural(p.candidates.length, 'candidate')}</span>` : ''}
          </div>
          <span class="open">Open profile ${icon('arrow', 'ic-sm')}</span>
        </article>`).join('')}</div>`}
    </div>`;
  }
  async function uploadJD(file) {
    UI.jdError = null; UI.jdResult = null; UI.jdBusy = true; renderPage();
    await wait(1800);
    UI.jdBusy = false;
    if (UI.errors) { UI.jdError = 'This PDF has no readable text. Upload a text-based PDF, not a scanned copy.'; renderPage(); return; }
    if (UI.jdNames.includes(file.name)) { UI.jdResult = { text: 'This JD was already uploaded. Showing the existing profile(s) instead of creating duplicates.', warnings: [] }; renderPage(); return; }
    UI.jdNames.push(file.name);
    const n = S.profiles.length;
    const mk = (title, pay, gen) => M.profile({
      id: `p${Date.now()}${title.length}`, gen, title, method_of_recruitment: 'Direct recruitment', pay_scale: pay, base_age_min: 18, base_age_max: 27, cutoff: '01 Jan 2027',
      age_relaxation_rules: [{ category: 'OBC', years: 3 }, { category: 'SC', years: 5 }, { category: 'ST', years: 5 }],
      criteria: [
        M.crit(`n${n}a`, 'age', 'Age between 18 and 27 years as on 01-01-2027.', true),
        M.crit(`n${n}b`, 'education', 'B.Com from a recognised university.', true),
        M.crit(`n${n}c`, 'experience', 'Minimum 1 year in accounts or office administration.', true),
        M.crit(`n${n}d`, 'skill', 'Tally, GST returns and MS Excel.', false, { skill_items: [{ name: 'Tally', weight: 1 }, { name: 'GST returns', weight: 1 }, { name: 'MS Excel', weight: 0.5 }], related_mark: 0.5 }),
        M.crit(`n${n}e`, 'other', 'Working knowledge of PFMS is desirable.', false),
      ],
    });
    S.profiles.unshift(mk('Junior Assistant', 'Pay Level 4 (₹25,500–81,100)', 'accounts'), mk('Senior Assistant', null, 'accounts'));
    UI.jdResult = { text: 'Created 2 job profiles from this JD.', warnings: ['Pay scale not found for Senior Assistant. Add it on the profile.'] };
    renderPage();
    toast('JD parsed', '2 job profiles created.');
  }

  /* ======================================================================
     Job profile: header + stepper
     ====================================================================== */
  const STEPS = [[1, 'JD criteria'], [2, 'Upload candidates'], [3, 'Results']];
  const STEP_INSTRUCTIONS = {
    1: 'Check the criteria below. Edit anything that looks wrong, then press Confirm criteria.',
    2: 'Upload the two files below, then press Upload & Start Screening.',
    3: 'Results for every candidate are listed below.',
  };
  function profileHTML() {
    const p = curP();
    if (!p) return '<p class="fail">Job profile not found.</p>';
    const step = stepOf(p);
    const reachable = (n) => (n === 3 ? p.candidates.length > 0 || !!UI.runId[p.id] || (UI.uploadPhase[p.id] || 'idle') !== 'idle' || step === 3 : true);
    return `<div class="stack-lg">
      <div class="page-head">
        <div><h2>${esc(p.title)}</h2><p>${esc(p.method_of_recruitment || 'Job profile')}${p.pay_scale ? ` · ${esc(p.pay_scale)}` : ''}</p></div>
        <div class="row">
          <button class="btn btn-secondary" type="button" data-act="open-results" data-pid="${p.id}">${icon('chart')}Full report</button>
          <button class="btn btn-danger" type="button" data-act="delete-profile" data-pid="${p.id}" data-from="profile" title="Delete this JD and all its data">${icon('trash')}Delete JD</button>
        </div>
      </div>
      <div class="card stepper">
        <div class="steps" role="tablist" aria-label="Job profile steps">
          <span class="step-ind" aria-hidden="true"></span>
          ${STEPS.map(([n, l], i) => `${i ? `<span class="step-line ${step > i ? 'done' : ''}" aria-hidden="true"></span>` : ''}
            <button class="step-btn ${step === n ? 'active' : step > n ? 'done' : ''}" role="tab" aria-selected="${step === n}" type="button" data-act="step" data-n="${n}" ${reachable(n) ? '' : 'disabled'}>
              <span class="step-num">${step > n ? icon('check', 'ic-xs') : n}</span><span><span class="s1">Step ${n}</span><span class="s2">${l}</span></span>
            </button>`).join('')}
        </div>
        <p class="step-instr">${STEP_INSTRUCTIONS[step]}</p>
      </div>
      ${step === 1 ? step1HTML(p) : step === 2 ? step2HTML(p) : step3HTML(p)}
    </div>`;
  }
  function placeStepInd(instant) {
    const ind = $('.step-ind'), act = $('.step-btn.active');
    if (!ind || !act) return;
    if (instant) ind.style.transition = 'none';
    ind.style.width = `${act.offsetWidth}px`;
    ind.style.height = `${act.offsetHeight}px`;
    ind.style.top = `${act.offsetTop}px`;
    ind.style.transform = `translateX(${act.offsetLeft}px)`;
    if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
  }

  /* ---------- Step 1: screening rules + criteria ---------- */
  function rulesDraft(p) {
    return UI.rules[p.id] || (UI.rules[p.id] = {
      tol: String(p.experience_tolerance_years), thr: String(p.exception_skills_threshold), wS: String(p.weight_skills), wD: String(p.weight_desirable),
      comps: p.competencies.map((c) => ({ ...c })), rank: p.rank_by_suitability,
    });
  }
  const rulesTotal = (d) => (Number(d.wS) || 0) + (Number(d.wD) || 0) + d.comps.reduce((a, c) => a + (Number(c.weight) || 0), 0);
  function rulesTotalHTML(d) { const t = rulesTotal(d); return `<span class="small strong num ${t === 100 ? 'pass' : 'fail'}" id="rules-total">${t} / 100</span>`; }
  function step1HTML(p) {
    const d = rulesDraft(p);
    const numField = (key, labelText, hintText, step) => `<label class="field"><span class="label">${labelText}</span><input class="input" type="number" min="0" step="${step || 1}" value="${esc(d[key])}" data-rule="${key}"><span class="hint">${hintText}</span></label>`;
    const markRow = (name, key, idx) => `<li>${idx == null ? `<span class="name">${esc(name)}</span>` : `<input class="input input-sm" style="flex:1;min-width:0" value="${esc(name)}" placeholder="Field name, e.g. Problem solving" data-comp-name="${idx}" aria-label="Field name">`}
      <input class="input input-sm num" type="number" min="0" max="100" value="${esc(idx == null ? d[key] : d.comps[idx].weight)}" ${idx == null ? `data-rule="${key}"` : `data-comp-w="${idx}"`} aria-label="${esc(name || 'Field')} marks">
      ${idx == null ? '<span style="width:32px"></span>' : `<button class="btn btn-ghost btn-icon btn-sm" style="width:32px" type="button" data-act="comp-remove" data-i="${idx}" aria-label="Remove ${esc(name)}">${icon('trash', 'ic-sm')}</button>`}</li>`;
    const total = rulesTotal(d);
    const c = UI.crit;
    return `<section class="card card-pad stack maxw">
        <h2 class="card-title">${icon('sliders')}Screening rules for this post</h2>
        <p class="small muted"><span class="strong">Must-have</span> criteria decide eligibility: failing one means not eligible. Everything else is <span class="strong">soft</span>. Skills and desirable items are scored and used to rank candidates within each result group. Experience is not scored: meeting the requirement is a must-have, and a small shortfall is handled by the tolerance below. Gemini marks each criterion from the JD's own wording; change it with the Must-have tick below.</p>
        <div class="grid2">
          ${numField('tol', 'Experience tolerance (years)', 'Short of a must-have experience requirement by up to this much → needs review instead of rejected.', '0.5')}
          ${numField('thr', 'Skills match for “strong candidate” (%)', 'Within the tolerance AND at least this skills match → tagged “Strong candidate, with exception”.')}
        </div>
        <div class="stack" style="gap:8px">
          <div class="row-between"><p class="small strong">Scoring marks (total must be 100)</p>${rulesTotalHTML(d)}</div>
          <ul class="marks">${markRow('Technical skills', 'wS')}${markRow('Desirable items', 'wD')}${d.comps.map((cp, i) => markRow(cp.name, null, i)).join('')}</ul>
          <button class="btn-link" type="button" data-act="comp-add" style="align-self:flex-start">${icon('plus', 'ic-sm')}Add field</button>
        </div>
        <label class="check"><input type="checkbox" data-rule-check="rank" ${d.rank ? 'checked' : ''}>Show results ranked by suitability score (best first) by default</label>
        <div class="row">
          <button class="btn btn-primary" type="button" data-act="save-rules" id="save-rules" ${total !== 100 ? 'disabled title="Scoring marks must add up to 100"' : ''}>${icon('save')}Save rules</button>
          ${UI.rulesSaved[p.id] ? `<span class="small pass strong">Saved. Applies on the next screening.</span>` : ''}
        </div>
      </section>
      <section class="card card-pad stack maxw">
        <div class="row-between" style="align-items:flex-start">
          <div><h2 class="card-title">${icon('edit')}Review JD criteria</h2><p class="small muted" style="margin-top:4px">These were auto-extracted from the JD. Edit, add or remove anything, then confirm to continue.</p></div>
          <button class="btn btn-secondary" type="button" data-act="crit-add-toggle">${icon('plus')}Add criterion</button>
        </div>
        ${p.base_age_min != null ? `<div class="note note-info" style="padding:8px 12px">${icon('info')}<span>Base age range: ${p.base_age_min}–${p.base_age_max}${p.age_relaxation_rules.length ? ` · ${plural(p.age_relaxation_rules.length, 'category relaxation rule')} apply automatically` : ''}</span></div>` : ''}
        ${c.adding ? critFormHTML(c.newc, 'new') : ''}
        <div class="stack" style="gap:8px">
          ${p.criteria.map((cr) => (c.editing === cr.id ? `<div class="crit-item">${critFormHTML(c.draft, cr.id)}</div>` : critViewHTML(cr))).join('')}
          ${p.criteria.length === 0 ? '<p class="small muted">No criteria yet. Add one above.</p>' : ''}
        </div>
        <div class="row" style="justify-content:flex-end;border-top:1px solid var(--border);padding-top:14px">
          <button class="btn btn-primary" type="button" data-act="step" data-n="2" ${p.criteria.length ? '' : 'disabled'}>Confirm criteria${icon('arrow')}</button>
        </div>
      </section>`;
  }
  function critViewHTML(cr) {
    return `<div class="crit-item">
      <div class="row-between" style="align-items:flex-start">
        <div style="min-width:0;flex:1" class="stack" >
          <div class="crit-chips"><span class="ctype">${cr.type}</span>${cr.is_essential ? '<span class="cmust">Must-have</span>' : ''}
            ${cr.type === 'skill' && cr.is_essential && cr.required_match_percentage != null ? `<span class="cmin">Minimum ${cr.required_match_percentage}% match required</span>` : ''}
            ${cr.type === 'skill' && !(cr.is_essential && cr.required_match_percentage != null) ? '<span class="chip" style="height:22px;font-size:12px">Information only</span>' : ''}</div>
          <p class="small fg">${esc(cr.description)}</p>
        </div>
        <div class="row" style="flex:none">
          <button class="btn btn-secondary btn-sm" type="button" data-act="crit-edit" data-id="${cr.id}" title="Edit criterion">${icon('edit', 'ic-sm')}Edit</button>
          <button class="btn btn-danger btn-sm" type="button" data-act="crit-delete" data-id="${cr.id}" title="Delete criterion">${icon('trash', 'ic-sm')}Delete</button>
        </div>
      </div>
      ${cr.type === 'skill' && cr.skill_items ? skillEditorHTML(cr.skill_items, cr.related_mark, false, cr.id) : ''}
    </div>`;
  }
  function skillEditorHTML(items, related, editable, owner) {
    const scored = items.filter((i) => i.weight > 0);
    const outOf = scored.reduce((a, i) => a + i.weight, 0);
    const wsel = (w, i) => `<select class="select input-sm" data-skill-w="${i}" data-owner="${owner}" title="Weight of this skill in the skills score">${[[1, '1 (full)'], [0.5, '0.5 (half)'], [0, '0 (not scored)']].map(([v, l]) => `<option value="${v}" ${v === w ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return `<div class="stack" style="gap:8px">
      <div class="row-between"><p class="small strong">Skills and weights</p><p class="xs muted">Same skill = 1 mark · related skill = ${related == null ? 0.5 : related} · none = 0, multiplied by the weight. Max score: ${outOf}</p></div>
      <label class="row small"><span class="strong">Mark for a related skill</span><input class="input input-sm" style="width:80px" inputmode="decimal" value="${related == null ? 0.5 : related}" data-related="${owner}" title="Any number from 0 to 1"><span class="xs muted" data-related-hint="${owner}">Any value from 0 to 1, e.g. 0.2 (a similar tool, like Tableau for Power BI)</span></label>
      ${items.length === 0 ? '<p class="small muted">No skills listed yet.</p>' : ''}
      <ul class="skills-grid">${items.map((it, i) => `<li class="skill-row ${it.weight === 0 ? 'zero' : ''}">${editable ? `<input class="input input-sm" style="flex:1;min-width:0" value="${esc(it.name)}" data-skill-name="${i}" data-owner="${owner}" aria-label="Skill name">` : `<span title="${esc(it.name)}">${esc(it.name)}</span>`}${wsel(it.weight, i)}${editable ? `<button class="btn btn-ghost btn-icon btn-sm" style="width:30px" type="button" data-act="skill-remove" data-i="${i}" data-owner="${owner}" title="Remove this skill" aria-label="Remove ${esc(it.name)}">${icon('x', 'ic-sm')}</button>` : ''}</li>`).join('')}</ul>
      ${editable ? `<div class="row"><input class="input input-sm" style="width:240px" placeholder="Add a skill, e.g. SQL" id="new-skill-${owner}" data-new-skill="${owner}"><button class="btn btn-secondary btn-sm" type="button" data-act="skill-add" data-owner="${owner}">${icon('plus', 'ic-sm')}Add skill</button></div>` : ''}
    </div>`;
  }
  function critFormHTML(d, owner) {
    return `<form class="panel-soft" data-form="crit" data-owner="${owner}">
      <div class="grid2">
        <label class="field"><span class="label">Type</span><select class="select" data-cf="type" style="width:100%">${['age', 'education', 'experience', 'skill', 'other'].map((t) => `<option value="${t}" ${d.type === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="check" style="align-self:end;min-height:40px"><input type="checkbox" data-cf="is_essential" ${d.is_essential ? 'checked' : ''}>Must-have</label>
      </div>
      ${d.type === 'skill' && d.is_essential ? `<label class="row small"><span class="strong">Minimum match % to qualify:</span><input class="input input-sm" style="width:90px" type="number" min="1" max="100" placeholder="e.g. 60" value="${d.required_match_percentage == null ? '' : d.required_match_percentage}" data-cf="required_match_percentage"><span class="xs muted">Candidates below this score will be marked not eligible.</span></label>` : ''}
      <label class="field"><span class="label">Description</span><textarea class="textarea" data-cf="description" placeholder="Describe the criterion…" required>${esc(d.description)}</textarea></label>
      ${d.type === 'skill' ? skillEditorHTML(d.skill_items || [], d.related_mark, true, owner) : ''}
      <div class="row" style="justify-content:flex-end">
        <button class="btn btn-secondary" type="button" data-act="crit-cancel" data-owner="${owner}">Cancel</button>
        <button class="btn btn-primary" type="submit">${owner === 'new' ? 'Save criterion' : `${icon('save')}Save`}</button>
      </div>
    </form>`;
  }

  /* ---------- Step 2: upload candidates (the three current options) ---------- */
  const MODES = [
    { value: 'roster', title: 'Roster with resume links', description: 'Only the sheet. Candidates are screened from their row first; resumes are then downloaded from the links in the sheet for shortlisted candidates.' },
    { value: 'resumes', title: 'Resumes ZIP only', description: 'No roster. Each resume (PDF/Word, or one folder per candidate) is one candidate, and the resume is the whole truth: name, contact details and DOB are read from it and every resume is screened by Gemini.' },
    { value: 'roster_resumes', title: 'Roster + resumes ZIP', description: 'The sheet (e.g. a Google Form export) plus a ZIP of resumes. Each resume is matched to its row by the name, email or phone in the file name, and the sheet is checked against the resume.' },
  ];
  const fmtBytes = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);
  function step2HTML(p) {
    const f = UI.files[p.id] || (UI.files[p.id] = { roster: null, zip: null });
    const mode = p.uploadMode;
    const needsRoster = mode !== 'resumes', needsZip = mode !== 'roster';
    const can = (!needsRoster || f.roster) && (!needsZip || f.zip);
    const missing = needsRoster && !f.roster && needsZip && !f.zip ? 'Add the roster and the resumes ZIP to continue' : needsRoster && !f.roster ? 'Add the roster to continue' : 'Add the resumes ZIP to continue';
    const busy = UI.uploadPhase[p.id] === 'uploading';
    const slot = (kind, labelText, hint, ic, accept) => f[kind]
      ? `<div class="slot-file"><div class="slot-ic">${icon('ok')}</div><div class="slot-text"><strong>${esc(f[kind].name)}</strong><span>${fmtBytes(f[kind].size)} · ${labelText}</span></div><button class="btn btn-secondary btn-sm" type="button" data-act="file-remove" data-kind="${kind}" title="Remove file">${icon('x', 'ic-sm')}Remove</button></div>`
      : `<label class="slot" data-drop="${kind}"><div class="slot-ic">${icon(ic)}</div><div class="slot-text"><strong>${labelText}</strong><span>${hint}</span></div><span class="slot-browse">Browse or drop</span><input type="file" class="sr-only" hidden accept="${accept}" data-file="${kind}"></label>`;
    const s = UI.showSummary[p.id] && p.uploadSummary;
    return `<div class="stack-lg" style="max-width:720px">
      <button class="back" type="button" data-act="step" data-n="1">${icon('back', 'ic-sm')}Back to criteria</button>
      <section class="card card-pad stack">
        <h2 class="card-title">${icon('upload')}Upload candidates</h2>
        <fieldset class="modes" ${busy ? 'disabled' : ''}>
          <legend>What are you uploading?</legend>
          ${MODES.map((m) => `<label class="mode ${mode === m.value ? 'on' : ''}"><input type="radio" name="upload-mode" value="${m.value}" ${mode === m.value ? 'checked' : ''} data-mode><span><strong>${m.title}</strong><span>${m.description}</span></span></label>`).join('')}
        </fieldset>
        <div class="stack" style="gap:10px">
          ${needsRoster ? slot('roster', 'Candidate roster', "The department's sheet or Google Form export · .xlsx, .xls or .csv", 'sheet', '.xlsx,.xls,.csv,.txt') : ''}
          ${needsZip ? slot('zip', 'Resumes ZIP', mode === 'resumes' ? 'PDF or Word resumes, loose or one folder per candidate · .zip' : 'Resumes named with the candidate’s name, email or phone · .zip', 'zip', '.zip') : ''}
        </div>
        <button class="btn btn-primary" type="button" data-act="upload" ${can && !busy ? '' : 'disabled'} style="width:100%">${busy ? `${icon('loader', 'spin')}Uploading candidates…` : `${icon('upload')}${can ? 'Upload & Start Screening' : missing}`}</button>
        ${UI.uploadError[p.id] && UI.uploadPhase[p.id] === 'error' ? `<div class="note note-danger">${icon('warn')}<span>${esc(UI.uploadError[p.id])}</span></div>` : ''}
        ${s ? `<div class="note note-success" style="flex-direction:column;gap:8px"><span class="row strong pass">${icon('ok', 'ic-sm')}${plural(s.total, 'candidate')} uploaded</span>
          <div class="sum-chips"><span class="badge tone-success">${s.complete} ready to screen</span>${s.replaced ? `<span class="badge tone-accent">${s.replaced} existing replaced (will need re-screening)</span>` : ''}${s.incomplete ? `<span class="badge tone-warning">${s.incomplete} incomplete documents</span>` : ''}${s.missing ? `<span class="badge tone-danger">${s.missing} ${s.mode === 'resumes' ? 'without a readable resume' : 'missing documents'}</span>` : ''}${s.resumesMatched != null ? `<span class="badge tone-accent">${plural(s.resumesMatched, 'resume')} matched to the roster</span>` : ''}</div>
          ${s.unmatchedFiles.length ? `<div class="small review"><p class="strong review">${plural(s.unmatchedFiles.length, 'resume file')} matched no roster row (rename them with the candidate’s name, email or phone and upload again):</p><p>${esc(s.unmatchedFiles.join(', '))}</p></div>` : ''}</div>` : ''}
      </section>
      ${p.candidates.length ? `<div class="note note-info" style="align-items:center;justify-content:space-between;flex-wrap:wrap">${icon('info')}<span style="flex:1;min-width:200px">${plural(p.candidates.length, 'candidate')} already uploaded for this profile. Re-uploading the same roster replaces them.</span><button class="btn-link" type="button" data-act="step" data-n="3">Skip to results ${icon('arrow', 'ic-sm')}</button></div>` : ''}
    </div>`;
  }
  async function doUpload(p) {
    const mode = p.uploadMode;
    UI.uploadError[p.id] = null; UI.screeningError[p.id] = null; UI.runId[p.id] = null; UI.boardRun[p.id] = null;
    UI.uploadPhase[p.id] = 'uploading'; UI.step[p.id] = 3; UI.showSummary[p.id] = false;
    renderPage();
    await wait(1800);
    if (UI.errors) {
      UI.uploadPhase[p.id] = 'error';
      UI.uploadError[p.id] = 'The roster has no column that looks like a candidate ID. Check the sheet, or set up a department template for it in Preferences.';
      if (UI.route === 'profile' && UI.pid === p.id) renderPage();
      return;
    }
    const n = mode === 'roster' ? 24 : mode === 'resumes' ? 18 : 30;
    const replaced = p.candidates.length;
    const seed = 50 + Math.floor(Math.random() * 400);
    p.candidates = Array.from({ length: n }, (_, i) => M.makeCandidate(p, i, mode, seed));
    if (mode === 'roster_resumes') p.candidates[n - 1].ingestion_status = 'no_documents_found';
    p.uploadSummary = { mode, total: n, replaced, complete: mode === 'roster_resumes' ? n - 1 : n, incomplete: 0, missing: mode === 'roster_resumes' ? 1 : 0, resumesMatched: mode === 'roster_resumes' ? n - 1 : null, unmatchedFiles: mode === 'roster_resumes' ? ['resume_final(1).pdf'] : [] };
    UI.files[p.id] = { roster: null, zip: null };
    UI.uploadPhase[p.id] = 'idle'; UI.showSummary[p.id] = true;
    toast('Candidates uploaded', `${plural(n, 'candidate')} added. Screening starts now.`);
    startScreening(p, {});
  }

  /* ---------- Step 3: results ---------- */
  function step3HTML(p) {
    return `<div class="stack-lg">
      <div id="pt-resume">${resumeHTML(p)}</div>
      <div id="pt-banners">${bannersHTML(p)}</div>
      <div id="pt-loader">${loaderHTML(p)}</div>
      <div id="pt-summary">${summaryHTML(p)}</div>
      <section class="card" id="pt-listcard">${listCardHTML(p)}</section>
    </div>`;
  }
  const PARTS = { resume: ['pt-resume', resumeHTML], banners: ['pt-banners', bannersHTML], loader: ['pt-loader', loaderHTML], summary: ['pt-summary', summaryHTML], listcard: ['pt-listcard', listCardHTML], list: ['pt-list', listHTML] };
  function refresh(p, ...names) {
    if (UI.route !== 'profile' || UI.pid !== p.id || stepOf(p) !== 3) return;
    const focusId = document.activeElement && document.activeElement.id;
    names.forEach((n) => { const [id, fn] = PARTS[n]; const el = document.getElementById(id); if (el) el.innerHTML = fn(p); });
    if (names.includes('listcard') || names.includes('list')) $$('#page .col-count .nf').forEach((el) => roll(el, Number(el.dataset.to), true));
    if (focusId && document.getElementById(focusId) && document.activeElement !== document.getElementById(focusId)) document.getElementById(focusId).focus();
  }

  function fetchStatus(p) {
    const s = { pending: 0, fetching: 0, fetched: 0, failed: 0, no_link: 0, shortlisted_waiting: 0 };
    p.candidates.forEach((c) => { if (c.resume_fetch_status) s[c.resume_fetch_status]++; if (c.resume_fetch_status === 'pending' && (c.status === 'eligible' || c.status === 'needs_review')) s.shortlisted_waiting++; });
    return s;
  }
  function resumeHTML(p) {
    const s = fetchStatus(p);
    const total = s.pending + s.fetching + s.fetched + s.failed + s.no_link;
    if (!total) return '';
    const running = s.fetching > 0;
    return `<section class="card card-pad stack">
      <h2 class="card-title">${icon('filedown')}Resumes</h2>
      <p class="small muted">Candidates are first screened from their roster row. Fetching downloads the resume only for eligible / needs-review candidates, then re-screens them with it. A candidate whose resume cannot be retrieved is moved to manual review.</p>
      <div class="sum-chips"><span class="badge tone-success">${s.fetched} fetched</span>${s.fetching ? `<span class="badge tone-warning">${s.fetching} fetching…</span>` : ''}<span class="badge tone-neutral">${s.pending} not fetched yet</span>${s.failed ? `<span class="badge tone-danger">${s.failed} failed</span>` : ''}${s.no_link ? `<span class="badge tone-warning">${s.no_link} without a link</span>` : ''}</div>
      <div class="row">
        <button class="btn btn-primary" type="button" data-act="fetch-resumes" ${running || s.shortlisted_waiting === 0 ? 'disabled' : ''}>${running ? `${icon('loader', 'spin')}Fetching resumes…` : `${icon('filedown')}Fetch resumes for ${s.shortlisted_waiting} shortlisted`}</button>
        ${s.failed ? `<button class="btn btn-secondary" type="button" data-act="retry-failed" ${running ? 'disabled' : ''}>Retry failed</button>` : ''}
      </div>
      ${UI.fetchError[p.id] ? `<div class="note note-danger">${icon('warn')}<span>${esc(UI.fetchError[p.id])}</span></div>` : ''}
    </section>`;
  }
  function bannersHTML(p) {
    const phase = UI.uploadPhase[p.id] || 'idle';
    const outdated = p.candidates.filter((c) => c.results_outdated).length;
    let h = '';
    if (phase === 'uploading') h += `<div class="note note-accent" style="padding:18px 20px;align-items:center">${icon('loader', 'spin')}<div><p class="strong">Uploading candidates & matching documents…</p><p class="small muted">Screening will start automatically as soon as the upload finishes. You can stay on this screen.</p></div></div>`;
    if (phase === 'error') h += `<div class="note note-danger" style="padding:18px 20px;align-items:center;flex-wrap:wrap">${icon('warn')}<div style="flex:1;min-width:200px"><p class="strong fail">Upload failed</p><p class="small">${esc(UI.uploadError[p.id])}</p></div><button class="btn btn-secondary" type="button" data-act="back-to-upload">Back to upload</button></div>`;
    if (outdated > 0 && !runActive(p) && phase !== 'uploading') h += `<div class="note note-warning" style="align-items:center;flex-wrap:wrap">${icon('warn')}<p style="flex:1;min-width:240px"><span class="strong">${outdated} result${outdated === 1 ? ' was' : 's were'}</span> produced before the criteria were last edited. ${outdated === 1 ? 'It doesn’t' : 'They don’t'} reflect the current criteria until re-screened.</p><button class="btn btn-secondary" type="button" data-act="open-rescreen">${icon('rotate')}Review &amp; re-screen</button></div>`;
    return h ? `<div class="stack">${h}</div>` : '';
  }
  // Multi Step Loader, inline in the page (not the full-screen overlay). The steps are run milestones
  // the API really reports (processed/total). The JD is parsed at upload and resumes are fetched with
  // their own button, so neither is a screening stage.
  function loaderHTML(p) {
    const run = runOf(p);
    if (!isActive(run) || !run.total_candidates) return '';
    const pct = Math.round((run.processed_count / run.total_candidates) * 100);
    const stopping = run.status === 'stopping';
    const steps = [
      ['done', 'Screening started', run.started_at],
      ['active', stopping ? 'Stopping' : 'Screening candidates', stopping ? 'Finishing candidates already in progress' : `${run.processed_count} of ${run.total_candidates} done${run.failed_count ? ` · ${run.failed_count} failed` : ''}`],
      ['', 'Ranked results ready', stopping ? 'The rest keep their previous result' : 'Best first, by suitability score'],
    ];
    return `<section class="card loader" aria-live="polite">
      <ol class="loader-steps">${steps.map(([st, l, sub]) => `<li class="lstep ${st}"><span class="dot">${st === 'done' ? icon('check') : st === 'active' ? icon(stopping ? 'square' : 'loader', stopping ? '' : 'spin') : ''}</span><span>${l}<small class="num">${esc(sub)}</small></span></li>`).join('')}</ol>
      <div class="loader-body">
        <div class="row-between" style="align-items:flex-start">
          <div style="min-width:0;flex:1"><div class="row" style="margin-bottom:6px">${badge(run.status)}</div><p class="loader-title">${stopping ? 'Stopping. Finishing candidates already in progress…' : 'Screening candidates against the JD criteria…'} <span class="num">${run.processed_count}/${run.total_candidates}</span> done${run.failed_count ? ` · ${run.failed_count} failed` : ''}</p>
          <p class="small muted" style="margin-top:2px">Each candidate gets the age-limit check first (rule-based, no AI), then one Gemini check of the other criteria. Eligible and needs-review candidates also get certificates, government experience and competencies scored. Results appear below as they finish.</p></div>
          <span class="loader-pct num">${pct}%</span>
        </div>
        <div class="bar"><span style="width:${pct}%"></span></div>
        <div class="row"><button class="btn btn-danger" type="button" data-act="stop" ${stopping ? 'disabled' : ''} title="Stop screening. Candidates not yet started keep their previous result.">${icon('square')}${stopping ? 'Stopping…' : 'Stop'}</button></div>
      </div>
    </section>`;
  }
  function summaryHTML(p) {
    const c = countBy(p.candidates);
    const run = runOf(p);
    const busy = runActive(p) || UI.uploadPhase[p.id] === 'uploading';
    const unscreened = c.not_evaluated || 0;
    return `<section class="card card-pad stack">
      <div class="row-between">
        <div class="row" style="gap:16px">${['eligible', 'needs_review', 'not_eligible', 'not_evaluated'].map((s) => `<span class="row" style="gap:6px">${badge(s)}<b class="fg num">${c[s] || 0}</b></span>`).join('')}</div>
        <div class="row">
          <button class="btn btn-secondary" type="button" data-act="step" data-n="2">${icon('upload')}Upload more</button>
          <button class="btn btn-secondary" type="button" data-act="add-candidate" title="Manually add one candidate (walk-in / late application)">${icon('plus')}Add candidate</button>
          ${unscreened ? `<button class="btn btn-primary" type="button" data-act="screen-unscreened" id="screen-btn" ${busy ? 'disabled' : ''} title="Screen only candidates without a result yet. Candidates who already have one are left untouched.">${icon('play')}Screen unscreened (${unscreened})</button>` : ''}
          <button class="btn btn-secondary" type="button" data-act="open-rescreen" ${busy || !p.candidates.length ? 'disabled' : ''} title="Re-evaluate every candidate, including those that already have a result (e.g. after editing criteria)">${icon('rotate')}Re-screen all</button>
          <button class="btn btn-danger" type="button" data-act="delete-all" ${busy || !p.candidates.length ? 'disabled' : ''} title="Remove every candidate but keep the JD and criteria">${icon('trash')}Delete all candidates</button>
        </div>
      </div>
      ${UI.screeningError[p.id] ? `<div class="note note-danger">${icon('warn')}<span>${esc(UI.screeningError[p.id])}</span></div>` : ''}
      ${run && run.total_candidates === 0 ? '<p class="small muted">Everyone already has a result. Use Re-screen all to re-evaluate all candidates against the current criteria.</p>' : ''}
      ${run && run.total_candidates > 0 && !isActive(run) ? `<div class="row-between small"><span class="fg">Screening ${run.status === 'stopped' ? 'stopped' : 'finished'}. ${run.processed_count}/${run.total_candidates} candidates processed${run.status === 'stopped' ? ' (the rest keep their previous result)' : ''}${run.failed_count ? ` · ${run.failed_count} failed` : ''}</span>
        <span class="row">${run.remaining_candidates ? `<button class="btn btn-primary" type="button" data-act="continue" data-run="${run.id}">${icon('play')}Continue (${run.remaining_candidates} remaining)</button>` : ''}${badge(run.status)}</span></div>` : ''}
    </section>`;
  }
  function listCardHTML(p) {
    const view = UI.view[p.id] || 'table';
    return `<div class="card-head">
        <h2 class="card-title">${icon('users')}Candidates</h2>
        <div class="row">
          ${p.candidates.length ? `<div class="seg" role="group" aria-label="View">
            <button type="button" data-act="view" data-v="board" aria-pressed="${view === 'board'}">${icon('board', 'ic-sm')}Live board</button>
            <button type="button" data-act="view" data-v="table" aria-pressed="${view === 'table'}">${icon('table', 'ic-sm')}Table</button></div>
            <span class="chip">${p.candidates.length} total</span>` : ''}
        </div>
      </div>
      ${p.candidates.length && view === 'table' ? toolbarHTML(p) : ''}
      <div id="pt-list">${listHTML(p)}</div>`;
  }
  function scoped(p) { const f = tf(p); return p.candidates.filter((c) => f.run === 'all' || c.last_screening_run_id === f.run); }
  function toolbarHTML(p) {
    const f = tf(p);
    const sc = scoped(p);
    const cnt = countBy(sc);
    const rc = sc.reduce((a, c) => { if (c.resume_fetch_status) a[c.resume_fetch_status] = (a[c.resume_fetch_status] || 0) + 1; return a; }, {});
    const ranked = (f.order || (p.rank_by_suitability === false ? 'roster' : 'ranked')) === 'ranked';
    const runs = p.runs.filter((r) => p.candidates.some((c) => c.last_screening_run_id === r.id));
    const sel = f.run !== 'all' && p.runs.find((r) => r.id === f.run);
    const busy = runActive(p) || UI.uploadPhase[p.id] === 'uploading';
    return `<div class="row" style="padding:12px 20px;border-bottom:1px solid var(--border);gap:10px">
      <label class="search"><span class="sr-only">Search candidates</span>${icon('search')}<input class="input" id="t-search" type="search" placeholder="Search by name, ID or email…" value="${esc(f.q)}" data-tf="q"></label>
      <select class="select" id="t-status" data-tf="status" title="Filter candidates by screening status" aria-label="Status">
        <option value="all" ${f.status === 'all' ? 'selected' : ''}>All (${sc.length})</option>
        <option value="eligible" ${f.status === 'eligible' ? 'selected' : ''}>Eligible (${cnt.eligible || 0})</option>
        <option value="not_evaluated" ${f.status === 'not_evaluated' ? 'selected' : ''}>Not screened yet (${cnt.not_evaluated || 0})</option>
        <option value="needs_review" ${f.status === 'needs_review' ? 'selected' : ''}>Manual review (${cnt.needs_review || 0})</option>
        <option value="not_eligible" ${f.status === 'not_eligible' ? 'selected' : ''}>Not eligible (${cnt.not_eligible || 0})</option></select>
      <select class="select" id="t-resume" data-tf="resume" title="Filter candidates by the state of their resume" aria-label="Resume">
        <option value="all">All resumes</option>
        ${[['fetched', 'Resume fetched'], ['pending', 'Not fetched yet'], ['failed', 'Fetch failed'], ['no_link', 'No resume link']].map(([v, l]) => `<option value="${v}" ${f.resume === v ? 'selected' : ''}>${l} (${rc[v] || 0})</option>`).join('')}</select>
      <select class="select" id="t-order" data-tf="order" title="Order the list best-first by score, or in the original roster order" aria-label="Order">
        <option value="ranked" ${ranked ? 'selected' : ''}>Ranked: best first</option><option value="roster" ${ranked ? '' : 'selected'}>Roster order</option></select>
      <span class="row" style="gap:6px" title="Suitability score range (new in the plan)"><input class="input input-sm num" id="t-min" style="width:76px" type="number" min="0" max="100" placeholder="Min" value="${esc(f.min)}" data-tf="min" aria-label="Minimum score"><span class="muted">–</span><input class="input input-sm num" id="t-max" style="width:76px" type="number" min="0" max="100" placeholder="Max" value="${esc(f.max)}" data-tf="max" aria-label="Maximum score"></span>
      ${runs.length ? `<select class="select" id="t-run" data-tf="run" title="Show only candidates from one particular screening run. Useful after changing criteria and re-screening." aria-label="Screening">
        <option value="all">All screenings</option>${runs.map((r) => { const n = p.candidates.filter((c) => c.last_screening_run_id === r.id).length; return `<option value="${r.id}" ${f.run === r.id ? 'selected' : ''}>Screening of ${r.started_at} (${plural(n, 'candidate')})</option>`; }).join('')}</select>` : ''}
      ${sel ? `<button class="btn btn-secondary" type="button" data-act="rescreen-these" ${busy || !sc.length ? 'disabled' : ''} title="Re-evaluate only this screening's candidates against the current criteria">${icon('rotate')}Re-screen these (${sc.length})</button>
        <button class="btn btn-danger" type="button" data-act="delete-these" ${busy || !sc.length ? 'disabled' : ''} title="Remove only this screening's candidates">${icon('trash')}Delete these (${sc.length})</button>` : ''}
    </div>`;
  }
  function filtered(p) {
    const f = tf(p);
    const q = f.q.trim().toLowerCase();
    const ranked = (f.order || (p.rank_by_suitability === false ? 'roster' : 'ranked')) === 'ranked';
    let list = scoped(p);
    list = ranked ? M.rankCandidates(list) : list.slice().sort((a, b) => a.rosterRow - b.rosterRow);
    return { ranked, list: list
      .filter((c) => f.status === 'all' || c.status === f.status)
      .filter((c) => f.resume === 'all' || c.resume_fetch_status === f.resume)
      .filter((c) => f.min === '' || (c.suitability_score != null && c.suitability_score >= Number(f.min)))
      .filter((c) => f.max === '' || (c.suitability_score != null && c.suitability_score <= Number(f.max)))
      .filter((c) => !q || (c.name || '').toLowerCase().includes(q) || (c.external_id || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q)) };
  }
  function certCell(c) {
    const certs = c.cv_certifications;
    if (certs == null) return `<span class="muted">${c.status !== 'not_evaluated' ? 'No readable CV' : '—'}</span>`;
    if (!certs.length) return '<span class="muted">None mentioned in CV</span>';
    return `<ul style="list-style:none;padding:0;min-width:170px">${certs.map((x) => `<li>${esc(x.name)}${x.issuer || x.year ? ` <span class="muted">(${esc([x.issuer, x.year].filter(Boolean).join(', '))})</span>` : ''}</li>`).join('')}</ul>`;
  }
  function listHTML(p) {
    if (!p.candidates.length) return `<div class="empty"><div class="empty-ic">${icon('users')}</div><p class="strong">No candidates yet</p><p class="small muted">Go to Step 2 to upload the candidate roster.</p><button class="btn btn-secondary" type="button" data-act="step" data-n="2">${icon('upload')}Upload candidates</button></div>`;
    if ((UI.view[p.id] || 'table') === 'board') return boardHTML(p);
    const { ranked, list } = filtered(p);
    if (!list.length) return '<div class="empty"><p class="small fg">No candidates match your search or filter.</p></div>';
    return `<div class="tbl-wrap"><table class="tbl"><thead><tr>${ranked ? '<th>#</th>' : ''}<th>Candidate</th><th>Score</th><th>Skills match</th><th>Email</th><th>Documents</th><th>Certificates in CV</th><th>Status</th><th></th></tr></thead><tbody>
      ${list.map((c, i) => `<tr>${ranked ? `<td class="muted strong num">${i + 1}</td>` : ''}
        <td><div class="cell-name">${esc(c.name || 'Unnamed candidate')}</div><div class="cell-sub num">${esc(c.external_id)}</div></td>
        <td class="strong num">${c.suitability_score != null ? c.suitability_score : '—'}</td>
        <td class="strong num">${c.skill_match_percentage != null ? `${c.skill_match_percentage}%` : '—'}</td>
        <td>${esc(c.email || '—')}</td>
        <td>${c.resume_fetch_status ? `<div title="${esc(c.resume_fetch_error || '')}">${badge(c.resume_fetch_status)}${c.resume_fetch_status === 'failed' && c.resume_fetch_error ? `<p class="cell-note">${esc(c.resume_fetch_error)}</p>` : ''}</div>` : badge(c.ingestion_status)}</td>
        <td>${certCell(c)}</td>
        <td>${statusBadges(c)}${c.review_note && c.review_tag ? `<p class="cell-note">${esc(c.review_note)}</p>` : ''}</td>
        <td class="r"><button class="btn-link" type="button" data-act="open-candidate" data-cid="${c.id}">Review ${icon('arrow', 'ic-xs')}</button></td></tr>`).join('')}
    </tbody></table></div>`;
  }

  /* ---------- Live board (the signature moment) ---------- */
  const COLS = [['eligible', 'Ranked by suitability score'], ['needs_review', 'Eligible with exception first, then by score'], ['not_eligible', 'Ranked by suitability score']];
  function boardScope(p) {
    const br = UI.boardRun[p.id];
    return p.candidates.filter((c) => c.status !== 'not_evaluated' && (!br || c.last_screening_run_id === br));
  }
  function boardHTML(p) {
    const list = M.rankCandidates(boardScope(p));
    const br = UI.boardRun[p.id] && p.runs.find((r) => r.id === UI.boardRun[p.id]);
    const waiting = runActive(p);
    return `<p class="xs muted" style="padding:12px 20px 0">${br ? `Showing the screening of ${br.started_at}. Select a card to see why.` : 'Showing every screened candidate. Select a card to see why.'}</p>
      <div class="board">${COLS.map(([k, sub]) => { const items = list.filter((c) => c.status === k); return `<section class="col" aria-label="${M.label(k)}">
        <div class="col-head">${badge(k)}<span class="col-count"><span class="nf" data-col="${k}" data-to="${items.length}">${items.length}</span></span></div>
        <p class="col-sub">${sub}</p>
        <ul class="col-list" data-list="${k}" ${items.length ? '' : 'hidden'}>${items.map((c) => `<li data-cid="${c.id}">${cardHTML(c)}</li>`).join('')}</ul>
        <p class="col-empty" data-empty="${k}" ${items.length ? 'hidden' : ''}>${waiting ? 'Waiting for results…' : 'No candidates in this group.'}</p></section>`; }).join('')}</div>`;
  }
  function cardHTML(c) {
    const g = M.resultGroup(c);
    return `<button class="cand" type="button" data-act="quick-look" data-cid="${c.id}">
      <span class="cand-top"><span style="min-width:0"><span class="cand-name">${esc(c.name)}</span><span class="cand-id num">${esc(c.external_id)} · ${esc(c.normalized_category)}</span></span><span class="score"><b class="num">${c.suitability_score ?? '—'}</b><span>Score</span></span></span>
      <span class="cell-badges">${g !== c.status ? badge(g) : ''}${c.gov_tag ? tag('gov_tag') : ''}${c.review_tag && g === c.status ? tag(c.review_tag) : ''}${c.status_overridden ? '<span class="chip chip-edited">edited</span>' : ''}</span>
    </button>`;
  }
  function boardInsert(p, c) {
    const list = document.querySelector(`[data-list="${c.status}"]`);
    if (!list) return;
    const old = document.querySelector(`.col-list li[data-cid="${c.id}"]`);
    if (old) old.remove();
    document.querySelector(`[data-empty="${c.status}"]`).hidden = true;
    list.hidden = false;
    const kids = [...list.children];
    const tops = new Map(kids.map((k) => [k, k.getBoundingClientRect().top]));
    const ranked = M.rankCandidates(boardScope(p).filter((x) => x.status === c.status));
    const idx = ranked.indexOf(c);
    const li = document.createElement('li');
    li.dataset.cid = c.id; li.innerHTML = cardHTML(c);
    list.insertBefore(li, list.children[idx] || null);
    $$('.nf[data-col]').forEach((el) => { const n = boardScope(p).filter((x) => x.status === el.dataset.col).length; el.dataset.to = n; roll(el, n); });
    if (reduced()) return;
    const ease = 'cubic-bezier(.2,.75,.25,1)';
    kids.forEach((k) => { const dy = tops.get(k) - k.getBoundingClientRect().top; if (dy) k.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 260, easing: ease }); });
    li.animate([{ opacity: 0, transform: 'translateY(-8px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: ease });
  }

  /* ---------- screening engine (plays back the run the page polls) ---------- */
  function startScreening(p, { force = false, scopeRun = null, outdated = false }) {
    UI.screeningError[p.id] = null; UI.runId[p.id] = null;
    closeOverlay();
    if (UI.errors) { UI.screeningError[p.id] = 'Something went wrong while starting screening. Please try again, or contact IT support if it keeps happening.'; renderPage(); return; }
    let targets = p.candidates.filter((c) => !scopeRun || c.last_screening_run_id === scopeRun);
    if (!force) targets = targets.filter((c) => c.status === 'not_evaluated' && !c.computed_status);
    else if (outdated) targets = targets.filter((c) => c.results_outdated);
    const run = { id: `r${Date.now()}`, t: Date.now(), started_at: now(), status: targets.length ? 'running' : 'completed', total_candidates: targets.length, processed_count: 0, failed_count: 0, remaining_candidates: 0, queue: targets.map((c) => c.id) };
    p.runs.unshift(run);
    UI.runId[p.id] = run.id;
    if (scopeRun) tf(p).run = 'all';
    if (targets.length) { UI.boardRun[p.id] = run.id; UI.view[p.id] = 'board'; }
    if (UI.route === 'profile' && UI.pid === p.id) renderPage();
    if (targets.length) tick(p, run);
  }
  function tick(p, run) {
    later(() => {
      if (!S.profiles.includes(p) || !p.runs.includes(run)) return;
      const id = run.queue.shift();
      const c = findCand(p, id);
      if (c) {
        if (c.status === 'not_evaluated' && !c.computed_status && c.ingestion_status === 'no_documents_found') { run.failed_count++; }
        else { M.applyEvaluation(c, p); }
        c.last_screening_run_id = run.id; c.results_outdated = c.computed_status ? false : null;
        run.processed_count++;
      }
      const done = run.queue.length === 0;
      if (done) run.status = 'completed';
      else if (run.status === 'stopping') { run.status = 'stopped'; run.remaining_candidates = run.queue.length; }
      onProgress(p, run, c);
      if (run.status === 'running') tick(p, run);
      if (run.status === 'completed') toast('Screening finished', `${run.processed_count} of ${run.total_candidates} candidates processed.`);
      if (run.status === 'stopped') toast('Screening stopped', `${run.processed_count} of ${run.total_candidates} processed. ${run.remaining_candidates} remaining.`, 'warning');
    }, run.processed_count === 0 ? 900 : 360 + Math.random() * 480);
  }
  function onProgress(p, run, c) {
    if (UI.route !== 'profile' || UI.pid !== p.id || stepOf(p) !== 3) { if (UI.route === 'dashboard') renderPage(); return; }
    if (!isActive(run)) { renderPage(); return; }
    refresh(p, 'loader', 'summary', 'resume');
    if ((UI.view[p.id] || 'table') === 'board' && c && c.status !== 'not_evaluated') boardInsert(p, c);
    else if ((UI.view[p.id] || 'table') === 'table') refresh(p, 'list');
  }
  function stopRun(p) { const r = runOf(p); if (r && r.status === 'running') { r.status = 'stopping'; refresh(p, 'loader'); } }
  function continueRun(p, runId) {
    const r = p.runs.find((x) => x.id === runId);
    if (!r || !r.remaining_candidates) return;
    closeOverlay();
    if (!r.queue || !r.queue.length) r.queue = p.candidates.filter((c) => c.last_screening_run_id !== r.id).slice(0, r.remaining_candidates).map((c) => c.id);
    r.status = 'running'; r.remaining_candidates = 0; r.t = Date.now();
    UI.runId[p.id] = r.id; UI.boardRun[p.id] = r.id; UI.view[p.id] = 'board';
    renderPage();
    tick(p, r);
  }
  async function fetchResumes(p, retry) {
    if (UI.errors) { UI.fetchError[p.id] = 'Resume fetching is not available right now. Try again in a few minutes.'; refresh(p, 'resume'); return; }
    UI.fetchError[p.id] = null;
    const targets = p.candidates.filter((c) => (retry ? c.resume_fetch_status === 'failed' : c.resume_fetch_status === 'pending' && (c.status === 'eligible' || c.status === 'needs_review')));
    targets.forEach((c) => { c.resume_fetch_status = 'fetching'; c.resume_fetch_error = null; });
    refresh(p, 'resume', 'list');
    toast('Fetching resumes', `${plural(targets.length, 'resume')} for shortlisted candidates.`, 'info');
    for (let i = 0; i < targets.length; i++) {
      await wait(420);
      const c = targets[i];
      if (!p.candidates.includes(c)) continue;
      const fails = !retry && (M.hash(c.id) % 6 === 0);
      if (fails) { c.resume_fetch_status = 'failed'; c.resume_fetch_error = 'The link returned 403: the Google Drive file is not shared.'; }
      else { c.resume_fetch_status = 'fetched'; c.documents = [{ id: 'd1', original_filename: `${M.slug(c.name)}_resume.pdf` }]; }
      M.applyEvaluation(c, p);
      refresh(p, 'resume', 'summary', 'list');
    }
    const failed = targets.filter((c) => c.resume_fetch_status === 'failed').length;
    toast('Resumes fetched', `${targets.length - failed} fetched and re-screened${failed ? `, ${failed} failed (moved to manual review)` : ''}.`, failed ? 'warning' : 'success');
  }

  /* ======================================================================
     Overlays: Animated Modal, drawer, confirm
     ====================================================================== */
  let lastFocus = null, overlayClose = null;
  function openOverlay(html, { drawer = false, wide = false, onClose = null } = {}) {
    closeOverlay(true);
    lastFocus = document.activeElement;
    overlayClose = onClose;
    $('#overlay').innerHTML = `<div class="scrim" data-act="close-overlay"></div>${drawer ? `<aside class="drawer" role="dialog" aria-modal="true">${html}</aside>` : `<div class="modal-wrap"><div class="modal ${wide ? 'wide' : ''}" role="dialog" aria-modal="true">${html}</div></div>`}`;
    requestAnimationFrame(() => { $('#overlay .scrim').classList.add('open'); $('#overlay .modal, #overlay .drawer').classList.add('open'); });
    const f = $('#overlay [autofocus]') || $('#overlay .modal-head button, #overlay button');
    if (f) f.focus();
  }
  function closeOverlay(instant) {
    const ov = $('#overlay');
    if (!ov || !ov.innerHTML) return;
    const cb = overlayClose; overlayClose = null;
    if (instant) ov.innerHTML = '';
    else { $$('.open', ov).forEach((e) => e.classList.remove('open')); setTimeout(() => { if (!$('#overlay .open')) ov.innerHTML = ''; }, 200); }
    if (cb) cb();
    if (lastFocus && document.body.contains(lastFocus)) lastFocus.focus();
  }
  const modalHead = (title, ic) => `<div class="modal-head"><h2>${ic ? icon(ic) : ''}${title}</h2><button class="btn btn-ghost btn-icon" type="button" data-act="close-overlay" aria-label="Close">${icon('x')}</button></div>`;
  let confirmFn = null;
  function confirmBox({ title, body, confirm, danger = true }, fn) {
    confirmFn = fn;
    openOverlay(`${modalHead(title)}<div class="modal-body"><p class="small fg" style="white-space:pre-line">${esc(body)}</p></div>
      <div class="modal-foot"><button class="btn btn-secondary" type="button" data-act="close-overlay" autofocus>Cancel</button><button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" type="button" data-act="confirm-yes">${confirm}</button></div>`);
  }

  function openRescreen(p, { runId }) {
    const cands = p.candidates.filter((c) => !runId || c.last_screening_run_id === runId);
    const byId = new Map(p.runs.map((r) => [r.id, r]));
    const groups = new Map();
    cands.forEach((c) => {
      const run = c.last_screening_run_id ? byId.get(c.last_screening_run_id) : undefined;
      const key = c.results_outdated == null ? 'unscreened' : run ? run.id : 'untracked';
      const lbl = key === 'unscreened' ? 'Not screened yet' : run ? `Screening of ${run.started_at}` : 'Screened individually / before sessions were tracked';
      const g = groups.get(key) || { key, label: lbl, run, count: 0, outdated: 0 };
      g.count++; if (c.results_outdated) g.outdated++;
      groups.set(key, g);
    });
    const rows = [...groups.values()].sort((a, b) => (a.run ? -a.run.t : a.key === 'untracked' ? 1 : 2) - (b.run ? -b.run.t : b.key === 'untracked' ? 1 : 2));
    const total = cands.length, outdated = cands.filter((c) => c.results_outdated).length;
    const resumable = runId ? null : p.runs.find((r) => r.remaining_candidates);
    const remaining = resumable ? resumable.remaining_candidates : 0;
    const nothing = outdated === 0 && remaining === 0;
    const scope = runId ? ` candidates from the screening of ${byId.get(runId).started_at}` : ' candidates';
    UI.rescreenScope = { pid: p.id, runId: runId || null };
    openOverlay(`${modalHead(`Re-screen${scope}`, 'rotate')}<div class="modal-body">
      <div class="stack" style="gap:8px"><p class="small strong">Where the current ${total} results come from</p>
        <div class="card" style="box-shadow:none;overflow:hidden"><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Session</th><th class="r">Candidates</th><th class="r">Outdated</th></tr></thead><tbody>
        ${rows.map((g) => `<tr><td><div class="row">${esc(g.label)}${g.run && g.run.status !== 'completed' ? badge(g.run.status) : ''}</div>${g.run && g.run.status !== 'completed' ? `<p class="cell-sub">reached ${g.run.processed_count} of ${g.run.total_candidates} planned</p>` : ''}</td><td class="r strong num">${g.count}</td><td class="r strong num ${g.outdated ? 'review' : 'muted'}">${g.key === 'unscreened' ? '—' : g.outdated}</td></tr>`).join('')}
        </tbody></table></div></div></div>
      ${remaining ? `<div class="note note-accent" style="flex-direction:column;gap:10px"><p>The re-screen of <span class="strong">${resumable.started_at}</span> was stopped after ${resumable.processed_count} of ${resumable.total_candidates}. <span class="strong">${remaining}</span> candidate${remaining === 1 ? ' was' : 's were'} never reached.</p><button class="btn btn-primary" type="button" data-act="continue" data-run="${resumable.id}" style="align-self:flex-start">${icon('play')}Continue with the remaining ${remaining}</button></div>` : ''}
      ${outdated ? `<div class="note note-warning" style="flex-direction:column;gap:10px"><p class="row" style="align-items:flex-start;flex-wrap:nowrap">${icon('warn', 'review')}<span><span class="strong">${outdated}</span> result${outdated === 1 ? ' was' : 's were'} produced before the criteria were last edited, so ${outdated === 1 ? 'it doesn’t' : 'they don’t'} reflect the current criteria.</span></p><button class="btn ${remaining ? 'btn-secondary' : 'btn-primary'}" type="button" data-act="rs-outdated" style="align-self:flex-start">${icon('rotate')}Re-screen only the ${outdated} outdated</button></div>` : ''}
      ${nothing ? `<div class="note note-success">${icon('ok')}<p>Nothing has changed since these results were produced. Every result already reflects the current criteria. Re-screening uses one Gemini call per candidate. Do you still want to re-screen all ${total}?</p></div>` : ''}
      <p class="xs muted">Changes to the experience tolerance, thresholds, suitability weights and skill weights are applied to existing results straight away, so they never need a re-screen.</p>
    </div><div class="modal-foot"><button class="btn btn-secondary" type="button" data-act="close-overlay">Cancel</button><button class="btn ${nothing ? 'btn-primary' : 'btn-secondary'}" type="button" data-act="rs-all" ${total ? '' : 'disabled'}>${icon('rotate')}${nothing ? `Yes, re-screen all ${total}` : `Re-screen all ${total}`}</button></div>`, { wide: true });
  }

  function openAddCandidate() {
    openOverlay(`${modalHead('Add candidate', 'userplus')}<form data-form="add-cand"><div class="modal-body">
      <input class="input" id="ac-external_id" required placeholder="Candidate ID * (e.g. IHM/JA/1900/10001)" aria-label="Candidate ID" autofocus>
      <div class="grid2">
        <input class="input" id="ac-name" placeholder="Full name" aria-label="Full name">
        <input class="input" id="ac-email" type="email" placeholder="Email" aria-label="Email">
        <input class="input" id="ac-phone" placeholder="Phone" aria-label="Phone">
        <input class="input" id="ac-dob" placeholder="DOB (YYYY-MM-DD)" aria-label="Date of birth">
        <input class="input" id="ac-gender" placeholder="Gender" aria-label="Gender">
        <input class="input" id="ac-category" placeholder="Category (UR / SC / ST / OBC / EWS)" aria-label="Category">
      </div>
      <textarea class="textarea" id="ac-declared" rows="3" placeholder="Declared qualifications & experience (what the candidate claims; screening verifies this against the documents)" aria-label="Declared qualifications and experience"></textarea>
      <div class="field"><label class="label" for="ac-docs">Documents (PDFs: certificates, experience letters, resume)</label><input id="ac-docs" type="file" multiple accept=".pdf,image/*" class="small"><span class="hint">Without documents the candidate is stored but skipped by screening (marked "no documents").</span></div>
      <p class="note note-danger" id="ac-error" hidden></p>
    </div><div class="modal-foot"><button class="btn btn-secondary" type="button" data-act="close-overlay">Cancel</button><button class="btn btn-primary" type="submit" id="ac-submit" disabled>Add candidate</button></div></form>`);
  }

  function openQuickLook(p, c) {
    const g = M.resultGroup(c);
    openOverlay(`${modalHead(esc(c.name))}<div class="modal-body">
      <p class="small muted num">${esc(c.external_id)} · Category ${esc(c.normalized_category)} · Suitability score ${c.suitability_score ?? '—'}</p>
      <div class="cell-badges">${badge(g)}${c.gov_tag ? tag('gov_tag') : ''}${c.review_tag && g === c.status ? tag(c.review_tag) : ''}</div>
      ${c.review_note ? `<div class="note note-info">${icon('info')}<span>${esc(c.review_note)}</span></div>` : ''}
      <ul class="stack" style="list-style:none;padding:0;gap:10px">${c.evaluations.map((e) => `<li class="eval r-${e.result}" style="padding:12px 14px"><div class="row-between"><span class="row"><span class="ctype">${e.criterion_type}</span>${e.is_essential ? '<span class="cmust">Must-have</span>' : ''}</span>${e.criterion_type !== 'skill' || e.is_essential ? evalBadge(e.result) : ''}</div><p class="reason small" data-gen>${esc(e.reasoning)}</p></li>`).join('')}</ul>
    </div><div class="modal-foot"><button class="btn btn-secondary" type="button" data-act="close-overlay">Close</button><button class="btn btn-primary" type="button" data-act="open-candidate" data-cid="${c.id}">Open full review${icon('arrow')}</button></div>`, { drawer: true });
    if (!reduced()) $$('#overlay .reason[data-gen]').forEach(textGenerate);
  }

  /* ======================================================================
     Candidate review
     ====================================================================== */
  function radarSVG(secs) {
    const W = 460, H = 380, cx = W / 2, cy = H / 2 + 6, R = 110, n = secs.length;
    const ang = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n;
    const pt = (i, v) => [cx + Math.cos(ang(i)) * R * v, cy + Math.sin(ang(i)) * R * v];
    const ring = (v) => secs.map((_, i) => pt(i, v).join(',')).join(' ');
    const wrap = (label) => { const lines = []; label.split(/\s+/).forEach((w) => { const l = lines[lines.length - 1]; if (l !== undefined && `${l} ${w}`.length <= 14) lines[lines.length - 1] = `${l} ${w}`; else lines.push(w); }); return lines; };
    return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;max-width:460px;display:block;margin:0 auto" role="img" aria-label="Candidate score by field">
      ${[0.25, 0.5, 0.75, 1].map((v) => `<polygon points="${ring(v)}" style="fill:none;stroke:var(--border)"/>`).join('')}
      ${[50, 100].map((v) => `<text x="${cx + 4}" y="${cy - R * (v / 100) + 11}" style="font-size:10px;fill:var(--muted)">${v}%</text>`).join('')}
      ${secs.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" style="stroke:var(--border)"/>`; }).join('')}
      <polygon points="${secs.map((s, i) => pt(i, (s.value || 0) / 100).join(',')).join(' ')}" style="fill:var(--foreground);fill-opacity:.1;stroke:var(--foreground);stroke-width:2;stroke-linejoin:round"/>
      ${secs.map((s, i) => { const [x, y] = pt(i, (s.value || 0) / 100); return `<circle cx="${x}" cy="${y}" r="4" style="fill:var(--foreground)"/>`; }).join('')}
      ${secs.map((s, i) => { const [x, y] = pt(i, 1.14); const cos = Math.cos(ang(i)), sin = Math.sin(ang(i)); const anchor = Math.abs(cos) < 0.2 ? 'middle' : cos > 0 ? 'start' : 'end'; const lines = wrap(s.label); const lh = 14, bh = (lines.length + 1) * lh; const top = sin < -0.2 ? y - bh + lh / 2 : sin > 0.2 ? y + lh / 2 : y - bh / 2 + lh / 2;
        return `<text x="${x}" y="${top}" text-anchor="${anchor}" style="font-size:12px;fill:var(--foreground)">${lines.map((l, j) => `<tspan x="${x}" dy="${j ? lh : 0}" font-weight="600">${esc(l)}</tspan>`).join('')}<tspan x="${x}" dy="${lh}" font-weight="700" style="fill:var(--accent-text)">${s.value != null ? `${Math.round(s.value)}%` : 'not scored'}</tspan></text>`; }).join('')}
    </svg>`;
  }
  function skillTableHTML(marks, weight, paper) {
    const scored = marks.filter((m) => m.weight > 0), outOf = scored.reduce((a, m) => a + m.weight, 0), tot = Math.round(scored.reduce((a, m) => a + m.points, 0) * 100) / 100;
    const pct = outOf ? Math.round((1000 * tot) / outOf) / 10 : null;
    const score = pct == null ? '—' : `${tot} / ${outOf} = ${pct}%${weight ? ` → ${Math.round(pct * weight) / 100} / ${weight} marks` : ''}`;
    const LV = { same: ['Same skill', 'pass'], related: ['Related skill', 'review'], none: ['Not found', 'fail'] };
    const SRC = { sheet: 'Sheet', resume: 'Resume', both: 'Sheet + resume' };
    return `<div class="tbl-wrap"><table class="${paper ? '' : 'tbl'}"><thead><tr><th>JD skill</th><th>Candidate has</th><th>Match</th><th>Found in</th><th class="r" style="text-align:right">Mark × weight</th><th class="r" style="text-align:right">Points</th></tr></thead><tbody>
      ${marks.map((m) => `<tr style="${m.weight === 0 ? 'opacity:.6' : ''}"><td class="strong">${esc(m.skill)}</td><td>${esc(m.candidate_skill || '—')}${m.reason ? `<p class="cell-sub">${esc(m.reason)}</p>` : ''}</td><td class="${paper ? '' : LV[m.level][1]} strong" style="white-space:nowrap">${paper ? LV[m.level][0].replace(' skill', '') : LV[m.level][0]}</td><td class="muted">${m.source ? SRC[m.source] : '—'}</td><td style="text-align:right" class="muted num">${m.weight === 0 ? 'not scored' : `${m.mark} × ${m.weight}`}</td><td style="text-align:right" class="strong num">${m.weight === 0 ? '—' : m.points}</td></tr>`).join('')}
      <tr><td colspan="5" style="text-align:right" class="strong">Skills score</td><td style="text-align:right;white-space:nowrap" class="strong num">${score}</td></tr></tbody></table></div>`;
  }
  function candidateHTML() {
    const p = curP(), c = findCand(p, UI.cid);
    if (!c) return '<p class="fail strong">Candidate not found.</p>';
    const screened = c.status !== 'not_evaluated';
    const ev = c.evaluations;
    const pass = ev.filter((e) => e.result === 'pass').length, fail = ev.filter((e) => e.result === 'fail').length, rev = ev.filter((e) => e.result === 'needs_review').length;
    const o = UI.override;
    const secs = screened ? M.sections(c, p) : [];
    const scoredW = secs.filter((s) => s.value != null).reduce((a, s) => a + s.weight, 0), totalW = secs.reduce((a, s) => a + s.weight, 0);
    const det = (ic, l, v) => (v ? `<div><dt>${icon(ic, 'ic-xs')}${l}</dt><dd>${v}</dd></div>` : '');
    return `<div class="stack-lg maxw">
      <div class="stack" style="gap:10px">
        <button class="back" type="button" data-act="open-profile" data-pid="${p.id}" data-step="3">${icon('back', 'ic-sm')}Back to job profile</button>
        <div class="row-between" style="align-items:flex-start">
          <div><h2 style="font:600 28px/1.15 var(--font-display)">${esc(c.name || 'Unnamed candidate')}</h2><p class="small" style="margin-top:4px"><span class="strong">ID: ${esc(c.external_id)}</span>${c.email ? ` · ${esc(c.email)}` : ''}</p></div>
          <div class="stack" style="gap:6px;align-items:flex-end">${badge(c.status)}${c.gov_tag ? tag('gov_tag') : ''}${c.review_tag ? tag(c.review_tag, c.review_note) : ''}${c.status_overridden ? `<span class="chip chip-edited">Overridden · ${esc(c.overridden_at)}</span>` : ''}</div>
        </div>
      </div>
      <div class="row">
        ${screened ? `<button class="btn btn-secondary" type="button" data-act="open-report" data-kind="hr">${icon('printer')}HR report</button><button class="btn btn-secondary" type="button" data-act="open-report" data-kind="brief">${icon('printer')}Committee brief</button>` : ''}
        <button class="btn btn-primary" type="button" data-act="screen-one" id="screen-one">${icon('play')}Screen this candidate</button>
        <button class="btn btn-secondary ${o.open ? 'is-on' : ''}" type="button" data-act="override-toggle" aria-expanded="${o.open}">${icon('shield')}Override status</button>
      </div>
      ${UI.screenError ? `<div class="note note-danger">${icon('warn')}<span>${esc(UI.screenError)}</span></div>` : ''}
      ${o.open ? `<form class="card card-pad override" data-form="override">
        <p class="strong">Set new status</p>
        <div class="row">${['eligible', 'not_eligible', 'needs_review'].map((s) => `<button type="button" class="opt o-${s}" data-act="override-pick" data-s="${s}" aria-pressed="${o.status === s}">${icon(TONE_ICON[toneOf(s)], 'ic-sm')}${M.label(s)}</button>`).join('')}</div>
        <textarea class="textarea" id="ov-reason" placeholder="Reason for override (recommended; kept in the audit trail)…" aria-label="Reason for override">${esc(o.reason)}</textarea>
        <div class="row" style="justify-content:flex-end"><button class="btn btn-secondary" type="button" data-act="override-toggle">Cancel</button><button class="btn btn-primary" type="submit">Confirm override</button></div>
      </form>` : ''}
      <section class="card card-pad stack">
        <h2 class="card-title">${icon('user')}Candidate details</h2>
        <dl class="dl">${det('mail', 'Email', esc(c.email))}${det('phone', 'Phone', esc(c.phone))}${det('calendar', 'Date of birth', M.fmtDate(c.dob))}${det('user', 'Gender', esc(c.gender))}${det('tag', 'Category', `${esc(c.normalized_category)}${c.raw_category !== c.normalized_category ? ` <span class="muted" style="font-weight:400">(${esc(c.raw_category)})</span>` : ''}`)}
          <div><dt>Documents</dt><dd>${badge(c.ingestion_status)}</dd></div>${c.status_overridden && c.computed_status ? `<div><dt>AI decision</dt><dd>${badge(c.computed_status)}</dd></div>` : ''}</dl>
      </section>
      ${c.resume_consistency ? `<section class="card card-pad stack"><div class="row-between"><h2 class="card-title">Resume vs roster check</h2>${c.resume_consistency.overall === 'inconsistent' ? '<span class="badge tone-danger">' + icon('no') + 'Mismatch found</span>' : c.resume_consistency.overall === 'consistent' ? '<span class="badge tone-success">' + icon('ok') + 'Consistent</span>' : '<span class="badge tone-neutral">Could not verify</span>'}</div>
        <ul class="list-rows">${c.resume_consistency.checks.map((k) => `<li><div class="row-between"><p class="small strong">${esc(k.item)}</p><span class="xs strong ${k.verdict === 'inconsistent' ? 'fail' : k.verdict === 'consistent' ? 'pass' : 'muted'}">${k.verdict}</span></div><p class="xs muted" style="margin-top:4px">Roster: ${esc(k.roster || '—')} · Resume: ${esc(k.resume || '—')}</p>${k.note ? `<p class="xs muted">${esc(k.note)}</p>` : ''}</li>`).join('')}</ul></section>` : ''}
      ${c.gov_experience ? `<section class="card card-pad stack"><div class="row-between"><h2 class="card-title">${icon('landmark')}Government relevant experience</h2>${c.gov_tag ? tag('gov_tag') : '<span class="chip">Not tagged</span>'}</div>
        <p class="xs muted">A job counts only when the employer is government / GovTech <em>and</em> the role is relevant to this post.</p>
        ${c.gov_experience.jobs.length ? `<ul class="list-rows">${c.gov_experience.jobs.map((j) => { const counts = j.is_government && j.role_relevant; return `<li><div class="row-between" style="align-items:flex-start"><p class="small strong">${esc(j.designation ? `${j.designation}, ` : '')}${esc(j.organisation)}${j.period ? ` <span class="muted" style="font-weight:400">· ${esc(j.period)}</span>` : ''}</p><span class="xs strong ${counts ? 'pass' : 'muted'}">${counts ? 'Counts' : j.is_government ? 'Government, role not relevant' : 'Not government'}</span></div>${j.reason ? `<p class="xs muted" style="margin-top:4px">${esc(j.reason)}</p>` : ''}</li>`; }).join('')}</ul>` : '<p class="small muted">No jobs found in the sheet or resume.</p>'}</section>` : ''}
      <section class="card card-pad stack"><h2 class="card-title">${icon('award')}Certificates mentioned in CV</h2>
        ${c.cv_certifications == null ? `<p class="small muted">${screened ? 'No readable CV/resume was found for this candidate, so no certificates could be extracted.' : 'Certificates are extracted from the CV when the candidate is screened.'}</p>` : !c.cv_certifications.length ? '<p class="small muted">The CV does not mention any certificates.</p>' : `<ul class="list-rows">${c.cv_certifications.map((x) => `<li><p class="small strong">${esc(x.name)}</p>${x.issuer || x.year ? `<p class="xs muted">${esc([x.issuer, x.year].filter(Boolean).join(' · '))}</p>` : ''}</li>`).join('')}</ul>`}</section>
      ${screened && secs.length ? `<section class="card card-pad stack"><div class="row-between"><h2 class="card-title">${icon('target')}Competency profile</h2><span class="small strong">Score <span style="font:600 26px/1 var(--font-display)" class="num">${c.suitability_score ?? '—'}</span><span class="muted"> / 100</span></span></div>
        ${c.competency_scores == null ? '<p class="small muted">Competencies are scored for eligible and needs-review candidates. Re-screen this candidate to score them.</p>' : ''}
        <div class="radar-wrap">${secs.length >= 3 ? radarSVG(secs) : '<div></div>'}
          <ul class="stack" style="list-style:none;padding:0;min-width:0">${secs.map((s) => { const earned = s.value != null ? (s.value * s.weight) / 100 : null; return `<li class="stack" style="gap:4px"><div class="row-between small"><span class="strong">${esc(s.label)}</span><span class="muted num">${earned != null ? `${Number(earned.toFixed(1))} / ${s.weight}` : `not scored / ${s.weight}`}</span></div><div class="sbar"><span style="width:${s.value || 0}%"></span></div>${s.detail ? `<p class="xs fg">${esc(s.detail)}</p>` : ''}${s.evidence ? `<p class="xs muted"><em>“${esc(s.evidence)}”</em>${s.source ? ` · ${esc(s.source)}` : ''}</p>` : ''}</li>`; }).join('')}</ul></div>
        ${scoredW < totalW && scoredW > 0 ? '<p class="xs muted">Fields marked “not scored” are left out and the score is scaled to 100 over the rest.</p>' : ''}</section>` : ''}
      ${ev.length ? `<div class="tri"><div class="tone-success">${icon('ok')}<div><b class="num">${pass}</b><span class="small fg">Passed</span></div></div><div class="tone-danger">${icon('no')}<div><b class="num">${fail}</b><span class="small fg">Failed</span></div></div><div class="tone-warning">${icon('help')}<div><b class="num">${rev}</b><span class="small fg">Needs review</span></div></div></div>` : ''}
      <section class="card card-pad stack"><h2 class="card-title">${icon('book')}Criterion evaluations</h2>
        ${!ev.length ? `<div class="empty"><div class="empty-ic">${icon('book')}</div><p class="strong">Not screened yet</p><p class="small muted">Run screening from the job profile page to evaluate this candidate.</p></div>` : ev.map((e) => `<article class="eval r-${e.result}">
          <div class="row-between" style="align-items:flex-start"><div class="row" style="align-items:flex-start;flex-wrap:nowrap;min-width:0">${icon(e.result === 'pass' ? 'ok' : e.result === 'fail' ? 'no' : 'help', e.result === 'pass' ? 'pass' : e.result === 'fail' ? 'fail' : 'review')}<div style="min-width:0"><div class="row" style="margin-bottom:4px"><span class="ctype">${e.criterion_type}</span>${e.is_essential ? '<span class="cmust">Must-have</span>' : ''}</div><p class="small strong">${esc(e.criterion_description)}</p></div></div>
            <div class="row">${typeof e.match_percentage === 'number' && e.criterion_type === 'skill' ? `<span class="badge tone-${e.match_percentage >= 70 ? 'success' : e.match_percentage >= 40 ? 'warning' : 'danger'}">Skills &amp; experience match: ${e.match_percentage}%</span>` : ''}${typeof e.match_percentage === 'number' && e.criterion_type !== 'skill' ? `<span class="badge tone-${e.match_percentage >= 100 ? 'success' : 'danger'}">Required experience: ${e.match_percentage}%</span>` : ''}${e.criterion_type !== 'skill' || e.is_essential ? evalBadge(e.result) : ''}</div></div>
          <div class="eval-body">
            ${e.skill_marks && e.skill_marks.length ? skillTableHTML(e.skill_marks, p.weight_skills) : ''}
            ${e.reasoning ? `<p class="reason" data-gen>${esc(e.reasoning)}</p>` : ''}
            ${e.citation_document ? `<p class="small">Source: <button class="btn-link" type="button" data-act="open-doc" style="font-weight:500">${esc(e.citation_document)}</button>${e.citation_page ? `, page ${e.citation_page}` : ''}</p>` : ''}
            ${e.criterion_type === 'skill' && typeof e.match_percentage === 'number' && !e.is_essential ? '<p class="xs muted">This score is for information only. It does not affect eligibility.</p>' : ''}
          </div></article>`).join('')}
      </section>
    </div>`;
  }

  /* ======================================================================
     Printable reports (HR report / committee brief)
     ====================================================================== */
  function reportHTML() {
    const p = curP(), c = findCand(p, UI.cid);
    if (!c) return '<p style="padding:32px" class="fail">Candidate not found.</p>';
    const kind = UI.report;
    const screened = p.candidates.filter((x) => x.status !== 'not_evaluated');
    const ri = M.rankCandidates(screened).indexOf(c);
    const skillEv = c.evaluations.find((e) => e.criterion_type === 'skill');
    const marks = (skillEv && skillEv.skill_marks) || [];
    const sc = marks.filter((m) => m.weight > 0), outOf = sc.reduce((a, m) => a + m.weight, 0), tot = sc.reduce((a, m) => a + m.points, 0);
    const pct = outOf ? Math.round((1000 * tot) / outOf) / 10 : null;
    const RT = { pass: 'Met', fail: 'Not met', needs_review: 'Needs review' };
    const showTag = c.review_tag && (kind === 'hr' || c.review_tag !== 'data_mismatch');
    const relMark = (p.criteria.find((x) => x.type === 'skill') || {}).related_mark ?? 0.5;
    const sec = (title, body) => `<section style="break-inside:avoid"><h2>${title}</h2>${body}</section>`;
    let body = '';
    if (kind === 'hr') {
      body += c.status_overridden ? sec('HR override', `<p>AI decision: <strong>${M.label(c.computed_status)}</strong> → changed to <strong>${M.label(c.status)}</strong> on ${esc(c.overridden_at)}.</p>${c.override_reason ? `<p class="pm">Reason: ${esc(c.override_reason)}</p>` : ''}`) : '';
      body += sec('Criteria', `<table><thead><tr><th>Criterion</th><th>Result</th><th>Evidence and reasoning</th></tr></thead><tbody>${c.evaluations.map((e) => `<tr><td style="width:32%"><span class="pm" style="font-size:10px;font-weight:700;text-transform:uppercase">${e.criterion_type}${e.is_essential ? ' · must-have' : ''}</span><br>${esc(e.criterion_description)}</td><td style="white-space:nowrap;font-weight:600">${e.criterion_type === 'skill' && !e.is_essential ? 'Scored' : RT[e.result]}${typeof e.match_percentage === 'number' ? `<br><span class="pm" style="font-weight:400">${e.match_percentage}%</span>` : ''}</td><td>${esc(e.reasoning)}${e.citation_document ? `<br><span class="pm" style="font-size:11px">Source: ${esc(e.citation_document)}${e.citation_page ? `, page ${e.citation_page}` : ''}</span>` : ''}</td></tr>`).join('')}</tbody></table>`);
      if (marks.length) body += sec('Skill marks', `<p class="pm" style="font-size:11px;margin-bottom:6px">Same skill = 1, related skill = ${relMark}, not found = 0; multiplied by the weight HR set for each skill. Points ÷ possible points = skills %, and that % of the skills weight gives the marks.</p>${skillTableHTML(marks, p.weight_skills, true)}`);
      if (c.gov_experience) body += sec('Government relevant experience', `<p class="pm" style="font-size:11px;margin-bottom:6px">A job counts only when the employer is government / GovTech and the role is relevant to this post.</p><table><thead><tr><th>Job</th><th>Period</th><th>Government</th><th>Relevant role</th><th>Counts</th></tr></thead><tbody>${c.gov_experience.jobs.map((j) => `<tr><td>${esc(j.designation)}, ${esc(j.organisation)}</td><td style="white-space:nowrap">${esc(j.period)}</td><td>${j.is_government ? 'Yes' : 'No'}</td><td>${j.role_relevant ? 'Yes' : 'No'}</td><td style="font-weight:600">${j.is_government && j.role_relevant ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table>`);
      if (c.resume_consistency) body += sec('Sheet vs resume check', `<table><thead><tr><th>Item</th><th>Sheet</th><th>Resume</th><th>Verdict</th></tr></thead><tbody>${c.resume_consistency.checks.map((k) => `<tr><td style="font-weight:600">${esc(k.item)}${k.note ? `<br><span class="pm" style="font-weight:400;font-size:11px">${esc(k.note)}</span>` : ''}</td><td>${esc(k.roster)}</td><td>${esc(k.resume)}</td><td style="font-weight:600;${k.verdict === 'inconsistent' ? 'color:#b91c1c' : ''}">${k.verdict === 'inconsistent' ? 'Mismatch' : k.verdict === 'consistent' ? 'Consistent' : 'Unverified'}</td></tr>`).join('')}</tbody></table>`);
      if (c.cv_certifications && c.cv_certifications.length) body += sec('Certificates mentioned in CV', `<ul style="padding-left:18px">${c.cv_certifications.map((x) => `<li>${esc(x.name)} <span class="pm">(${esc([x.issuer, x.year].filter(Boolean).join(', '))})</span></li>`).join('')}</ul>`);
      if (c.documents.length) body += sec('Documents on file', `<p>${c.documents.map((d) => esc(d.original_filename)).join(' · ')}</p>`);
      body += `<section class="g3" style="padding-top:28px;break-inside:avoid">${['Screened by', 'Verified by', 'Date'].map((l) => `<div class="sign">${l}</div>`).join('')}</section>`;
    } else {
      const jobs = (c.gov_experience && c.gov_experience.jobs) || [];
      const reqs = c.evaluations.filter((e) => e.criterion_type === 'experience' || e.criterion_type === 'education');
      const has = sc.filter((m) => m.level === 'same'), rel = sc.filter((m) => m.level === 'related'), miss = sc.filter((m) => m.level === 'none');
      const probes = [];
      if (c.review_tag && c.review_tag !== 'data_mismatch' && c.review_note) probes.push(c.review_note);
      rel.forEach((m) => probes.push(`${m.skill}: has ${m.candidate_skill} instead. Ask how quickly they could work in ${m.skill}.`));
      miss.sort((a, b) => b.weight - a.weight).forEach((m) => probes.push(`${m.skill}: no evidence in the sheet or resume. Check for hands-on experience.`));
      const colm = (t, items) => `<div><p class="pm" style="font-size:11px;font-weight:600;margin-bottom:4px">${t}</p>${items.length ? `<ul style="list-style:none;padding:0">${items.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : '<p class="pm">—</p>'}</div>`;
      body += `<div class="g2">${sec('Work history', jobs.length ? `<ul style="list-style:none;padding:0">${jobs.map((j) => `<li><strong>${esc(j.designation || 'Role not stated')}</strong>, ${esc(j.organisation)}${j.period ? ` <span class="pm">· ${esc(j.period)}</span>` : ''}${j.is_government && j.role_relevant ? ' <strong>· Govt</strong>' : ''}</li>`).join('')}</ul>` : '<p class="pm">Not available.</p>')}
        ${sec('Requirements', `<ul style="list-style:none;padding:0">${reqs.map((e) => `<li style="display:flex;justify-content:space-between;gap:12px"><span>${esc(e.criterion_description)}</span><strong style="white-space:nowrap">${RT[e.result]}${e.criterion_type === 'experience' && typeof e.match_percentage === 'number' ? ` (${e.match_percentage}%)` : ''}</strong></li>`).join('')}</ul>`)}</div>`;
      body += sec('Technical skills', `<div class="g3">${colm(`Has (${has.length})`, has.map((m) => m.skill))}${colm(`Related only (${rel.length})`, rel.map((m) => `${m.skill} (has ${m.candidate_skill})`))}${colm(`Missing (${miss.length})`, miss.map((m) => m.skill))}</div>`);
      if (c.cv_certifications && c.cv_certifications.length) body += sec('Certificates', `<p>${c.cv_certifications.map((x) => esc(x.name)).join(' · ')}</p>`);
      body += sec('Points to probe in the interview', probes.length ? `<ol style="padding-left:18px">${probes.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}</ol>` : '<p class="pm">No gaps found in the screening.</p>');
      body += sec('Panel notes', '<div class="notes-box"></div>');
    }
    return `<div id="report">
      <div class="rep-bar"><div>
        <button class="back" type="button" data-act="open-candidate" data-cid="${c.id}">${icon('back', 'ic-sm')}Back to candidate</button>
        <div class="row"><button class="btn btn-secondary" type="button" data-act="open-report" data-kind="${kind === 'hr' ? 'brief' : 'hr'}">${kind === 'hr' ? 'Switch to committee brief' : 'Switch to HR report'}</button><button class="btn btn-primary" type="button" data-act="print">${icon('printer')}Print / save as PDF</button></div>
      </div></div>
      <article class="paper">
        <header><div><p class="pm" style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">DIC · ${kind === 'hr' ? 'HR screening report' : 'Hiring committee brief'}</p><h1 style="margin-top:4px">${esc(c.name)}</h1><p class="pm">${esc(p.title)} · ID ${esc(c.external_id)}</p></div><p class="pm" style="font-size:11px">Generated ${now()}</p></header>
        <div class="g4"><div class="stat"><p>Status</p><p>${M.label(c.status)}</p></div><div class="stat"><p>Rank</p><p>${ri >= 0 ? `${ri + 1} of ${screened.length}` : '—'}</p></div><div class="stat"><p>Skills score</p><p>${pct == null ? '—' : p.weight_skills ? `${Math.round(pct * p.weight_skills) / 100} / ${p.weight_skills}` : `${pct}%`}</p></div><div class="stat"><p>Suitability</p><p>${c.suitability_score != null ? `${c.suitability_score} / 100` : '—'}</p></div></div>
        ${c.gov_tag || showTag ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:-8px">${c.gov_tag ? '<span class="ptag">Government relevant experience</span>' : ''}${showTag ? `<span class="ptag">${esc(M.label(c.review_tag))}${c.review_note ? `: ${esc(c.review_note)}` : ''}</span>` : ''}</div>` : ''}
        ${body}
      </article>
    </div>`;
  }

  /* ======================================================================
     Screening results (Reports page)
     ====================================================================== */
  const RFILTERS = [[undefined, 'All', 'users'], ['eligible', 'Eligible', 'ok'], ['eligible_with_exception', 'Eligible with exception', 'badgecheck'], ['needs_review', 'Needs review', 'help'], ['not_eligible', 'Not eligible', 'no'], ['not_evaluated', 'Not screened yet', 'clock']];
  function resultsHTML() {
    const p = curP();
    if (!p) return '<p class="fail">Job profile not found.</p>';
    const f = UI.rf;
    const ranked = f.ranked == null ? p.rank_by_suitability !== false : f.ranked;
    const groups = p.candidates.reduce((a, c) => { const g = M.resultGroup(c); a[g] = (a[g] || 0) + 1; return a; }, {});
    const gov = p.candidates.filter((c) => c.gov_tag).length;
    let list = p.candidates.filter((c) => (f.run === 'all' || c.last_screening_run_id === f.run) && (!f.status || M.resultGroup(c) === f.status) && (!f.gov || c.gov_tag));
    list = ranked ? M.rankCandidates(list) : list.slice().sort((a, b) => a.rosterRow - b.rosterRow);
    const runs = p.runs.filter((r) => p.candidates.some((c) => c.last_screening_run_id === r.id));
    const tiles = [['total', 'Total', 'users', p.candidates.length], ['eligible', 'Eligible', 'ok', groups.eligible || 0], ['eligible_with_exception', 'Eligible with exception', 'badgecheck', groups.eligible_with_exception || 0], ['needs_review', 'Needs review', 'help', groups.needs_review || 0], ['not_eligible', 'Not eligible', 'no', groups.not_eligible || 0], ['not_evaluated', 'Not screened yet', 'clock', groups.not_evaluated || 0]];
    const tcls = { eligible: 'pass', eligible_with_exception: 'pass', needs_review: 'review', not_eligible: 'fail' };
    return `<div class="stack-lg">
      <div class="page-head" style="align-items:flex-start">
        <div class="stack" style="gap:10px"><button class="back" type="button" data-act="open-profile" data-pid="${p.id}" data-step="3">${icon('back', 'ic-sm')}Back to job profile</button><h2>Results <span class="muted" style="font-family:var(--font-body);font-weight:400;font-size:22px">— ${esc(p.title)}</span></h2></div>
        <div class="stack" style="align-items:flex-end;gap:8px"><button class="btn btn-primary" type="button" data-act="export" id="export-btn">${icon('download')}Export to Excel</button>${UI.exportError ? `<p class="note note-danger" style="padding:6px 10px">${icon('warn', 'ic-sm')}${esc(UI.exportError)}</p>` : ''}</div>
      </div>
      <div class="tiles">${tiles.map(([k, l, ic, n]) => `<div class="tile"><span class="${tcls[k] || 'muted'}">${icon(ic, 'ic-sm')}</span><b class="num">${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="note note-info" style="padding:16px 18px">${icon('info')}<div><h3 style="font-size:15px;margin-bottom:6px">What do these results mean?</h3><ul class="help stack" style="gap:4px;padding-left:16px">
        <li><span class="strong pass">Eligible</span>: meets every must-have criterion.</li>
        <li><span class="strong pass">Eligible with exception</span>: misses the experience must-have by no more than the post's tolerance, but has strong skills. HR confirms the exception.</li>
        <li><span class="strong review">Needs manual review</span>: the system could not decide everything (e.g. sheet and resume disagree, resume not retrieved).</li>
        <li><span class="strong fail">Not eligible</span>: fails at least one must-have criterion.</li>
        <li><span class="strong muted">Not screened yet</span>: screening has not been run for this candidate.</li>
        <li>Ranking: by group in the order above, then by <span class="strong">suitability score</span> (skills match, desirable items and competencies such as projects, leadership and communication). Tags such as government experience never change the order. Use the filter instead.</li></ul></div></div>
      <div class="row-between">
        <div class="filters" role="group" aria-label="Status filter">${RFILTERS.map(([v, l, ic]) => `<button class="fbtn" type="button" data-act="rf-status" data-v="${v || ''}" aria-pressed="${f.status === v}">${icon(ic)}${l}</button>`).join('')}</div>
        <div class="row">
          <button class="fbtn" type="button" data-act="rf-ranked" aria-pressed="${ranked}" title="Rank best first: eligible, eligible with exception, needs review, not eligible; highest suitability score first within each">${ranked ? 'Ranked by suitability' : 'Rank by suitability'}</button>
          <button class="fbtn" type="button" data-act="rf-gov" aria-pressed="${f.gov}" title="Show only candidates with government / GovTech experience in a role relevant to this post">${icon('landmark')}Government experience (${gov})</button>
          ${runs.length ? `<select class="select" id="rf-run" data-rf="run" aria-label="Screening" title="Show only candidates from one particular screening run"><option value="all">All screenings</option>${runs.map((r) => `<option value="${r.id}" ${f.run === r.id ? 'selected' : ''}>Screening of ${r.started_at} (${plural(p.candidates.filter((c) => c.last_screening_run_id === r.id).length, 'candidate')})</option>`).join('')}</select>` : ''}
        </div>
      </div>
      <section class="card" style="overflow:hidden">
        ${!list.length ? `<div class="empty"><div class="empty-ic">${icon('users')}</div><p class="strong">No candidates match this filter</p><p class="small muted">Try a different status or screening filter above.</p></div>` : `
        <div class="tbl-wrap"><table class="tbl"><thead><tr><th>Candidate</th>${ranked ? '<th>#</th>' : ''}<th>Category</th><th>Suitability</th><th>Skills match</th><th>Certificates in CV</th><th>Status</th><th></th></tr></thead><tbody>
        ${list.map((c, i) => `<tr><td class="cell-name">${esc(c.name || c.external_id)}</td>${ranked ? `<td class="muted strong num">${i + 1}</td>` : ''}<td>${esc(c.normalized_category || c.raw_category || '—')}</td><td class="strong num">${c.suitability_score ?? '—'}</td><td class="strong num">${c.skill_match_percentage != null ? `${c.skill_match_percentage}%` : '—'}</td><td>${certCell(c)}</td><td>${statusBadges(c).replace('>edited<', '>Overridden<')}</td><td class="r"><button class="btn-link" type="button" data-act="open-candidate" data-cid="${c.id}">Review ${icon('arrow', 'ic-xs')}</button></td></tr>`).join('')}
        </tbody></table></div>`}
      </section>
    </div>`;
  }

  /* ======================================================================
     Preferences
     ====================================================================== */
  const TEMPLATE_FIELDS = [['external_id', 'Candidate ID (matches the folder name)', true], ['name', 'Name'], ['email', 'Email'], ['phone', 'Phone'], ['dob', 'Date of birth'], ['gender', 'Gender'], ['category', 'Category']];
  const SAMPLE_HEADERS = ['Application No.', 'Candidate Name', 'Email ID', 'Mobile No.', 'Date of Birth', 'Gender', 'Category', 'Highest Qualification', 'Total Experience (years)', 'Resume Link'];
  function settingsHTML() {
    const t = UI.tmpl;
    const canSave = t && t.name.trim() && t.headers && t.map.external_id && t.patterns.trim();
    return `<div class="stack-lg" style="max-width:720px">
      <div class="page-head"><div><h2>Preferences</h2><p>Account and appearance settings.</p></div></div>
      <section class="card card-pad stack"><h2 class="card-title">${icon('mail')}Account</h2>
        <div class="row-between"><div><p class="small strong">hr.desk@dic.gov.in</p><p class="small muted">HR reviewer</p></div><a class="btn btn-danger" href="#login">${icon('logout')}Log out</a></div></section>
      <section class="card card-pad stack">
        <div class="row-between"><h2 class="card-title">${icon('sheet')}Department templates</h2>${t ? '' : `<button class="btn btn-secondary btn-sm" type="button" data-act="tmpl-new">${icon('plus', 'ic-sm')}New template</button>`}</div>
        <p class="small muted">A template tells the system how a department's candidate sheet is laid out, so each department can keep its own column names.</p>
        <ul class="stack" style="list-style:none;padding:0;gap:8px">${S.templates.map((x) => `<li class="tmpl"><div style="min-width:0"><p class="small strong">${esc(x.name)}</p><p class="small muted">${x.evidence_mode === 'declared_primary' ? 'Application data + resume are the evidence' : 'Uploaded documents are the proof'}${x.description ? ` · ${esc(x.description)}` : ''}</p></div><button class="btn btn-ghost btn-icon" type="button" data-act="tmpl-delete" data-id="${x.id}" title="Delete template" aria-label="Delete ${esc(x.name)}">${icon('trash')}</button></li>`).join('')}</ul>
        ${t ? `<div class="panel-soft">
          <label class="field"><span class="label">Template name</span><input class="input" id="tm-name" placeholder="e.g. Ministry of X" value="${esc(t.name)}" data-tm="name"></label>
          <div class="field"><span class="label">Blank or sample sheet</span>
            ${t.file ? `<div class="slot-file" style="padding:10px 12px"><div class="slot-ic">${icon('ok')}</div><div class="slot-text"><strong>${esc(t.file)}</strong><span>${t.headers ? `${t.headers.length} columns found` : 'Reading columns…'}</span></div></div>` : `<label class="slot" data-drop="tmpl"><div class="slot-ic">${icon('sheet')}</div><div class="slot-text"><strong>Choose a sheet</strong><span>.xlsx, .xls, .csv or .txt</span></div><span class="slot-browse">Browse or drop</span><input type="file" class="sr-only" hidden accept=".xlsx,.xls,.csv,.txt" data-file="tmpl"></label>`}
            ${t.file && !t.headers ? `<span class="small muted row">${icon('loader', 'spin ic-sm')}Reading columns…</span>` : ''}</div>
          ${t.headers ? `<div class="stack" style="gap:10px">${TEMPLATE_FIELDS.map(([k, l, req]) => `<label class="map-row"><span class="small strong">${l}${req ? ' *' : ''}</span><select class="select" data-tm-map="${k}"><option value="">— not in this sheet —</option>${t.headers.map((h) => `<option ${t.map[k] === h ? 'selected' : ''}>${esc(h)}</option>`).join('')}</select></label>`).join('')}</div>
            <p class="small muted">Every other column is still sent to the screening as application data.</p>
            <label class="field"><span class="label">Resume file name contains</span><input class="input" value="${esc(t.patterns)}" data-tm="patterns"><span class="hint">Comma-separated. Identifies the resume inside each candidate's folder.</span></label>
            <label class="field"><span class="label">What counts as evidence?</span><select class="select" style="width:100%" data-tm="evidence"><option value="declared_primary" ${t.evidence === 'declared_primary' ? 'selected' : ''}>Application data + resume (no proof documents collected)</option><option value="documents_primary" ${t.evidence === 'documents_primary' ? 'selected' : ''}>Uploaded certificates and letters are the proof</option></select></label>` : ''}
          <div class="row" style="justify-content:flex-end"><button class="btn btn-secondary" type="button" data-act="tmpl-cancel">Cancel</button><button class="btn btn-primary" type="button" data-act="tmpl-save" id="tm-save" ${canSave ? '' : 'disabled'}>Save template</button></div>
        </div>` : ''}
      </section>
      <section class="card card-pad stack"><h2 class="card-title">${icon('moon')}Appearance</h2><p class="small muted">Toggle light/dark mode from the sun/moon button in the top-right header.</p></section>
      <section class="card card-pad stack"><h2 class="card-title">${icon('info')}About</h2><p class="small muted">RecruitAI Validator is DIC's automated recruitment screening system. It parses job descriptions (PDF or Word) into structured criteria, extracts candidate data from uploaded documents, runs AI-assisted eligibility screening, and lets HR review, override, and export final results.</p></section>
    </div>`;
  }

  /* ======================================================================
     Events
     ====================================================================== */
  function stateful(btn, busyLabel, doneLabel) {
    const html = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = `${icon('loader', 'spin')}${busyLabel}`;
    return { done: async () => { btn.innerHTML = `${icon('check')}${doneLabel}`; await wait(450); }, restore: () => { btn.disabled = false; btn.innerHTML = html; } };
  }
  function critOwner(owner) { return owner === 'new' ? UI.crit.newc : owner && UI.crit.editing === owner ? UI.crit.draft : null; }
  function markOutdated(p) { p.candidates.forEach((c) => { if (c.computed_status) c.results_outdated = true; }); p.criteriaEditedAt = now(); UI.prompted[p.id] = false; }

  document.addEventListener('click', async (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const a = el.dataset.act;
    const p = curP();
    switch (a) {
      case 'collapse': UI.collapsed = !UI.collapsed; $('#shell').classList.toggle('collapsed', UI.collapsed); el.setAttribute('aria-expanded', String(!UI.collapsed)); el.setAttribute('aria-label', `${UI.collapsed ? 'Expand' : 'Collapse'} sidebar`); break;
      case 'theme': { const next = isDark() ? 'light' : 'dark'; document.documentElement.dataset.theme = next; try { localStorage.setItem('mock-theme', next); } catch (err) { /* ignore */ } paintTheme(); Dots.refresh(); break; }
      case 'errors': UI.errors = !UI.errors; paintMockBar(); toast(UI.errors ? 'Error states on' : 'Error states off', UI.errors ? 'Sign-in, uploads, screening, resume fetch and export now fail, so you can see the error screens.' : 'Everything succeeds again.', 'info'); break;
      case 'reset': reset(); paintMockBar(); $('#root').innerHTML = ''; go('login'); toast('Mockup reset', 'All sample data is back to the start.', 'info'); break;
      case 'go-live': UI.pid = 'p1'; UI.step.p1 = 3; go('profile'); break;
      case 'go-candidate': UI.pid = 'p2'; if (!findCand(prof('p2'), UI.cid)) UI.cid = prof('p2').candidates[0].id; go('candidate'); break;
      case 'go-results': UI.pid = prof('p2') ? 'p2' : S.profiles[0].id; go('results'); break;
      case 'go-report': UI.pid = 'p2'; UI.report = 'hr'; go('report'); break;
      case 'open-profile': UI.pid = el.dataset.pid; if (el.dataset.step) UI.step[UI.pid] = Number(el.dataset.step); UI.crit = { adding: false, editing: null, draft: null, newc: null }; go('profile'); break;
      case 'open-results': UI.pid = el.dataset.pid; UI.rf = { status: undefined, ranked: null, gov: false, run: 'all' }; UI.exportError = null; go('results'); break;
      case 'open-candidate': UI.cid = el.dataset.cid; closeOverlay(true); go('candidate'); break;
      case 'open-report': UI.report = el.dataset.kind; go('report'); break;
      case 'print': toast('Opens the print dialog', 'In the app this prints the report or saves it as a PDF.', 'info'); break;
      case 'open-doc': toast('Opens the document', 'In the app the cited PDF opens in a new tab.', 'info'); break;
      case 'pick-jd': $('#jd-file').click(); break;
      case 'delete-profile': {
        e.stopPropagation();
        const dp = prof(el.dataset.pid);
        confirmBox({ title: `Delete "${dp.title}"?`, body: 'This permanently removes the JD profile along with ALL its candidates, documents and screening results. This cannot be undone.', confirm: 'Delete JD' }, () => { S.profiles = S.profiles.filter((x) => x !== dp); toast('Job profile deleted', dp.title); if (el.dataset.from === 'profile') go('profiles'); else renderPage(); });
        break;
      }
      case 'confirm-yes': { const fn = confirmFn; confirmFn = null; closeOverlay(); if (fn) fn(); break; }
      case 'close-overlay': closeOverlay(); break;
      case 'step': UI.step[p.id] = Number(el.dataset.n); if (Number(el.dataset.n) === 2 && UI.uploadPhase[p.id] === 'error') UI.uploadPhase[p.id] = 'idle'; renderPage(); later(() => placeStepInd(false), 0); break;
      case 'back-to-upload': UI.uploadPhase[p.id] = 'idle'; UI.step[p.id] = 2; renderPage(); break;
      /* rules */
      case 'comp-add': rulesDraft(p).comps.push({ name: '', weight: 0 }); UI.rulesSaved[p.id] = false; renderPage(); break;
      case 'comp-remove': rulesDraft(p).comps.splice(Number(el.dataset.i), 1); UI.rulesSaved[p.id] = false; renderPage(); break;
      case 'save-rules': {
        const d = rulesDraft(p); const s = stateful(el, 'Saving…', 'Saved');
        await wait(500);
        p.experience_tolerance_years = Number(d.tol); p.exception_skills_threshold = Number(d.thr); p.weight_skills = Number(d.wS); p.weight_desirable = Number(d.wD);
        p.competencies = d.comps.filter((c) => c.name.trim()).map((c) => ({ key: c.key || c.name.trim(), name: c.name.trim(), weight: Number(c.weight) || 0 }));
        p.rank_by_suitability = d.rank; M.reapply(p);
        await s.done(); UI.rulesSaved[p.id] = true; UI.rules[p.id] = null; renderPage();
        break;
      }
      /* criteria */
      case 'crit-add-toggle': UI.crit.adding = !UI.crit.adding; UI.crit.newc = { type: 'other', description: '', is_essential: true, required_match_percentage: null, skill_items: [], related_mark: null }; renderPage(); break;
      case 'crit-edit': { const cr = p.criteria.find((x) => x.id === el.dataset.id); UI.crit.editing = cr.id; UI.crit.draft = JSON.parse(JSON.stringify(cr)); UI.crit.draft.skill_items = UI.crit.draft.skill_items || []; renderPage(); break; }
      case 'crit-cancel': if (el.dataset.owner === 'new') UI.crit.adding = false; else UI.crit.editing = null; renderPage(); break;
      case 'crit-delete': {
        const cr = p.criteria.find((x) => x.id === el.dataset.id);
        confirmBox({ title: 'Delete this criterion?', body: `"${cr.description}"\n\nIts results will disappear from past screening breakdowns; candidates keep their current status until re-screened.`, confirm: 'Delete' }, () => { p.criteria = p.criteria.filter((x) => x !== cr); markOutdated(p); renderPage(); toast('Criterion deleted'); });
        break;
      }
      case 'skill-remove': { const d = critOwner(el.dataset.owner); d.skill_items.splice(Number(el.dataset.i), 1); renderPage(); break; }
      case 'skill-add': { const d = critOwner(el.dataset.owner); const inp = $(`#new-skill-${el.dataset.owner}`); const name = inp.value.trim(); if (name && !d.skill_items.some((i) => i.name.toLowerCase() === name.toLowerCase())) { d.skill_items.push({ name, weight: 1 }); renderPage(); const ni = $(`#new-skill-${el.dataset.owner}`); if (ni) ni.focus(); } break; }
      /* upload */
      case 'file-remove': UI.files[p.id][el.dataset.kind] = null; renderPage(); break;
      case 'upload': doUpload(p); break;
      /* results */
      case 'view': UI.view[p.id] = el.dataset.v; refresh(p, 'listcard'); break;
      case 'screen-unscreened': { const s = stateful(el, 'Starting…', 'Started'); await wait(500); if (UI.errors) { s.restore(); startScreening(p, {}); break; } await s.done(); startScreening(p, {}); break; }
      case 'stop': stopRun(p); break;
      case 'continue': { const pp = UI.rescreenScope && $('#overlay .modal') ? prof(UI.rescreenScope.pid) : p; continueRun(pp, el.dataset.run); break; }
      case 'open-rescreen': openRescreen(p, {}); break;
      case 'rescreen-these': openRescreen(p, { runId: tf(p).run }); break;
      case 'rs-outdated': { const sc = UI.rescreenScope; startScreening(prof(sc.pid), { force: true, scopeRun: sc.runId, outdated: true }); break; }
      case 'rs-all': { const sc = UI.rescreenScope; startScreening(prof(sc.pid), { force: true, scopeRun: sc.runId }); break; }
      case 'delete-all': {
        const n = p.candidates.length;
        confirmBox({ title: `Delete all ${plural(n, 'candidate')} for this JD?`, body: 'Their documents and screening results are removed permanently. The JD and its criteria stay saved, so you can upload a fresh batch right away.', confirm: 'Delete all candidates' }, () => { p.candidates = []; p.runs = []; UI.runId[p.id] = null; UI.boardRun[p.id] = null; UI.step[p.id] = 2; renderPage(); toast('Candidates deleted', `${plural(n, 'candidate')} removed.`); });
        break;
      }
      case 'delete-these': {
        const f = tf(p); const run = p.runs.find((r) => r.id === f.run); const list = scoped(p);
        confirmBox({ title: `Delete the ${plural(list.length, 'candidate')} from the screening of ${run.started_at}?`, body: "Only those candidates (and that screening's history entry) are removed permanently. Everyone else stays.", confirm: `Delete these (${list.length})` }, () => { p.candidates = p.candidates.filter((c) => !list.includes(c)); p.runs = p.runs.filter((r) => r !== run); f.run = 'all'; renderPage(); toast('Candidates deleted', `${plural(list.length, 'candidate')} removed.`); });
        break;
      }
      case 'fetch-resumes': fetchResumes(p, false); break;
      case 'retry-failed': fetchResumes(p, true); break;
      case 'add-candidate': openAddCandidate(); break;
      case 'quick-look': openQuickLook(p, findCand(p, el.dataset.cid)); break;
      /* candidate page */
      case 'screen-one': {
        const c = findCand(p, UI.cid); UI.screenError = null;
        const s = stateful(el, 'Screening…', 'Screened');
        await wait(1300);
        if (UI.errors) { s.restore(); UI.screenError = 'Something went wrong. Please try again or contact IT support.'; renderPage(); break; }
        M.applyEvaluation(c, p); c.last_screening_run_id = null;
        await s.done(); renderPage(); toast('Candidate screened', `${c.name}: ${M.label(M.resultGroup(c))}.`);
        break;
      }
      case 'override-toggle': UI.override.open = !UI.override.open; UI.override.status = 'eligible'; UI.override.reason = ''; renderPage(); break;
      case 'override-pick': UI.override.status = el.dataset.s; UI.override.reason = ($('#ov-reason') || {}).value || ''; renderPage(); break;
      /* results page */
      case 'rf-status': UI.rf.status = el.dataset.v || undefined; renderPage(); break;
      case 'rf-ranked': UI.rf.ranked = !(UI.rf.ranked == null ? p.rank_by_suitability !== false : UI.rf.ranked); renderPage(); break;
      case 'rf-gov': UI.rf.gov = !UI.rf.gov; renderPage(); break;
      case 'export': { UI.exportError = null; const s = stateful(el, 'Exporting…', 'Exported'); await wait(1000); if (UI.errors) { s.restore(); UI.exportError = 'Could not download the report. Please try again.'; renderPage(); break; } await s.done(); s.restore(); toast('results.xlsx is ready', 'In the app the file downloads with the filters shown here.'); break; }
      /* settings */
      case 'tmpl-new': UI.tmpl = { name: '', file: null, headers: null, map: {}, patterns: 'resume, cv', evidence: 'declared_primary' }; renderPage(); break;
      case 'tmpl-cancel': UI.tmpl = null; renderPage(); break;
      case 'tmpl-save': { const t = UI.tmpl; S.templates.push({ id: `t${Date.now()}`, name: t.name.trim(), evidence_mode: t.evidence, description: null }); UI.tmpl = null; renderPage(); toast('Template saved', t.name.trim()); break; }
      case 'tmpl-delete': { const t = S.templates.find((x) => x.id === el.dataset.id); confirmBox({ title: `Delete the "${t.name}" template?`, body: 'Already uploaded candidates are not affected.', confirm: 'Delete template' }, () => { S.templates = S.templates.filter((x) => x !== t); renderPage(); }); break; }
      default: break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('#overlay').innerHTML) { closeOverlay(); return; }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.pcard')) { e.preventDefault(); e.target.click(); }
    if (e.key === 'Enter' && e.target.matches('[data-new-skill]')) { e.preventDefault(); $(`[data-act="skill-add"][data-owner="${e.target.dataset.newSkill}"]`).click(); }
    if (e.key === 'Tab' && $('#overlay').innerHTML) {
      const f = $$('#overlay button, #overlay input, #overlay textarea, #overlay select').filter((x) => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    const p = curP();
    const kind = form.dataset.form;
    if (kind === 'login') doLogin();
    if (kind === 'crit') {
      const owner = form.dataset.owner, d = critOwner(owner);
      if (!d.description.trim()) { $('[data-cf="description"]', form).focus(); return; }
      if (d.type === 'skill' && !d.skill_items.length) d.skill_items = d.description.split(/,| and /).map((x) => x.trim().replace(/\.$/, '')).filter(Boolean).slice(0, 6).map((name) => ({ name, weight: 1 }));
      if (d.type !== 'skill') { d.skill_items = null; d.related_mark = null; }
      if (owner === 'new') { p.criteria.push(Object.assign({ id: `c${Date.now()}` }, d)); UI.crit.adding = false; toast('Criterion added'); }
      else { const i = p.criteria.findIndex((x) => x.id === owner); p.criteria[i] = Object.assign({}, p.criteria[i], d); UI.crit.editing = null; toast('Criterion saved'); }
      markOutdated(p); renderPage();
    }
    if (kind === 'override') {
      const c = findCand(p, UI.cid);
      c.status = UI.override.status; c.status_overridden = c.status !== c.computed_status || c.status_overridden; c.overridden_at = now(); c.override_reason = ($('#ov-reason').value || '').trim() || null;
      if (c.status === c.computed_status) c.status_overridden = false;
      UI.override.open = false; renderPage(); toast('Status overridden', `${c.name} is now ${M.label(c.status)}. Kept in the audit trail.`);
    }
    if (kind === 'add-cand') {
      const v = (id) => ($(`#ac-${id}`).value || '').trim();
      const btn = $('#ac-submit'); btn.disabled = true; btn.innerHTML = `${icon('loader', 'spin')}Adding…`;
      await wait(700);
      if (UI.errors) { const er = $('#ac-error'); er.hidden = false; er.textContent = 'Failed to add the candidate.'; btn.disabled = false; btn.textContent = 'Add candidate'; return; }
      const files = $('#ac-docs').files;
      const c = M.makeCandidate(p, p.candidates.length + 200, 'resumes', 7);
      Object.assign(c, { external_id: v('external_id'), name: v('name') || null, email: v('email') || null, phone: v('phone') || null, gender: v('gender') || c.gender, rosterRow: p.candidates.length, ingestion_status: files.length ? 'documents_complete' : 'no_documents_found', documents: [...files].map((f, i) => ({ id: `u${i}`, original_filename: f.name })) });
      if (v('category')) c.normalized_category = c.raw_category = v('category').toUpperCase();
      if (v('dob')) c.dob = v('dob');
      if (!c.name) c.name = 'Unnamed candidate';
      p.candidates.push(c);
      closeOverlay(); renderPage(); toast('Candidate added', `${c.name} · ${c.external_id}${files.length ? '' : '. No documents, so screening will skip this candidate.'}`);
    }
  });
  document.addEventListener('input', (e) => {
    const t = e.target, p = curP();
    if (t.dataset.tf === 'q' || t.dataset.tf === 'min' || t.dataset.tf === 'max') { tf(p)[t.dataset.tf] = t.value; refresh(p, 'list'); return; }
    if (t.dataset.rule) { rulesDraft(p)[t.dataset.rule] = t.value; UI.rulesSaved[p.id] = false; updateRulesTotal(p); return; }
    if (t.dataset.compName != null) { rulesDraft(p).comps[Number(t.dataset.compName)].name = t.value; return; }
    if (t.dataset.compW != null) { rulesDraft(p).comps[Number(t.dataset.compW)].weight = t.value === '' ? 0 : Number(t.value); updateRulesTotal(p); return; }
    if (t.dataset.cf) { const d = critOwner(t.closest('[data-form]').dataset.owner); if (t.dataset.cf === 'description') d.description = t.value; if (t.dataset.cf === 'required_match_percentage') d.required_match_percentage = t.value === '' ? null : Number(t.value); return; }
    if (t.dataset.skillName != null) { critOwner(t.dataset.owner).skill_items[Number(t.dataset.skillName)].name = t.value; return; }
    if (t.dataset.related) {
      const n = t.value.trim() === '' ? NaN : Number(t.value); const ok = Number.isFinite(n) && n >= 0 && n <= 1;
      t.classList.toggle('invalid', !ok);
      const h = $(`[data-related-hint="${t.dataset.related}"]`); if (h) { h.textContent = ok ? 'Any value from 0 to 1, e.g. 0.2 (a similar tool, like Tableau for Power BI)' : 'Enter a number from 0 to 1'; h.className = `xs ${ok ? 'muted' : 'fail'}`; }
      return;
    }
    if (t.dataset.tm) { UI.tmpl[t.dataset.tm] = t.value; const b = $('#tm-save'); if (b) { const x = UI.tmpl; b.disabled = !(x.name.trim() && x.headers && x.map.external_id && x.patterns.trim()); } return; }
    if (t.id === 'ac-external_id') { $('#ac-submit').disabled = !t.value.trim(); }
    if (t.id === 'ov-reason') UI.override.reason = t.value;
  });
  document.addEventListener('change', (e) => {
    const t = e.target, p = curP();
    if (t.dataset.tf && !['q', 'min', 'max'].includes(t.dataset.tf)) { tf(p)[t.dataset.tf] = t.value; refresh(p, 'listcard'); return; }
    if (t.dataset.rf) { UI.rf[t.dataset.rf] = t.value; renderPage(); return; }
    if (t.dataset.ruleCheck) { rulesDraft(p).rank = t.checked; UI.rulesSaved[p.id] = false; return; }
    if (t.dataset.mode != null) { p.uploadMode = t.value; UI.uploadError[p.id] = null; renderPage(); $(`input[name="upload-mode"][value="${t.value}"]`).focus(); return; }
    if (t.dataset.file) { const file = t.files && t.files[0]; if (file) acceptFile(t.dataset.file, file); return; }
    if (t.dataset.cf === 'type' || t.dataset.cf === 'is_essential') {
      const d = critOwner(t.closest('[data-form]').dataset.owner);
      if (t.dataset.cf === 'type') { d.type = t.value; if (t.value === 'skill' && t.closest('[data-form]').dataset.owner === 'new') d.is_essential = false; } else d.is_essential = t.checked;
      renderPage(); return;
    }
    if (t.dataset.skillW != null) {
      const owner = t.dataset.owner, w = Number(t.value), i = Number(t.dataset.skillW);
      const d = critOwner(owner);
      if (d) { d.skill_items[i].weight = w; renderPage(); return; }
      // Weight changes on a saved criterion apply straight away to existing results (no re-screen).
      const cr = p.criteria.find((x) => x.id === owner); cr.skill_items[i].weight = w; M.reapply(p); renderPage(); toast('Skill weight saved', 'Applied to existing results straight away.'); return;
    }
    if (t.dataset.related) {
      const n = Number(t.value); if (!(Number.isFinite(n) && n >= 0 && n <= 1)) return;
      const d = critOwner(t.dataset.related);
      if (d) { d.related_mark = n; return; }
      const cr = p.criteria.find((x) => x.id === t.dataset.related); if (cr && cr.related_mark !== n) { cr.related_mark = n; M.reapply(p); renderPage(); toast('Related-skill mark saved', 'Applied to existing results straight away.'); }
      return;
    }
    if (t.dataset.tmMap) { UI.tmpl.map[t.dataset.tmMap] = t.value; const b = $('#tm-save'); const x = UI.tmpl; if (b) b.disabled = !(x.name.trim() && x.headers && x.map.external_id && x.patterns.trim()); return; }
    if (t.dataset.tm === 'evidence') UI.tmpl.evidence = t.value;
  });
  function updateRulesTotal(p) {
    const d = rulesDraft(p), tot = rulesTotal(d);
    const el = $('#rules-total'); if (el) { el.textContent = `${tot} / 100`; el.className = `small strong num ${tot === 100 ? 'pass' : 'fail'}`; }
    const b = $('#save-rules'); if (b) { b.disabled = tot !== 100; b.title = tot !== 100 ? 'Scoring marks must add up to 100' : ''; }
    const saved = b && b.nextElementSibling; if (saved && !UI.rulesSaved[p.id]) saved.remove();
  }
  function acceptFile(kind, file) {
    const p = curP();
    if (kind === 'jd') { uploadJD(file); return; }
    if (kind === 'tmpl') { UI.tmpl.file = file.name; renderPage(); later(() => { if (!UI.tmpl) return; UI.tmpl.headers = SAMPLE_HEADERS.slice(); UI.tmpl.map = { external_id: 'Application No.', name: 'Candidate Name', email: 'Email ID', phone: 'Mobile No.', dob: 'Date of Birth', gender: 'Gender', category: 'Category' }; if (UI.route === 'settings') renderPage(); }, 900); return; }
    UI.files[p.id][kind] = { name: file.name, size: file.size };
    renderPage();
  }
  // Drag and drop onto any file slot (as the current FileSlot allows).
  document.addEventListener('dragover', (e) => { const s = e.target.closest('[data-drop]'); if (s) { e.preventDefault(); s.classList.add('drag'); } });
  document.addEventListener('dragleave', (e) => { const s = e.target.closest('[data-drop]'); if (s) s.classList.remove('drag'); });
  document.addEventListener('drop', (e) => { const s = e.target.closest('[data-drop]'); if (!s) return; e.preventDefault(); s.classList.remove('drag'); const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (f) acceptFile(s.dataset.drop, f); });

  /* ---------- mockup bar ---------- */
  function paintMockBar() {
    $('#mock-bar').innerHTML = `<span class="chip-m">Mockup · sample data</span>
      <a href="#login" data-mock="login">Login</a><a href="#dashboard" data-mock="dashboard">Dashboard</a><a href="#profiles" data-mock="profiles">Job profiles</a>
      <button type="button" data-act="go-live">Live screening</button><button type="button" data-act="go-candidate">Candidate</button><button type="button" data-act="go-results">Results</button><button type="button" data-act="go-report">Report</button>
      <a href="#settings" data-mock="settings">Preferences</a>
      <button type="button" data-act="errors" aria-pressed="${UI.errors}" title="Show the error states">${icon('bug')}Errors: ${UI.errors ? 'on' : 'off'}</button>
      <button type="button" data-act="reset">${icon('replay')}Reset</button>`;
    $$('#mock-bar a').forEach((a) => { if (a.dataset.mock === UI.route) a.setAttribute('aria-current', 'page'); });
  }

  reset();
  paintMockBar();
  window.addEventListener('hashchange', render);
  render();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeStepInd(true));
})();
