# DNS Benchmark — Home Page & Learn Section UI Update

Date: 2026-08-04
Status: Approved (design)
Stack: Vite + Vanilla TypeScript (static SPA) — no new framework, no new dependencies

## 1. Overview

Two UI updates to the existing DNS Benchmark SPA, driven by the user's design
direction: a premium, minimal home page inspired by Linear / Vercel / Raycast /
Stripe Sessions / Resend / Framer (with Awwwards-level polish), and a Learn
section restructure so both technical and non-technical visitors get value.

Both updates stay inside the current architecture: hand-rolled DOM (`el()`),
CSS custom-property tokens, and pure function views. No React, no Tailwind, no
Motion/GSAP — native CSS transitions and the existing design system.

## 2. Design Read

- **Page kind:** tool landing/hero for benchmark users + privacy shoppers, with
  a Linear/Vercel-grade minimal dark-tech language.
- **Audience:** technical and non-technical visitors who want to pick a better
  DNS and understand why.
- **Vibe:** minimal, elegant, premium, highly polished; "terminal-craft meets
  Linear".
- **Aesthetic family:** native CSS on the existing zinc off-black + emerald
  accent + Sora/JetBrains Mono system. Sharp corners everywhere (already
  enforced — `--radius-*` are all `0px`).

## 3. Design Dials

| Dial | Value | Rationale |
|------|-------|-----------|
| `DESIGN_VARIANCE` | 6 | Offset, structured asymmetry (hero left-aligned, live strip below), not artsy chaos |
| `MOTION_INTENSITY` | 5 | Entry fade/slide, stat count-ups, hover physics; nothing perpetual or scroll-hijacked |
| `VISUAL_DENSITY` | 3 | Airy, expensive whitespace; hairline dividers over card-boxes |

## 4. Home Page (`#/`, benchmark view)

### 4.1 Hero (kept tight)

- Eyebrow chip: small mono uppercase label (e.g. `PUBLIC DNS BENCHMARK`) in a
  hairline-bordered pill. (This is the one allowed eyebrow on the page.)
- Headline: ≤ 2 lines, existing copy "Find the fastest DNS for your location".
- Subtext: ≤ 20 words, ≤ 4 lines — keep the existing privacy reassurance.
- Primary CTA: "Run benchmark" button, emerald, sharp corners. No secondary CTA
  in the hero (kept to one intent: run).
- Hero top padding capped (~`pt-24` equivalent) so CTAs are visible without
  scroll.

### 4.2 Live provider strip

- Beneath the hero, a real mini-component: the providers rendered as a
  terminal-style list (mono, `$`-prefixed rows) with per-provider latency cells.
- Sorted fastest→slowest using the last run's results if present, otherwise
  provider data order with a placeholder `-- ms`.
- This is a genuine product preview built from `src/data/providers.ts` + state,
  not a fake screenshot.

### 4.3 Run bar

- "Run benchmark" button + progress stays front and center, restyled as a
  command-line run prompt (mono label, `$`-style). Live `Testing <provider>…
  <ms>` status with `aria-live` retained.

### 4.4 Stat row

- Three stat cells replacing the current `hero-meta` line: `# providers` ·
  `~30 s` · `100% in-browser`. Rendered as hairline-separated columns with
  count-up on entry (transform/opacity only, disabled under reduced motion).

### 4.5 How this works + Privacy

- Existing expanders retained as the technical-depth sections, restyled to the
  new language: mono section labels, hairline dividers, no card-boxes.

### 4.6 Motion rules

- Entry: hero fades/slides in (one transition), stat count-ups.
- Hover: CTA gains `-translate-y-[1px]` / `scale([0.98])`-style active push;
  provider rows highlight.
- All gated behind `@media (prefers-reduced-motion: no-preference)`. Animate
  only `transform` and `opacity`.

### 4.7 Color / shape lock

- Emerald (`--accent`) is the only accent on the page. All corners stay `0px`.
- One palette, one radius scale — already the project's tokens; no new colors
  introduced.

## 5. Learn Section (`#/learn`)

### 5.1 "I want to…" starter

- Top of the page: a compact row of 3 buttons — "I want faster internet",
  "I want more privacy", "I'm just curious". Each scrolls to / highlights the
  relevant topic group.

### 5.2 Content model (per topic)

- `plain`: 1–2 sentence plain-English answer (default visible).
- `tech` (optional): "Technical details" expander inside the section for jargon
  (DoH/DoT mechanics, DNSSEC, anycast, resolver behavior).
- `do` (optional): one in-app "What to do" line with a concrete next step.

### 5.3 Grouping

Topics regrouped into 3 labeled groups:

1. **Basics** — What is DNS; DNS vs VPN.
2. **Speed & privacy** — Why DNS speed matters; DNS vs your ISP's DNS;
   DNS over HTTPS; DNS over TLS; DNSSEC.
3. **Choosing** — What to look for (rewrites the current "Common myths" into a
   positive "what to look for in a provider" guide), plus pick-a-provider
   guidance.

### 5.4 FAQ trim

- Reduce FAQS from 8 → 5, keeping only questions that are not answered by the
  main sections. DoH-vs-DoT and anycast move into the relevant "Technical
  details" expanders; "What does this benchmark measure" and "Why can't it
  measure UDP" stay (benchmark-specific); "Is my data collected" stays
  (trust); "Will changing DNS break anything" stays (practical); "Which DNS
  should I pick" stays (recap answer pointing to the Choosing group).

### 5.5 Copy rules

- Every visible string gets the copy self-audit: plain, concrete, no
  fake-craft prose, no em-dashes, one register (friendly-technical).
- Non-technical readers must understand each plain summary without clicking.

## 6. Data / File Changes

### New / changed data shape (`src/data/education.ts`)

```ts
export interface EducationSection {
  id: string;
  title: string;
  group: 'basics' | 'speed-privacy' | 'choosing';
  plain: string[];       // plain-English paragraphs (default)
  tech?: string[];       // "Technical details" paragraphs (optional)
  do?: string;           // one in-app "What to do" line (optional)
}

export interface FaqItem { q: string; a: string; }
```

### Views

- `src/ui/views/benchmark.ts`: hero, live provider strip, run bar, stat row,
  restyled how-it-works/privacy. Reuses existing `progressBar`, `expander`,
  `icon`, provider data.
- `src/ui/views/learn.ts`: starter row + grouped topics + trimmed FAQ, using
  the new education data shape and `expander`.
- New component if warranted: `src/ui/components/stat-row.ts` (count-up cells).
- `src/ui/components/progress.ts`: minor restyle to mono run-prompt language.

### Styles

- `src/styles/tokens.css`: unchanged (existing token set already supports the
  design).
- `src/styles/base.css` / `src/styles/components.css`: new section styles —
  hero eyebrow chip, live provider strip, run bar, stat row, learn starter,
  grouped learn sections. Hairline divider utilities, no new radius tokens.

## 7. Accessibility

- `aria-live` retained on run status; starter buttons are real `<button>`s with
  visible focus states; provider strip rows are `<li>`s with `aria-label`.
- Count-ups and entry motion disabled under `prefers-reduced-motion`.
- AA contrast maintained (existing token palette already meets it).

## 8. Out of Scope

- No new features (no settings page, no accounts, no backend).
- Share/export remain removed (previous decision stands).
- No new fonts, no new dependencies, no image assets.
- Learn page: no external "how to change your DNS" guide (in-app "What to do"
  lines only).

## 9. Verification

- `bun run test` — existing suite passes (9 files, 50 tests).
- `bun run build` — clean typecheck + build.
- Manual: view `#/` and `#/learn` in both themes, both desktop and mobile
  widths, with and without reduced motion; run a benchmark and confirm the
  provider strip reflects real results.
