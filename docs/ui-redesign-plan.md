# RecruitAI UI Redesign — Handoff Plan

> Research and decisions from an earlier Claude session (2026-11-21).
> **Implement only what is in this file.** If something is not covered here, ask the user before adding it.

## 1. Context

- **Product:** RecruitAI HR Screening System.
  - Every screen is in `frontend/`: React 19, Vite 8, Tailwind v4 (`@tailwindcss/vite`), React Query, `lucide-react`.
  - Pages are in `frontend/src/pages/`: Login, Dashboard, JobProfiles (list and detail), Candidate (list and report), Reports, Settings.
- **Audience:** the product will be **pitched to government buyers**. Day-to-day users are non-technical HR staff.
- **Goal:** a complete visual revamp.
  - It must **not look like a typical government website**.
  - It should look modern, intuitive and trustworthy.
  - It should have a unique signature moment for demos.
- **Scope:** front end only. **Do not change backend logic, API contracts, or screening rules.**

## 2. Decisions

| # | Decision | Status |
|---|---|---|
| D1 | Base the visual style on the **Cal.com DESIGN.md** (https://getdesign.md/cal/design-md): monochrome SaaS, white canvas, Inter, one blue accent | Chosen |
| D2 | Use **restrained, purposeful motion**: "wow" only on Login and Dashboard, feedback animations elsewhere, **no animation on data tables** | Recommended, **confirm with user** |
| D3 | Do the theme and the animation in **one** redesign, not two passes | Recommended, **confirm with user** |
| D4 | Build a clickable mockup of Login, Dashboard and the Live Screening view **first**, get approval, then change the real app | Recommended, **confirm with user** |

> **New session:** ask the user to confirm D2–D4 before writing code.

### Why Cal.com and not the others
We also reviewed Notion, Linear, Airtable, Intercom and Lattice:
- **Linear:** dark-only, and its faint text is hard for HR staff to read.
- **Notion:** its multi-colour sticker palette clashes with the status colours.
- **Intercom:** its orange accent reads as a warning.
- **Airtable:** too editorial, and it has no status colours.
- **Lattice:** the full file is behind a paywall.

Cal.com is the only one with a ready success, warning and error trio, 40px controls, pill badges and Inter.

## 3. Design tokens (Cal.com, adapted)

Keep the **existing CSS variable names** in `frontend/src/index.css`: `--background`, `--foreground`, `--card`, `--primary`, `--muted`, `--accent`, `--border`, `--success`, `--warning`, `--danger` and the `--*-foreground` pairs. That way the restyle is mostly a token swap and no class renaming is needed. The current theme is cream and navy (`#f7f1e7` / `#202946`), which is what makes it feel "governmenty". Replace it.

| Token | Value | Notes |
|---|---|---|
| background (canvas) | `#ffffff` | |
| card / surface | `#f5f5f5` | soft surface `#f8f9fa` |
| foreground (ink) | `#111111` | body text `#374151` |
| muted text | `#6b7280` | |
| border (hairline) | `#e5e7eb` | soft `#f3f4f6` |
| primary (buttons) | `#111111` | pressed `#242424`, disabled `#e5e7eb` |
| accent (brand) | `#3b82f6` | links, focus rings, selected states only |
| success | `#10b981` fill; **`#047857` for text on white** | Eligible |
| warning | `#f59e0b` fill; **`#b45309` for text on white** | Needs review |
| danger | `#ef4444` fill; **`#b91c1c` for text on white** | Not eligible |
| radius | 6px inputs, 8px buttons, 12px cards, pill badges | |
| shadow | `0 1px 2px rgba(0,0,0,.05)`, elevated `0 4px 12px rgba(0,0,0,.08)` | |
| type | Inter. Body 16px/400, button 14px/600, caption 13px/500. Optional display font: Cal Sans 600 (fallback Inter 600) | |
| control height | 40px | |

**Rules**
- Never show status by colour alone. Always use an icon and a label: ✓ Eligible, ⚠ Needs manual review, ✕ Not eligible.
  - Labels come from `frontend/src/lib/format.ts` (`statusLabel` and `statusTone`). Keep those mappings and only restyle them.
- Keep the Cal.com badge pastels (violet `#8b5cf6`, emerald `#34d399`, and so on) for **tags only**: gov_tag, strong_exception, close_miss, data_mismatch, awaiting_resume, resume_unavailable. Never use them for statuses.
- Dark mode exists (`.dark` class). Either redo it with matching tokens or ask the user whether to keep it.
- All colour pairs must pass **WCAG 2.1 AA**. The Indian government web standard, GIGW 3.0, requires it.

## 4. Animation sources

### Libraries researched
- **Aceternity UI** (https://ui.aceternity.com/components)
  - Copy-paste or shadcn registry components, about 114 of them.
  - Needs React 19, Tailwind v4, `motion` (imported from `motion/react`), `clsx`, `tailwind-merge`, and a `cn()` helper in `@/lib/utils`.
  - Install: `npx shadcn@latest add @aceternity/<name>` or `npx shadcn@latest add https://ui.aceternity.com/registry/<name>.json`.
  - Licence (https://ui.aceternity.com/licence): unlimited end products for yourself or clients, commercial allowed. You can't resell or redistribute the source. **Government use is not mentioned specifically. Flag for a legal check.**
- **21st.dev** (https://21st.dev/community/components)
  - A community registry with 12k+ components in shadcn registry format.
  - The free plan allows 2 installs a day, using an API key from https://21st.dev/mcp: `npx shadcn@latest add "https://21st.dev/r/<author>/<name>?api_key=$API_KEY_21ST"`.
  - **The licence differs per component.** Check each component page (for example, Number Ticker is MIT). If the licence is unclear, rebuild the component ourselves.

### Approved components, by screen

| Screen / file | Component | Source | Notes |
|---|---|---|---|
| Login (`pages/Login/LoginPage.tsx`) | **Dotted Glow Background** (https://ui.aceternity.com/components/dotted-glow-background) | Aceternity | Only "wow" background in the app. Visually confirmed: a fading dot field behind a black logo tile, which matches the Cal.com look. **Not Spotlight**, which only shows on dark backgrounds. |
| Dashboard counts (`pages/Dashboard/DashboardPage.tsx`) | **Number Flow** (`@number-flow/react`) | 21st.dev / Barvian, MIT | Counts roll up digit by digit. Visually confirmed, smooth. |
| Dashboard KPI cards | **KPI Tile** (https://21st.dev/@osagi/components/kpi-tile) | 21st.dev / OSAGI, check licence | Label, big number, trend chip and sparkline, monochrome. Use the sparkline only if we have per-day data; otherwise drop it. |
| Dashboard KPI cards (optional) | Glowing Effect | Aceternity, deps: motion | Barely visible on a white theme. Optional, low priority. |
| JD and roster upload (`components/CandidateUploadPanel.tsx`, JD upload on JobProfiles) | **File Upload** | Aceternity, deps: `react-dropzone`, motion, `@tabler/icons-react` | Swap Tabler icons for lucide. **Keep the existing accepted file types and API calls.** |
| Screening run progress (`hooks/useScreening.ts` consumers on ProfileDetailPage) | **Multi Step Loader** | Aceternity, deps: motion | Steps: see section 8 (the original Reading JD → Checking criteria → Fetching resumes → Scoring list was wrong). **Drive it from real run progress**, not the demo's fixed timer. Must work with the existing Stop and Continue. **Render it inline inside a card, not as the default full-screen blur overlay.** Runs take minutes, and HR must still reach the Stop button and the rest of the page. |
| Run screening / Fetch resumes buttons | Stateful Button (loading → ✓) | Aceternity | Its source imports `motion` but doesn't declare it; add it yourself |
| AI reasoning on `pages/Candidate/CandidateReportPage.tsx` | Text Generate Effect | Aceternity, deps: motion | Plays once per open. No replay on re-render. |
| `components/AddCandidateModal.tsx`, `components/RescreenDialog.tsx` | Animated Modal | Aceternity, deps: motion | |
| Profile detail tabs | Animated Tabs | Aceternity | Its source imports `motion` but doesn't declare it; add it yourself. Radix is declared but unused. |
| Sidebar (`components/Sidebar.tsx`, `layouts/MainLayout.tsx`) | Sidebar | Aceternity, deps: motion | Swap Tabler icons for lucide. Use react-router `Link` / `NavLink`. **Default to open with labels showing** (the "Default sidebar open" variant), with a manual collapse toggle. Icons-only plus hover-to-expand is not intuitive for non-technical HR. |
| Notifications | **Sonner** toasts | shadcn (via 21st.dev) | Replace inline error banners and alerts where appropriate. Visually confirmed: the promise toast goes from spinner "Loading…" to ✓ done, which suits uploads and resume fetches. |
| Empty lists (no profiles, no candidates) | Empty State | 21st.dev, for example shadcn "Empty" | Plain-language guidance for new HR users |
| Candidate table (`pages/Candidate/CandidatePage.tsx`, profile detail lists) | Data table with filters (TanStack Table), https://21st.dev/@originui/components/table/data-table-with-filters-made-with-tan-stack-table | 21st.dev / Origin UI | Visually confirmed as the best fit: a filter row on top, then a checkbox column, small pill tags and sortable headers. Map it as follows: Keyword → name/ID search; Intents → status dropdown; Min/Max → suitability score range; tags → our tag pills. **No motion.** Keep the current ranking order from `lib/ranking.ts`. |

### Signature moment: "Live Screening" view
When HR clicks **Run screening**:
- Candidates flow into three columns, **Eligible / Needs review / Not eligible**, as results arrive.
- Each column header has a rolling Number Flow counter.
- Clicking a card opens the AI reasoning.

Build it from the Multi Step Loader, Number Flow and `motion` layout animations, using the data the screening run already polls. This is the demo clip for the pitch.

### Do NOT use
These are marketing effects. They distract, slow down older government PCs, or hurt trust:
- **Encrypted Text:** looks like hacking.
- **Backgrounds:** Meteors, Shooting Stars, Vortex, Sparkles, Aurora, Wavy, Background Beams.
- **Heavy effects:** Liquid Glass, Cloud or Dither shaders, any Globe.
- **Cards:** 3D Card, Wobble Card, Comet Card, Glare Card.
- **Scroll effects:** Macbook Scroll, Hero Parallax, Container Scroll.
- **Other:** Floating Dock, Magnetic Button, Following Pointer, Keyboard, confetti.
  - `canvas-confetti` is installed but unused. Remove it.

## 5. One-time setup

1. Replace `framer-motion` with `motion`. It is the same library under its new name, so import from `motion/react`. Nothing in `src/` imports framer-motion yet.
2. `npm i motion clsx tailwind-merge react-dropzone @number-flow/react sonner`. Add `@tanstack/react-table` only when the table is built.
3. Add the `@/*` → `src/*` path alias in both `tsconfig.app.json` (`baseUrl` and `paths`) and `vite.config.ts` (`resolve.alias`).
4. Create `src/lib/utils.ts` with `cn(...inputs) => twMerge(clsx(inputs))`.
5. Optional: run `npx shadcn@latest init` to get a `components.json` with the Aceternity registry (`"@aceternity": "https://ui.aceternity.com/registry/{name}.json"`). If the CLI fights the existing Tailwind setup, copy-paste the component source instead.
6. Put copied components in `src/components/ui/`. Convert Tabler icons to lucide.
7. Add a global reduced-motion guard. Use `MotionConfig reducedMotion="user"` at the app root, plus a CSS `@media (prefers-reduced-motion: reduce)` fallback.
8. If npm complains about React 19 peer dependencies, use `--legacy-peer-deps`.

## 6. Constraints and acceptance checks

- No backend changes. Every existing API call, query key, and the stop and continue behaviour must keep working.
- Status logic and labels in `lib/format.ts`, `lib/ranking.ts` and `lib/skillScore.ts` stay unchanged. Only the presentation changes.
- `npm run build` (that is, `tsc -b && vite build`) and `npm run lint` (oxlint) pass.
- WCAG AA contrast for all text and badges. Keyboard focus is visible (blue `#3b82f6` ring).
- Animations stay under about 300ms for UI feedback. No animation blocks reading a table. Reduced motion is respected.
- Everything works on a 1366×768 office laptop and in current Chrome and Edge.

## 7. Suggested order

1. **Mockup.** Build a clickable HTML mockup of Login, Dashboard and Live Screening and get user approval (D4).
2. **Setup.** Do the one-time setup (section 5).
3. **Tokens.** Swap the tokens in `index.css` and restyle `StatusBadge.tsx` and the tags.
4. **Layout.** Restyle the sidebar and layout.
5. **Login and Dashboard.** Add the background, Number Flow and Glowing Effect.
6. **Upload flows.** Replace the JD and roster uploaders with File Upload, and add Stateful Buttons.
7. **Screening.** Build the Multi Step Loader and the Live Screening view.
8. **Candidate table and report.** Build the data table and add Text Generate Effect for the AI reasoning.
9. **Finishing.** Add modals, tabs, toasts and empty states.
10. **Check.** Run the accessibility and contrast pass, the reduced-motion check and the build and lint.

Commit after each step on a feature branch, for example `ui-revamp`. **Do not work on `main`.** Main auto-deploys to production through GitHub Actions.

## 8. Changes agreed after the step 1 mockup review (2026-11-22)

- **New look, same flows.** Use the first mockup's design (sliding tabs, run card with steps, live board, picture cards, score ring, side drawer), not main's page layouts. Every current step, option and action must still be there. The mockup (`docs/mockup/`) covers every screen, step, button, filter and dialog in `frontend/src` today. In particular, the candidate upload keeps its three options (Roster with resume links / Resumes ZIP only / Roster + resumes ZIP); the File Upload component restyles the existing file slots (drag and drop plus browse) and never replaces the mode choice.
- **Light by default.** The app always opens in the light theme, whatever the OS setting. Dark mode is only a manual toggle (in the account menu), remembered in localStorage. No `prefers-color-scheme` switching.
- **In-progress statuses are blue, not amber.** `running`, `stopping` and `fetching` use a `tone-info` badge: text `#2563eb` on `#eff6ff`, border `#bfdbfe` (dark: `#60a5fa` on `#0f1f38`, border `#1e3a8a`), with a spinner icon for running. Amber stays only for Needs review, Stopped and the warning tags. This changes the class `statusTone()` returns for those three states; labels and logic stay as they are.
- **Multi Step Loader steps corrected.** The JD is parsed at upload and resumes are fetched with their own button, so neither is a screening stage. The API only reports processed / total, so the loader shows real run milestones: Screening started → Screening candidates (n of N) → Ranked results ready. Under them, one line explains what happens to each candidate: age-limit check (rule-based), one Gemini check of the other criteria, then certificates, government experience and competencies for eligible and needs-review candidates.
- **Simpler job profile page (agreed 2026-11-22).** One progress strip replaces the screening and Resumes cards: Pass 1 (sheet) → Fetch resumes → Pass 2 (resume) → Ranked, or Screening → Ranked when the upload already includes resumes. Only the next action is a primary button. Upload more, Add candidate, Re-screen all / these, Delete these, Delete all candidates and Delete JD live in one "More actions" menu, with the deletes at the bottom in red (Delete JD is only there). The filter bar is search + status + a "More filters" popover (resume state, score range, screening run, order). The table has 6 columns (Rank, Candidate, Status + tags, Score, Skills %, Resume); email and certificates are on the candidate review page. The live board shows automatically while a run is active, the table otherwise. Screening rules sit in a collapsed "Advanced scoring rules" section under the criteria, with one save button. Long explanations become one short line plus a "How this works" link, and the UI never names the AI vendor.
- **Round 3 review (agreed 2026-11-22).** No top bar: no "Connected" indicator and no repeated page titles; each page keeps only its breadcrumb and large heading, with no instruction line under the step tabs. Preferences drops the Appearance card and Log out (the sidebar has Sign out). The Results page is merged into the profile table, which gets Export to Excel, an "Eligible with exception" status option and a government-experience filter. Table rows are clickable, names stay on one line, and the score column is called "Ranking score"; not-eligible board cards show the failed must-haves instead of a score. Step 1 has a single Save changes bar (criteria edits, new criterion and scoring rules together), skill weights change only in edit mode, and soft criteria are labelled "Scored, doesn't decide eligibility". The re-screen pop-up has one recommended primary action with the rest under "Other options". The candidate page opens with a one-line verdict, greys out zero tiles, has Previous / Next candidate, and makes Override the main action (Screen this candidate stays primary until the candidate is screened). The dashboard KPI tiles are clickable (no "What to do next" cards; removed after review).
- **Top navigation instead of the sidebar (agreed 2026-11-22).** This replaces the plan's Aceternity Sidebar row. Use Aceternity's free Resizable Navbar: full width at the top, shrinking into a floating rounded pill on scroll. Left: DIC logo tile + "RecruitAI". Centre: Home and Job profiles, with the active item as a black pill. Right: "+ Upload JD" (opens the JD upload pop-up) and an avatar menu (name + email, Preferences, Dark mode toggle, Sign out in red). On mobile it collapses into a menu button. Content is centred, max 1280px. Dashboard is renamed Home: a greeting with the date, clickable KPI tiles, then a Job profiles list (2/3) with result bars and state, and Screening activity (1/3). The Job profiles page has no upload card; its drop zone appears only as the empty state. Main stores only an email per HR user, so the greeting uses a name taken from the email's first part.
- **Fuller layouts (agreed 2026-11-22).** This updates the section 3 canvas token. The page background is light grey `#f7f7f8` (dark `#0c0c0c`). Cards stay white with the existing border and shadow, and the top nav is white with a bottom border. Every page uses one centred container, max 1280px, with no narrow left-aligned columns. Step 1 is 2/3 criteria + 1/3 sticky Summary: age range and relaxation, must-have count, a compact scoring-rules summary with "Edit rules" (expands the advanced rules in place), and Confirm criteria / Save changes at the bottom. Preferences has a section menu on the left (Account, Department templates, About) and the selected card on the right. Home adds "Results by job profile" (stacked bars with counts) and "Waiting for manual review" (top 5, View all). Job profiles uses an auto-fill grid (min 320px) with a Cards / List toggle. Two-column layouts stack below 900px.
- **Layout round 6 (agreed 2026-11-22).** This overrides the earlier "floating pill on scroll" note. On app pages the top nav is a full-width sticky white bar with a bottom border, 64px tall and 56px once scrolled. It sits in the page flow and never covers content. Home is: greeting, KPI tiles, then two columns. The left 2/3 is the Job profiles list with coloured result bars and ✓ ⚠ ✕ counts (or a state chip before anyone is screened). The right 1/3 has Screening activity (the "Waiting for manual review" card was removed after review). There is no "Results by job profile" card. Preferences is one page: Account (with Sign out) and About side by side, Department templates full width below. The job profiles grid uses `repeat(auto-fill, minmax(260px, 1fr))`, giving 4 cards per row on a laptop.
- **No pipeline stepper (agreed 2026-11-22).** This replaces the progress-strip notes above. HR found Pass 1 → Fetch resumes → Pass 2 → Ranked confusing. Step 3 now shows one slim action line only when there is something to do: uploading; screening (progress bar, %, Stop); stopped (Continue); not screened (Screen unscreened); resumes to fetch (Fetch resumes); outdated (Re-screen outdated); failed links (Retry failed). When nothing is left it disappears and the page is just the candidate list. Resume counts live in the table's Resume column and the resume filter.
- **Resumes are fetched automatically (agreed 2026-11-22).** HR never presses Fetch resumes. When a screening run on a roster-with-links upload finishes, the frontend calls the existing fetch endpoint itself; that downloads resumes for eligible and needs-review candidates and re-screens them. HR sees one "Finishing screening…" progress line and then the final list. If the page was closed mid-screening, the fetch starts when the profile is next opened. A link that can't be opened leaves that candidate in Needs manual review with the "Resume not retrieved" tag. Failed links are retried once automatically and silently. If any still fail, the action line offers one "Retry failed resumes (n)" button and "Show them". After that single manual retry, any link still failing is treated as a link problem: no more retry, only a plain message ("the file is probably not shared or the link is wrong; ask the candidate for a working link, or decide manually"). Each failed candidate shows its reason (Link not shared / File not found) in the Resume column and on the review page. In the real app the automatic retry is a second call to the existing fetch endpoint; "once only" needs a per-candidate flag kept in the browser, or a backend field later. No backend change is needed. Running it fully on the server, so it finishes even with the page closed, would be a backend change and is out of scope.

