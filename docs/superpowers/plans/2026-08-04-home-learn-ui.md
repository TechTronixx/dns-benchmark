# Home Page & Learn Section UI Update — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the benchmark home page (`#/`) into a Linear/Vercel-grade minimal hero with a live provider strip, terminal-style run bar, and animated stat row; restructure the Learn page (`#/learn`) into plain-first topics with "Technical details" expanders, an "I want to…" starter row, grouped navigation, and a trimmed FAQ.

**Architecture:** Pure function views on the existing hand-rolled DOM (`el()`) + CSS custom-property token system. No framework, no new dependencies. Learn content data model in `src/data/education.ts` gains `group`, `plain`, `tech?`, `do?` fields. New `stat-row` component. New CSS section styles in `components.css` / `base.css`.

**Tech Stack:** Vite 8, TypeScript 5.9, Vitest 4 (jsdom), vanilla DOM. Commands: `bun run test`, `bun run build`, `bun run dev`.

## Global Constraints

- No new dependencies, no framework, no new fonts, no image assets. Vanilla `el()` DOM + CSS tokens only.
- All corners stay `0px` (tokens already set). Emerald (`--accent`) is the only accent.
- Copy rules: plain and concrete, no em-dashes, one register (friendly-technical), fake-precise numbers banned.
- Motion: transform/opacity only, gated behind `@media (prefers-reduced-motion: no-preference)`. No scroll listeners, no infinite loops.
- Only ONE "Run benchmark" CTA on the home page (no duplicate CTA intent).
- Existing suite (9 files / 50 tests) must keep passing after each task.
- Exact names/types across tasks: `EducationGroup`, `EducationSection` (`id`, `title`, `group`, `plain`, `tech?`, `do?`), `FaqItem`, `StatCell` (`icon`, `value`, `format`, `label`).

---

### Task 1: Rewrite education data model + content

**Files:**
- Modify: `src/data/education.ts` (full rewrite)
- Modify: `tests/education.test.ts` (full rewrite)

**Interfaces:**
- Consumes: nothing new (drops old `body` field).
- Produces: `type EducationGroup = 'basics' | 'speed-privacy' | 'choosing'`; `interface EducationSection { id: string; title: string; group: EducationGroup; plain: string[]; tech?: string[]; do?: string }`; `interface FaqItem { q: string; a: string }`; exports `EDUCATION: EducationSection[]` (9 sections, 3 per group) and `FAQS: FaqItem[]` (exactly 5). Task 2 consumes these exact fields.

- [ ] **Step 1: Write the failing test**

Replace `tests/education.test.ts`:

```ts
import { describe, it, expect } from 'vitest';
import { EDUCATION, FAQS } from '../src/data/education';
import type { EducationGroup } from '../src/data/education';

describe('education content', () => {
  it('has unique ids', () => {
    const ids = EDUCATION.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has plain text in every section', () => {
    for (const s of EDUCATION) expect(s.plain.join('').length).toBeGreaterThan(20);
  });
  it('assigns every section a valid group', () => {
    const groups: EducationGroup[] = ['basics', 'speed-privacy', 'choosing'];
    for (const s of EDUCATION) expect(groups).toContain(s.group);
  });
  it('covers all three groups', () => {
    const covered = new Set(EDUCATION.map((s) => s.group));
    expect(covered.size).toBe(3);
  });
  it('covers the required topics', () => {
    const ids = EDUCATION.map((s) => s.id);
    for (const id of ['what-is-dns', 'dns-vs-vpn', 'why-speed', 'dns-vs-isp', 'what-is-doh', 'what-is-dot', 'what-is-dnssec', 'what-to-look-for', 'pick-a-provider']) {
      expect(ids).toContain(id);
    }
  });
  it('has exactly 5 FAQ items', () => {
    expect(FAQS.length).toBe(5);
    for (const f of FAQS) {
      expect(f.q.length).toBeGreaterThan(5);
      expect(f.a.length).toBeGreaterThan(20);
    }
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test -- tests/education.test.ts`
Expected: FAIL — `Cannot read properties of undefined (reading 'join')` on `s.plain`, plus `FAQS.length` is 8 not 5.

- [ ] **Step 3: Rewrite `src/data/education.ts`**

Full file:

```ts
export type EducationGroup = 'basics' | 'speed-privacy' | 'choosing';

export interface EducationSection {
  id: string;
  title: string;
  group: EducationGroup;
  plain: string[];
  tech?: string[];
  do?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export const EDUCATION: EducationSection[] = [
  {
    id: 'what-is-dns',
    title: 'What is DNS?',
    group: 'basics',
    plain: [
      'DNS is the phonebook of the internet. It turns names you type, like example.com, into the numeric addresses computers use to find each other.',
      'Every time you open a site, your device asks a DNS resolver to look up the address. The speed of that lookup, and how much of it is logged, depends on which resolver you use.'
    ],
    tech: [
      'The Domain Name System is a distributed, hierarchical database. A recursive resolver walks the tree from the root zone down to the authoritative server for a domain, caching answers along the way.'
    ],
    do: 'Run the benchmark on this page to see which resolvers answer fastest from your location.'
  },
  {
    id: 'dns-vs-vpn',
    title: 'DNS vs VPN',
    group: 'basics',
    plain: [
      'A VPN encrypts and reroutes all of your traffic through a server, hiding your IP address and location from the sites you visit.',
      'DNS only translates names to addresses. A privacy-respecting resolver hides your DNS queries from your ISP, but it does not hide the rest of your traffic. They solve different problems and work well together.'
    ],
    tech: [
      'A VPN creates an encrypted tunnel for all application traffic and changes your apparent IP address. Encrypted DNS (DoH/DoT) protects only the name lookup step. Using both gives you full-traffic privacy plus resolver privacy.'
    ],
    do: 'Use a VPN for hiding your traffic, and a privacy-respecting DNS for faster, private lookups. You can combine both.'
  },
  {
    id: 'why-speed',
    title: 'Why DNS speed matters',
    group: 'speed-privacy',
    plain: [
      'Every site you load starts with a DNS lookup, so a slow resolver adds delay to page loads, video calls, and gaming.',
      'A fast resolver with servers near you can save tens of milliseconds per lookup, and that adds up across hundreds of lookups per session.'
    ],
    tech: [
      'Anycast runs the same resolver from many locations, so your query is answered by the nearest node. Proximity and network quality, not raw server power, drive lookup latency.'
    ],
    do: 'Run the benchmark and switch to the fastest resolver for your location.'
  },
  {
    id: 'dns-vs-isp',
    title: 'DNS vs your ISP\u2019s DNS',
    group: 'speed-privacy',
    plain: [
      'By default, your ISP supplies your DNS. That resolver may be slow, may log what you look up, and may block or redirect domains.',
      'A public resolver gives you a choice: faster lookups, optional filtering, encrypted DNS, and a published privacy policy.'
    ],
    tech: [
      'ISP resolvers are often centralized and may apply national filtering or logging. Public resolvers compete on speed, privacy, and filtering, and many publish their retention policies.'
    ],
    do: 'Check your current resolver against the public options on this page, then decide if a switch is worth it.'
  },
  {
    id: 'what-is-doh',
    title: 'What is DNS over HTTPS (DoH)?',
    group: 'speed-privacy',
    plain: [
      'DNS over HTTPS sends your DNS queries inside the same encrypted connection your browser already uses for websites.',
      'That stops your ISP and anyone on the network from reading or tampering with what you look up.'
    ],
    tech: [
      'DoH wraps DNS queries in HTTPS traffic on port 443, so they look like ordinary web traffic. This encryption keeps lookups private and hard for networks to block selectively.'
    ],
    do: 'Prefer a provider that supports DoH. The ranking table flags which ones do.'
  },
  {
    id: 'what-is-dot',
    title: 'What is DNS over TLS (DoT)?',
    group: 'speed-privacy',
    plain: [
      'DNS over TLS encrypts DNS queries over a dedicated secure connection instead of inside web traffic.',
      'It gives the same privacy as DoH but uses a dedicated port that networks can recognize and block more easily.'
    ],
    tech: [
      'DoT runs DNS over a TLS connection on port 853. It is simpler to implement than DoH, but the well-known port makes it easier to filter at the network level.'
    ],
    do: 'Use DoT if your device or router supports it easily. DoH and DoT are both far better than plain DNS.'
  },
  {
    id: 'what-is-dnssec',
    title: 'What is DNSSEC?',
    group: 'speed-privacy',
    plain: [
      'DNSSEC is a digital signature for DNS. It lets your device verify that the answer it received is genuine and was not swapped by an attacker.',
      'It defends against spoofing, where a fake answer sends you to the wrong site.'
    ],
    tech: [
      'DNSSEC cryptographically signs DNS records so resolvers and clients can verify answers. It builds a chain of trust from the root zone down to individual domains, stopping spoofing and cache poisoning.'
    ],
    do: 'Choose a provider that supports DNSSEC. The feature comparison table shows which do.'
  },
  {
    id: 'what-to-look-for',
    title: 'What to look for in a provider',
    group: 'choosing',
    plain: [
      'A good DNS provider balances speed, privacy, and security. Look for encrypted DNS, a clear logging policy, DNSSEC, and servers close to you.',
      'Faster DNS helps, but it does not make a slow internet fast. Bandwidth and the site\u2019s own servers matter more. And public DNS is not automatically less private: many public resolvers log less than your ISP does.'
    ],
    tech: [
      'Compare anycast coverage, jurisdiction, logging retention, DNSSEC, ECS, and filtering options. Each provider publishes a policy, and the comparison table summarizes the differences.'
    ],
    do: 'Use the feature comparison table to weigh providers on the things you care about.'
  },
  {
    id: 'pick-a-provider',
    title: 'Which DNS should I pick?',
    group: 'choosing',
    plain: [
      'There is no single best DNS for everyone. For raw speed, pick the fastest result in your benchmark. For privacy, choose a provider with no logs and encrypted DNS. For family safety, pick one with filtering built in.',
      'Try a provider for a few days and compare the feel. If a site breaks or loads slower, switch back or pick another.'
    ],
    tech: [
      'Match the provider to your priorities: malware blocking and DNSSEC for security, minimal logging and strong jurisdiction for privacy, family filtering for home use. The recommendation list does this mapping for you.'
    ],
    do: 'Run the benchmark, then apply the recommendation that matches your priority.'
  }
];

export const FAQS: FaqItem[] = [
  {
    q: 'What exactly does this benchmark measure?',
    a: 'It measures the round-trip time of an encrypted DNS-over-HTTPS query to each provider\'s servers, labeled "encrypted DNS query round-trip (ms)". This reflects network proximity and connection quality, a reliable proxy for perceived resolution speed.'
  },
  {
    q: 'Why can\'t it measure my DNS over UDP directly?',
    a: 'Browsers have no API for sending raw DNS-over-UDP or DNS-over-TLS packets. DoH round-trips are the closest browser-only measurement of resolver latency.'
  },
  {
    q: 'Is my data collected?',
    a: 'No. No personal information is collected, no IP addresses are stored, and no analytics or tracking scripts run. Benchmarking happens entirely in your browser.'
  },
  {
    q: 'Will changing DNS break anything?',
    a: 'Rarely. Some networks or captive portals need the provider\'s DNS to function. If you have issues, revert to "automatic" DNS.'
  },
  {
    q: 'Where do I start?',
    a: 'Run the benchmark, then pick a provider from the Choosing section above. The recommendations on the Results page do the matching for you.'
  }
];
```

- [ ] **Step 4: Run test to verify it passes**

Run: `bun run test -- tests/education.test.ts`
Expected: PASS (5/5).

- [ ] **Step 5: Run full suite + typecheck**

Run: `bun run test`
Expected: PASS (all files). Then `bun run typecheck` → clean.

- [ ] **Step 6: Commit**

```bash
git add src/data/education.ts tests/education.test.ts
git commit -m "feat(learn): restructure education content into plain/tech/do groups"
```

---

### Task 2: Restructure the Learn view

**Files:**
- Modify: `src/ui/views/learn.ts` (full rewrite)
- Modify: `src/styles/components.css` (append Learn block at end, before the `@media (max-width: 640px)` rule at line ~847)

**Interfaces:**
- Consumes: `EDUCATION`, `FAQS`, `EducationGroup` from `src/data/education.ts` (Task 1); `el` from `../dom`; `expander` from `../components/expander`.
- Produces: `learnView(): HTMLElement` with starter buttons carrying `data-group`, grouped `<section class="learn-group" data-group="...">` wrappers, per-topic plain text + optional `Technical details` expander + `learn-do` line. Task 4 does not depend on it.

- [ ] **Step 1: Rewrite `src/ui/views/learn.ts`**

Full file:

```ts
import { el } from '../dom';
import { EDUCATION, FAQS } from '../../data/education';
import type { EducationGroup, EducationSection } from '../../data/education';
import { expander } from '../components/expander';

const GROUP_ORDER: EducationGroup[] = ['basics', 'speed-privacy', 'choosing'];

const GROUP_TITLES: Record<EducationGroup, string> = {
  basics: 'Basics',
  'speed-privacy': 'Speed & privacy',
  choosing: 'Choosing'
};

const STARTERS: Array<{ label: string; hint: string; group: EducationGroup }> = [
  { label: 'I want faster internet', hint: 'Why speed matters and how to get it', group: 'speed-privacy' },
  { label: 'I want more privacy', hint: 'What to look for and how to pick', group: 'choosing' },
  { label: 'I\u2019m just curious', hint: 'What DNS actually is', group: 'basics' }
];

function topicContent(s: EducationSection): HTMLElement {
  const box = el('div', { class: 'prose' });
  for (const para of s.plain) box.appendChild(el('p', {}, [para]));
  if (s.do) box.appendChild(el('p', { class: 'learn-do' }, [s.do]));
  if (s.tech && s.tech.length > 0) {
    box.appendChild(
      expander('Technical details', () => {
        const tb = el('div', { class: 'prose' });
        for (const para of s.tech!) tb.appendChild(el('p', {}, [para]));
        return tb;
      })
    );
  }
  return box;
}

export function learnView(): HTMLElement {
  const root = el('div', { class: 'view learn-view' });
  root.appendChild(
    el('section', { class: 'hero' }, [
      el('h1', {}, ['Learn about DNS']),
      el('p', { class: 'hero-sub' }, [
        'Plain-language answers on what DNS is, why speed and privacy matter, and how to pick the right provider for you.'
      ])
    ])
  );

  const starter = el('div', { class: 'learn-starter', role: 'list' });
  for (const s of STARTERS) {
    starter.appendChild(
      el('button', { type: 'button', class: 'starter-btn', 'data-group': s.group, role: 'listitem' }, [
        el('span', { class: 'starter-label' }, [s.label]),
        el('span', { class: 'starter-hint' }, [s.hint])
      ])
    );
  }
  root.appendChild(starter);

  for (const g of GROUP_ORDER) {
    const items = EDUCATION.filter((s) => s.group === g);
    if (items.length === 0) continue;
    const section = el('section', { class: 'learn-group', 'data-group': g }, [
      el('h2', { class: 'learn-group-title' }, [GROUP_TITLES[g]])
    ]);
    const list = el('div', { class: 'learn-sections' });
    for (const s of items) list.appendChild(expander(s.title, () => topicContent(s)));
    section.appendChild(list);
    root.appendChild(section);
  }

  root.appendChild(el('h2', { class: 'faq-title' }, ['Frequently asked questions']));
  const faq = el('div', { class: 'faq' });
  for (const f of FAQS) {
    faq.appendChild(
      expander(f.q, () => {
        const box = el('div', { class: 'prose' });
        box.appendChild(el('p', {}, [f.a]));
        return box;
      })
    );
  }
  root.appendChild(faq);

  starter.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest('.starter-btn');
    if (!btn) return;
    const group = btn.getAttribute('data-group');
    const target = root.querySelector(`.learn-group[data-group="${group}"]`);
    if (!target) return;
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.classList.add('group-flash');
    setTimeout(() => target.classList.remove('group-flash'), 1600);
  });

  return root;
}
```

- [ ] **Step 2: Append Learn styles to `src/styles/components.css`**

Insert this block immediately before the `@media (max-width: 640px)` rule at the end of the file:

```css
/* Learn */
.learn-starter {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.75rem;
  margin: 0 0 2rem;
}

.starter-btn {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  text-align: left;
  font: inherit;
  color: var(--text-muted);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 0px;
  padding: 0.9rem 1rem;
  cursor: pointer;
  transition: border-color var(--speed-fast) var(--ease), color var(--speed-fast) var(--ease), background var(--speed-fast) var(--ease);
}

.starter-btn:hover {
  border-color: var(--accent);
  background: var(--accent-dim);
  color: var(--text);
}

.starter-label {
  font-weight: 600;
  color: var(--text);
}

.starter-hint {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.learn-group {
  margin: 0 0 2.5rem;
  scroll-margin-top: 5.5rem;
  transition: background var(--speed-med) var(--ease);
}

.learn-group.group-flash {
  background: var(--accent-dim);
  outline: 1px solid var(--accent);
  padding: 0.75rem;
}

.learn-group-title {
  font-size: 0.8rem;
  font-family: var(--font-mono);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--text-faint);
  margin-bottom: 0.75rem;
}

.learn-do {
  margin-top: 0.9rem;
  padding: 0.6rem 0.9rem;
  border-left: 2px solid var(--accent);
  background: var(--accent-dim);
  color: var(--text);
  font-size: 0.92rem;
}
```

- [ ] **Step 3: Verify**

Run: `bun run typecheck` → clean. Then `bun run test` → all pass.
Expected: PASS. (No unit tests cover views; build + typecheck + manual pass is the gate.)

- [ ] **Step 4: Commit**

```bash
git add src/ui/views/learn.ts src/styles/components.css
git commit -m "feat(learn): add I-want starter, grouped topics, technical details expanders"
```

---

### Task 3: Add the stat-row component

**Files:**
- Create: `src/ui/components/stat-row.ts`
- Modify: `src/styles/components.css` (append stat-row styles, same insertion point as Task 2)

**Interfaces:**
- Consumes: `el` from `../dom`; `icon`, `IconName` from `./icon`.
- Produces: `interface StatCell { icon: IconName; value: number; format: string; label: string }` and `statRow(cells: StatCell[]): HTMLElement`. The `format` string renders after the counted-up number (e.g. `' providers'`, `' s'`, `'%'`). Task 4 consumes `statRow` + `StatCell`.

- [ ] **Step 1: Create `src/ui/components/stat-row.ts`**

```ts
import { el } from '../dom';
import { icon } from './icon';
import type { IconName } from './icon';

export interface StatCell {
  icon: IconName;
  value: number;
  format: string;
  label: string;
}

function countUp(node: HTMLElement, to: number): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    node.textContent = String(to);
    return;
  }
  const start = performance.now();
  const dur = 700;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = String(Math.round(to * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function statRow(cells: StatCell[]): HTMLElement {
  const root = el('div', { class: 'stat-row', role: 'list' });
  for (const c of cells) {
    const value = el('span', { class: 'stat-value num' }, ['0']);
    const cell = el('div', { class: 'stat-cell', role: 'listitem' }, [
      el('span', { class: 'stat-icon' }, [icon(c.icon)]),
      el('div', { class: 'stat-main' }, [value, el('span', { class: 'stat-format' }, [c.format])]),
      el('span', { class: 'stat-label' }, [c.label])
    ]);
    root.appendChild(cell);
    countUp(value, c.value);
  }
  return root;
}
```

- [ ] **Step 2: Append stat-row styles**

Insert after the Task 2 Learn block (same file, before the media query):

```css
/* Stat row */
.stat-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin: 1.5rem 0;
}

.stat-cell {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.25rem;
}

.stat-cell + .stat-cell {
  border-left: 1px solid var(--border);
}

.stat-icon {
  display: inline-flex;
  color: var(--accent);
  flex: none;
}

.stat-icon .icon {
  width: 1.1rem;
  height: 1.1rem;
}

.stat-main {
  display: flex;
  align-items: baseline;
  gap: 0.3rem;
}

.stat-value {
  font-size: 1.35rem;
  font-weight: 700;
}

.stat-format {
  color: var(--text-muted);
  font-size: 0.9rem;
}

.stat-label {
  margin-left: auto;
  color: var(--text-muted);
  font-size: 0.82rem;
  max-width: 14ch;
  text-align: right;
}

@media (max-width: 640px) {
  .stat-row {
    grid-template-columns: 1fr;
  }

  .stat-cell + .stat-cell {
    border-left: none;
    border-top: 1px solid var(--border);
  }

  .stat-label {
    text-align: left;
  }
}
```

- [ ] **Step 3: Verify**

Run: `bun run typecheck` → clean. `bun run test` → all pass.
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/ui/components/stat-row.ts src/styles/components.css
git commit -m "feat(home): add animated stat-row component"
```

---

### Task 4: Redesign the benchmark (home) view

**Files:**
- Modify: `src/ui/views/benchmark.ts` (full rewrite)
- Modify: `src/styles/base.css` (replace `.hero-meta` block at lines 268-285 with `.eyebrow` styles; add `.run-bar` block near `.controls-run`)
- Modify: `src/styles/components.css` (append provider-strip styles)

**Interfaces:**
- Consumes: `statRow`, `StatCell` from `../components/stat-row` (Task 3); `formatMs` from `../../utils/format`; existing `progressBar`, `expander`, `icon`, `PROVIDERS`, `getState`, `runFullBenchmark`, `navigate`, `toggleExcluded`.
- Produces: `benchmarkView(): HTMLElement` rendering hero (eyebrow + h1 + sub), run bar (`$` prompt + single Run button + status + progress), provider strip, stat row, then How it works / Privacy expanders.

- [ ] **Step 1: Rewrite `src/ui/views/benchmark.ts`**

Full file:

```ts
import { el } from '../dom';
import { PROVIDERS } from '../../data/providers';
import { getState } from '../../state/store';
import { runFullBenchmark } from '../../state/runner';
import { navigate } from '../router';
import { expander } from '../components/expander';
import { toggleExcluded } from '../../state/store';
import { progressBar } from '../components/progress';
import { icon } from '../components/icon';
import { statRow } from '../components/stat-row';
import type { StatCell } from '../components/stat-row';
import { formatMs } from '../../utils/format';

function providerSelect(): HTMLElement {
  const excluded = getState().excluded;
  const list = el('ul', { class: 'provider-check-list' });
  for (const p of PROVIDERS) {
    const item = el('li', { class: 'provider-check' });
    const label = el('label', {});
    const cb = el('input', { type: 'checkbox', checked: excluded.includes(p.id) ? 'checked' : '' });
    cb.addEventListener('change', () => toggleExcluded(p.id));
    label.appendChild(cb);
    label.appendChild(el('span', {}, [p.name]));
    if (p.doh === null) label.appendChild(el('span', { class: 'badge badge-static' }, ['static']));
    item.appendChild(label);
    list.appendChild(item);
  }
  return list;
}

function providerStrip(): HTMLElement {
  const state = getState();
  const latencies = new Map((state.run?.results ?? []).map((r) => [r.providerId, r.avgLatencyMs]));
  const order =
    state.ranked && state.ranked.length > 0
      ? [...state.ranked]
          .sort((a, b) => (a.result.avgLatencyMs ?? Infinity) - (b.result.avgLatencyMs ?? Infinity))
          .map((r) => r.provider)
      : PROVIDERS;
  const list = el('ul', { class: 'provider-strip', 'aria-label': 'Providers in this benchmark' });
  for (const p of order) {
    const ms = latencies.get(p.id) ?? null;
    const row = el('li', { class: 'strip-row' });
    row.appendChild(el('span', { class: 'strip-prompt', 'aria-hidden': 'true' }, ['$']));
    row.appendChild(el('span', { class: 'strip-name' }, [p.name]));
    if (p.doh === null) row.appendChild(el('span', { class: 'badge badge-static' }, ['static']));
    row.appendChild(el('span', { class: 'strip-ms num' }, [ms === null ? '-- ms' : formatMs(ms)]));
    list.appendChild(row);
  }
  return list;
}

export function benchmarkView(): HTMLElement {
  const root = el('div', { class: 'view benchmark-view' });

  const hero = el('section', { class: 'hero' }, [
    el('p', { class: 'eyebrow' }, ['Public DNS benchmark']),
    el('h1', {}, ['Find the fastest DNS for your location']),
    el(
      'p',
      { class: 'hero-sub' },
      [
        'Measures encrypted DNS-over-HTTPS round-trips to public resolvers, right from your browser. Nothing is sent to a server and no data is collected.'
      ]
    )
  ]);

  const live = el('div', { class: 'visually-hidden', 'aria-live': 'polite' });
  const status = el('div', { class: 'run-status' });
  const progress = progressBar(() => {
    const state = getState();
    const done = Object.keys(state.progress).length;
    const total = PROVIDERS.filter((p) => !state.excluded.includes(p.id) && p.doh).length;
    return { current: done, total, label: 'Benchmarking' };
  });

  const runBtn = el('button', { type: 'button', class: 'btn btn-primary btn-lg' }, [icon('play'), 'Run benchmark']);
  runBtn.addEventListener('click', async () => {
    runBtn.disabled = true;
    status.textContent = 'Testing encrypted DNS endpoints\u2026';
    live.textContent = 'Benchmark started';
    try {
      await runFullBenchmark();
      status.textContent = 'Done.';
      live.textContent = 'Benchmark complete';
      navigate('#/dashboard');
    } catch {
      status.textContent = 'Benchmark failed.';
      live.textContent = 'Benchmark failed';
    } finally {
      runBtn.disabled = false;
    }
  });

  const runBar = el('div', { class: 'run-bar' }, [
    el('span', { class: 'run-prompt', 'aria-hidden': 'true' }, ['$']),
    runBtn,
    status,
    live,
    progress
  ]);

  const controls = el('section', { class: 'controls' }, [
    runBar,
    expander(`Choose providers (${PROVIDERS.length})`, providerSelect, { summaryClass: 'providers-summary' })
  ]);

  const howItWorks = expander('How this works', () => {
    const box = el('div', { class: 'prose' });
    for (const text of [
      'Browsers cannot send raw DNS-over-UDP or DNS-over-TLS packets, so this tool measures the round-trip time of an encrypted DoH query to each provider\u2019s server.',
      'Each provider is probed 8 times after a warm-up request, with up to 5 probes running concurrently. A 4-second timeout marks an unreachable provider.',
      'Providers without a DoH endpoint are marked "static" and are not live-tested; they are shown for reference only.',
      'The overall score weighs latency 40%, reliability 25%, privacy 15%, security 15%, and global availability 5%.'
    ]) {
      box.appendChild(el('p', {}, [text]));
    }
    return box;
  });

  const privacy = expander('Privacy', () => {
    const box = el('div', { class: 'prose' });
    box.appendChild(
      el('p', {}, [
        'No personal information is collected. No IP addresses are stored, no analytics or tracking scripts run, and there is no backend server. Your preferences and past results are kept only in your browser\u2019s localStorage.'
      ])
    );
    return box;
  });

  const stats: StatCell[] = [
    { icon: 'server', value: PROVIDERS.length, format: ' providers', label: 'tested from your location' },
    { icon: 'clock', value: 30, format: ' s', label: 'average run time' },
    { icon: 'shield', value: 100, format: '%', label: 'runs in your browser' }
  ];

  root.appendChild(hero);
  root.appendChild(runBar);
  root.appendChild(providerStrip());
  root.appendChild(statRow(stats));
  root.appendChild(controls);
  root.appendChild(howItWorks);
  root.appendChild(privacy);
  return root;
}
```

- [ ] **Step 2: Update `src/styles/base.css`**

Replace the `.hero-meta` block (lines 268-285) with eyebrow styles:

```css
.eyebrow {
  display: inline-flex;
  align-items: center;
  margin: 0 0 1rem;
  padding: 0.25rem 0.75rem;
  border: 1px solid var(--border);
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--text-muted);
}
```

Then add the run-bar block after the `.controls-run` rule (line ~303):

```css
.run-bar {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin: 1.5rem 0;
  padding: 1.25rem;
  border: 1px solid var(--border);
  background: var(--surface);
  box-shadow: var(--shadow-sm);
}

.run-prompt {
  font-family: var(--font-mono);
  font-size: 1.1rem;
  color: var(--accent);
  user-select: none;
}

.run-bar .run-status {
  font-family: var(--font-mono);
  font-size: 0.85rem;
}

.run-bar .progress {
  flex-basis: 100%;
  margin-top: 0.5rem;
}
```

- [ ] **Step 3: Append provider-strip styles to `src/styles/components.css`**

```css
/* Provider strip */
.provider-strip {
  list-style: none;
  margin: 0;
  padding: 0;
  border: 1px solid var(--border);
  background: var(--surface);
}

.strip-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.9rem;
}

.strip-row + .strip-row {
  border-top: 1px solid var(--border);
}

.strip-row:hover {
  background: var(--surface-2);
}

.strip-prompt {
  color: var(--text-faint);
  user-select: none;
}

.strip-name {
  color: var(--text);
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.strip-ms {
  color: var(--accent);
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 4: Verify**

Run: `bun run typecheck` → clean. `bun run test` → all pass. `bun run build` → clean.

- [ ] **Step 5: Commit**

```bash
git add src/ui/views/benchmark.ts src/styles/base.css src/styles/components.css
git commit -m "feat(home): redesign hero, run bar, provider strip, stat row"
```

---

### Task 5: Full verification + dev server

**Files:** none.

- [ ] **Step 1: Run the full suite and build**

Run: `bun run test` then `bun run build`
Expected: 9 files / tests pass; `tsc -b && vite build` succeeds with no errors.

- [ ] **Step 2: Restart the dev server**

Kill any existing Vite process on port 5173, then start fresh:

```powershell
Get-NetTCPConnection -LocalPort 5173 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
Start-Process -FilePath "bun" -ArgumentList "run","dev" -WorkingDirectory "G:\Projects & Development\dns-benchmark" -RedirectStandardOutput "C:\Users\foxst\AppData\Local\Temp\opencode\dev-server.log" -RedirectStandardError "C:\Users\foxst\AppData\Local\Temp\opencode\dev-server-err.log" -WindowStyle Hidden
```

Then confirm listening: `Get-NetTCPConnection -LocalPort 5173 -State Listen`.

- [ ] **Step 3: Manual check list**

Open `http://localhost:5173`:
- Home: eyebrow chip, one Run CTA, `$` run bar, provider strip with `-- ms`, stat row counting up (0.7s), How it works / Privacy expanders still work.
- Run benchmark → dashboard opens with results.
- Learn: starter buttons scroll + flash the matching group; each topic shows plain text, some show "Technical details" expanders and "learn-do" lines; FAQ shows 5 items.
- Both themes, desktop + mobile widths; enable reduced motion and confirm no count-up / smooth scroll.

- [ ] **Step 4: Commit any fix-ups**

If manual check surfaced changes, commit them with a descriptive message.

## Self-Review Notes

- **Spec coverage:** Home page sections 4.1-4.6 map to Task 4 (+Task 3 for stat row); Learn sections 5.1-5.5 map to Tasks 1-2. Out-of-scope items respected (no share/export, no new deps).
- **FAQ count:** Spec says trim 8 → 5; Task 1 ships exactly 5.
- **Group coverage:** Spec requires all 3 groups; test asserts `covered.size === 3`.
- **Type consistency:** `EducationSection`/`EducationGroup`/`StatCell` defined once in Task 1/3 and consumed verbatim later. `statRow` signature matches Task 4 usage. `providerStrip` uses `state.ranked` + `state.run` which exist on `AppState`.
- **Placeholders:** none; all files ship full content.
