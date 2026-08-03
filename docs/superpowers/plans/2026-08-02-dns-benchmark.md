# DNS Benchmark & Recommendation Tool — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static, zero-backend web app that benchmarks public DNS resolvers from the browser via DoH round-trips and recommends the best one for the user's location, with setup guides, educational content, sharing, and export.

**Architecture:** Vite + vanilla TypeScript SPA. Pure-logic `engine/` modules (probe, baseline, scoring, recommendations) are fully unit-tested and DOM-free. `data/` holds static JSON-like datasets. `state/` is a tiny pub/sub store. `ui/` renders views as pure functions with a hash router. PWA via `vite-plugin-pwa`. No framework, no runtime chart lib (inline SVG), no analytics, no server, no Redis.

**Tech Stack:** Vite 8.2, TypeScript 5.9, Vitest 4.1 (jsdom), vite-plugin-pwa 1.3, @vite-pwa/assets-generator 1.0. Deploy: static export on Vercel.

## Global Constraints

- **No server-side processing.** All measurement runs in the browser via `fetch` with `mode: 'no-cors'`.
- **No analytics, no tracking, no cookies.** Only `localStorage` for essential preferences (theme, excluded providers, benchmark history).
- **No backend service of any kind** — no Redis, no database, no API. Caching = Vercel CDN + PWA service worker + `localStorage`.
- **Measurement:** DoH round-trip RTT labeled "encrypted DNS query round-trip (ms)". Providers without a DoH endpoint are `staticOnly` (not live-tested) and labeled "static estimate".
- **Overall score weights (verbatim from spec):** Latency 40%, Reliability/Consistency 25%, Privacy 15%, Security Features 15%, Global Availability 5%.
- **Color bands (distribution-derived):** `green` if avg ≤ best×1.5, `yellow` if avg ≤ best×3, `red` otherwise, `none` if unreachable/untested.
- **Setup guides: ONLY Windows, macOS, Linux, Android** — standard vetted methods, 3–6 plain steps + one copyable command block. No other platforms.
- **UI language: English only.**
- **Target Lighthouse > 95:** preconnect to test hosts, deferred JS, system fonts, no CLS from charts, AA contrast, semantic HTML, skip links, reduced-motion support.
- **Pinned versions:** vite `^8.2.0`, typescript `^5.9.3`, vitest `^4.1.10`, vite-plugin-pwa `^1.3.0`, @vite-pwa/assets-generator `^1.0.2`, jsdom `^30.0.1`, @types/node `^24.0.0`.
- Every task ends with a passing `npm run test` and a git commit.

---

### Task 1: Project scaffold

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `.gitignore`, `vercel.json`

**Interfaces:**
- Produces: an installable Vite project whose `npm run dev` serves `index.html` and `npm run build` emits `dist/`.

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "dns-benchmark",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest",
    "typecheck": "tsc -b",
    "icons": "pwa-assets-generator public/favicon.svg public/icons"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "@vite-pwa/assets-generator": "^1.0.2",
    "jsdom": "^30.0.1",
    "typescript": "^5.9.3",
    "vite": "^8.2.0",
    "vite-plugin-pwa": "^1.3.0",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noEmit": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "types": ["vite/client", "node"]
  },
  "include": ["src", "tests", "vite.config.ts"]
}
```

- [ ] **Step 3: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: './',
  build: { target: 'es2020', sourcemap: false },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg'],
      manifest: {
        name: 'DNS Benchmark & Recommendation Tool',
        short_name: 'DNSBench',
        description: 'Find the fastest DNS for your location — right in your browser.',
        theme_color: '#0b0b0f',
        background_color: '#0b0b0f',
        display: 'standalone',
        start_url: '.',
        icons: [
          { src: 'icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512x512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,json}'] }
    })
  ],
  test: { environment: 'jsdom' }
});
```

- [ ] **Step 4: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Benchmark public DNS resolvers from your browser and get a recommendation for the fastest, most reliable DNS for your location." />
    <meta name="theme-color" content="#0b0b0f" />
    <title>DNS Benchmark</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <link rel="manifest" href="/manifest.webmanifest" />
    <link rel="preconnect" href="https://cloudflare-dns.com" />
    <link rel="preconnect" href="https://dns.google" />
    <link rel="preconnect" href="https://dns.quad9.net" />
  </head>
  <body>
    <a class="skip-link" href="#app">Skip to content</a>
    <div id="app"></div>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

- [ ] **Step 5: Create `.gitignore`**

```
node_modules
dist
dev-dist
coverage
*.local
```

- [ ] **Step 6: Create `vercel.json`**

```json
{
  "buildCommand": "npm run build",
  "outputDirectory": "dist",
  "framework": "vite",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

- [ ] **Step 7: Install and verify**

Run: `npm install`
Expected: no errors.

Run: `npm run build`
Expected: `dist/index.html` exists. (Create `src/main.ts` with `export {};` placeholder if `tsc` complains.)

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + TS project"
```

---

### Task 2: Engine types + shared utils

**Files:**
- Create: `src/engine/types.ts`
- Create: `src/utils/format.ts`
- Test: `tests/format.test.ts`

**Interfaces:**
- Consumes: nothing (foundation types).
- Produces: `Provider`, `ProviderProbeResult`, `RankedResult`, `BenchmarkRun`, `Recommendation`, `Band`; `formatMs`, `formatReliability`, `formatScore`, `clamp`, `median`.

- [ ] **Step 1: Write `src/engine/types.ts`**

```ts
export interface Provider {
  id: string;
  name: string;
  primaryIpv4: string;
  secondaryIpv4: string;
  ipv6: string[];
  doh: string | null;
  dot: string | null;
  website: string;
  privacyPolicy: string;
  company: string;
  country: string;
  jurisdiction: string;
  loggingPolicy: string;
  malwareBlocking: boolean;
  adBlocking: boolean;
  familyFiltering: boolean;
  dnssec: boolean;
  ecs: boolean | null;
  anycast: boolean;
  popCount: number | null;
  privacyRating: number;
  securityRating: number;
  availabilityRating: number;
  notes: string;
}

export interface ProviderProbeResult {
  providerId: string;
  avgLatencyMs: number | null;
  minLatencyMs: number | null;
  maxLatencyMs: number | null;
  jitterMs: number | null;
  reliability: number | null;
  reachable: boolean;
  samples: number[];
  staticOnly: boolean;
}

export type Band = 'green' | 'yellow' | 'red' | 'none';

export interface RankedResult {
  provider: Provider;
  result: ProviderProbeResult;
  latencyScore: number;
  reliabilityScore: number;
  privacyScore: number;
  securityScore: number;
  availabilityScore: number;
  overallScore: number;
  band: Band;
}

export interface BenchmarkRun {
  results: ProviderProbeResult[];
  bestLatencyMs: number | null;
  currentDnsLatencyMs: number | null;
  startedAt: number;
  durationMs: number;
}

export interface Recommendation {
  category: string;
  title: string;
  providerId: string;
  providerName: string;
  overallScore: number;
  avgLatencyMs: number | null;
  reliability: number | null;
  strengths: string[];
  drawbacks: string[];
  useCases: string;
  why: string;
}
```

- [ ] **Step 2: Write `src/utils/format.ts`**

```ts
export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function median(xs: number[]): number {
  if (xs.length === 0) return 0;
  const sorted = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1]! + sorted[mid]!) / 2;
  }
  return sorted[mid]!;
}

export function formatMs(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return '—';
  return ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(2)} s`;
}

export function formatReliability(r: number | null): string {
  if (r === null || !Number.isFinite(r)) return '—';
  return `${Math.round(r)}%`;
}

export function formatScore(s: number): string {
  if (!Number.isFinite(s)) return '—';
  return Math.round(s).toString();
}
```

- [ ] **Step 3: Write the failing test `tests/format.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { clamp, median, formatMs, formatReliability, formatScore } from '../src/utils/format';

describe('format utils', () => {
  it('clamps values', () => {
    expect(clamp(150, 0, 100)).toBe(100);
    expect(clamp(-5, 0, 100)).toBe(0);
    expect(clamp(50, 0, 100)).toBe(50);
  });

  it('computes median for odd and even lengths', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
    expect(median([])).toBe(0);
  });

  it('formats latency', () => {
    expect(formatMs(18.4)).toBe('18 ms');
    expect(formatMs(1500)).toBe('1.50 s');
    expect(formatMs(null)).toBe('—');
  });

  it('formats reliability and score', () => {
    expect(formatReliability(99.6)).toBe('100%');
    expect(formatReliability(null)).toBe('—');
    expect(formatScore(87.4)).toBe('87');
  });
});
```

- [ ] **Step 4: Run to verify failure**

Run: `npm run test -- tests/format.test.ts`
Expected: FAIL (`Cannot find module '../src/utils/format'`).

- [ ] **Step 5: Run to verify pass**

Run: `npm run test -- tests/format.test.ts`
Expected: PASS (4 tests).

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add engine types and formatting utils"
```

---

### Task 3: Probe engine

**Files:**
- Create: `src/engine/probe.ts`
- Test: `tests/probe.test.ts`

**Interfaces:**
- Consumes: `Provider`, `ProviderProbeResult` from `types.ts`.
- Produces: `ProbeOptions` (`{ warmup, probes, timeoutMs, concurrency }`), `DEFAULT_OPTIONS`, `ProgressFn = (providerId, latestMs) => void`, `probeOnce(dohUrl, timeoutMs): Promise<number|null>`, `benchmarkProvider(provider, opts, onProgress?): Promise<ProviderProbeResult>`, `runBenchmark(providers, opts, onProgress?): Promise<ProviderProbeResult[]>`.

- [ ] **Step 1: Write `src/engine/probe.ts`**

```ts
import type { Provider, ProviderProbeResult } from './types';

export interface ProbeOptions {
  warmup: number;
  probes: number;
  timeoutMs: number;
  concurrency: number;
}

export const DEFAULT_OPTIONS: ProbeOptions = {
  warmup: 1,
  probes: 8,
  timeoutMs: 4000,
  concurrency: 5
};

export type ProgressFn = (providerId: string, latestMs: number | null) => void;

export async function probeOnce(dohUrl: string, timeoutMs: number): Promise<number | null> {
  const nonce = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
  const sep = dohUrl.includes('?') ? '&' : '?';
  const url = `${dohUrl}${sep}nonce=${nonce}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const start = performance.now();
  try {
    await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: controller.signal });
    return performance.now() - start;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function mean(xs: number[]): number {
  if (xs.length === 0) return 0;
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

export function jitter(xs: number[]): number {
  if (xs.length === 0) return 0;
  const m = mean(xs);
  return mean(xs.map((x) => Math.abs(x - m)));
}

export async function benchmarkProvider(
  provider: Provider,
  opts: ProbeOptions,
  onProgress?: ProgressFn
): Promise<ProviderProbeResult> {
  const base: ProviderProbeResult = {
    providerId: provider.id,
    avgLatencyMs: null,
    minLatencyMs: null,
    maxLatencyMs: null,
    jitterMs: null,
    reliability: null,
    reachable: false,
    samples: [],
    staticOnly: false
  };
  if (!provider.doh) {
    return { ...base, staticOnly: true };
  }
  const samples: number[] = [];
  for (let i = 0; i < opts.warmup; i++) {
    await probeOnce(provider.doh, opts.timeoutMs);
  }
  for (let i = 0; i < opts.probes; i++) {
    const t = await probeOnce(provider.doh, opts.timeoutMs);
    if (t !== null) {
      samples.push(t);
      onProgress?.(provider.id, t);
    }
  }
  if (samples.length === 0) {
    return { ...base, reachable: false, reliability: 0 };
  }
  return {
    ...base,
    avgLatencyMs: mean(samples),
    minLatencyMs: Math.min(...samples),
    maxLatencyMs: Math.max(...samples),
    jitterMs: jitter(samples),
    reliability: (samples.length / opts.probes) * 100,
    reachable: true,
    samples
  };
}

export async function runBenchmark(
  providers: Provider[],
  opts: ProbeOptions = DEFAULT_OPTIONS,
  onProgress?: ProgressFn
): Promise<ProviderProbeResult[]> {
  const results: ProviderProbeResult[] = [];
  for (let i = 0; i < providers.length; i += opts.concurrency) {
    const batch = providers.slice(i, i + opts.concurrency);
    const batchResults = await Promise.all(batch.map((p) => benchmarkProvider(p, opts, onProgress)));
    results.push(...batchResults);
  }
  return results;
}
```

- [ ] **Step 2: Write the failing test `tests/probe.test.ts`**

```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { probeOnce, mean, jitter, benchmarkProvider, runBenchmark, DEFAULT_OPTIONS } from '../src/engine/probe';
import type { Provider } from '../src/engine/types';

function stubProvider(id: string, doh: string | null): Provider {
  return {
    id, name: id, primaryIpv4: '1.1.1.1', secondaryIpv4: '1.0.0.1', ipv6: [],
    doh, dot: null, website: '', privacyPolicy: '', company: '', country: '',
    jurisdiction: '', loggingPolicy: '', malwareBlocking: false, adBlocking: false,
    familyFiltering: false, dnssec: false, ecs: null, anycast: false, popCount: null,
    privacyRating: 3, securityRating: 3, availabilityRating: 3, notes: ''
  };
}

const opts = { warmup: 1, probes: 8, timeoutMs: 4000, concurrency: 5 };

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  vi.useRealTimers();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('probeOnce', () => {
  it('returns a latency for a successful fetch', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response());
    const t = await probeOnce('https://x.example/dns-query', 1000);
    expect(t).toBeGreaterThanOrEqual(0);
  });

  it('returns null when fetch rejects', async () => {
    vi.mocked(fetch).mockRejectedValue(new Error('network'));
    const t = await probeOnce('https://x.example/dns-query', 1000);
    expect(t).toBeNull();
  });

  it('returns null on timeout', async () => {
    vi.mocked(fetch).mockImplementation((_url, init) => new Promise((_res, rej) => {
      init?.signal?.addEventListener('abort', () => rej(new DOMException('Aborted', 'AbortError')));
    }));
    vi.useFakeTimers();
    const p = probeOnce('https://x.example/dns-query', 10);
    await vi.advanceTimersByTimeAsync(50);
    expect(await p).toBeNull();
  });
});

describe('stats', () => {
  it('computes mean and MAD jitter', () => {
    expect(mean([2, 4, 6])).toBe(4);
    expect(jitter([2, 4, 6])).toBeCloseTo(8 / 3, 5);
  });
});

describe('benchmarkProvider', () => {
  it('marks static-only providers without doh', async () => {
    const r = await benchmarkProvider(stubProvider('x', null), opts);
    expect(r.staticOnly).toBe(true);
    expect(r.reachable).toBe(false);
  });

  it('measures samples and reliability on success', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response());
    const r = await benchmarkProvider(stubProvider('x', 'https://x.example/dns-query'), opts);
    expect(r.reachable).toBe(true);
    expect(r.reliability).toBe(100);
    expect(r.samples).toHaveLength(8);
    expect(r.avgLatencyMs).toBeGreaterThanOrEqual(0);
    expect(r.minLatencyMs).toBeLessThanOrEqual(r.maxLatencyMs!);
  });

  it('reports partial reliability on failures', async () => {
    let calls = 0;
    vi.mocked(fetch).mockImplementation(() => {
      calls++;
      return calls % 2 === 0 ? Promise.resolve(new Response()) : Promise.reject(new Error('x'));
    });
    const r = await benchmarkProvider(stubProvider('x', 'https://x.example/dns-query'), opts);
    expect(r.reachable).toBe(true);
    expect(r.reliability).toBe(50);
  });

  it('fires progress callback per successful probe', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response());
    const seen: string[] = [];
    await benchmarkProvider(stubProvider('cf', 'https://x.example/dns-query'), opts, (id, ms) => {
      seen.push(`${id}:${ms === null ? 'null' : 'ms'}`);
    });
    expect(seen).toHaveLength(8);
  });
});

describe('runBenchmark', () => {
  it('runs all providers and handles static-only ones', async () => {
    vi.mocked(fetch).mockResolvedValue(new Response());
    const providers = [
      stubProvider('a', 'https://a.example/dns-query'),
      stubProvider('b', null),
      stubProvider('c', 'https://c.example/dns-query')
    ];
    const results = await runBenchmark(providers, DEFAULT_OPTIONS);
    expect(results).toHaveLength(3);
    expect(results.find((r) => r.providerId === 'b')!.staticOnly).toBe(true);
    expect(results.find((r) => r.providerId === 'a')!.reachable).toBe(true);
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/probe.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/probe.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add DoH probe engine"
```

---

### Task 4: Baseline engine (current DNS estimate)

**Files:**
- Create: `src/engine/baseline.ts`
- Test: `tests/baseline.test.ts`

**Interfaces:**
- Consumes: `median` from `utils/format.ts`.
- Produces: `estimateCurrentDnsLatency(probes?: number): Promise<number|null>` — median elapsed time of fresh DNS lookups against the user's current resolver via unique subdomain fetches of `example.com` (NXDOMAIN still performs a resolver round-trip).

- [ ] **Step 1: Write `src/engine/baseline.ts`**

```ts
import { median } from '../utils/format';

export async function estimateCurrentDnsLatency(probes = 3): Promise<number | null> {
  const samples: number[] = [];
  for (let i = 0; i < probes; i++) {
    const nonce = `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
    const url = `https://${nonce}.example.com/`;
    const start = performance.now();
    try {
      await fetch(url, { mode: 'no-cors', cache: 'no-store', signal: AbortSignal.timeout(3000) });
    } catch {
      // NXDOMAIN is expected; we measure elapsed time either way.
    }
    samples.push(performance.now() - start);
  }
  return samples.length > 0 ? median(samples) : null;
}
```

- [ ] **Step 2: Write the failing test `tests/baseline.test.ts`**

```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { estimateCurrentDnsLatency } from '../src/engine/baseline';

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn());
  vi.useFakeTimers();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('estimateCurrentDnsLatency', () => {
  it('returns median elapsed time on NXDOMAIN failure', async () => {
    vi.mocked(fetch).mockImplementation(() => new Promise((_res, rej) => {
      setTimeout(() => rej(new Error('nxdomain')), 10);
    }));
    const p = estimateCurrentDnsLatency(3);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await p).toBeGreaterThanOrEqual(0);
  });

  it('handles fetch success as well as failure', async () => {
    vi.mocked(fetch).mockImplementation(() => new Promise((res) => {
      setTimeout(() => res(new Response()), 5);
    }));
    const p = estimateCurrentDnsLatency(2);
    await vi.advanceTimersByTimeAsync(2000);
    expect(await p).toBeGreaterThanOrEqual(0);
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/baseline.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/baseline.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add current-DNS baseline estimation"
```

---

### Task 5: Scoring engine

**Files:**
- Create: `src/engine/scoring.ts`
- Test: `tests/scoring.test.ts`

**Interfaces:**
- Consumes: `Provider`, `ProviderProbeResult`, `RankedResult`, `BenchmarkRun`, `Band` from `types.ts`; `clamp` from `utils/format.ts`.
- Produces: `WEIGHTS`, `bestLatencyMs(results): number|null`, `bandFor(avgMs, bestMs, reachable): Band`, `featuresCount(p): number`, `scoreProvider(provider, result, bestMs): Omit<RankedResult,'band'>`, `rankResults(providers, results, bestMs): RankedResult[]` (sorted overall desc), `buildRun(results, currentDnsLatencyMs): BenchmarkRun`.

- [ ] **Step 1: Write `src/engine/scoring.ts`**

```ts
import type { Provider, ProviderProbeResult, RankedResult, BenchmarkRun, Band } from './types';
import { clamp } from '../utils/format';

export const WEIGHTS = { latency: 0.4, reliability: 0.25, privacy: 0.15, security: 0.15, availability: 0.05 };

export function bestLatencyMs(results: ProviderProbeResult[]): number | null {
  const values = results
    .filter((r) => !r.staticOnly && r.reachable && r.avgLatencyMs !== null)
    .map((r) => r.avgLatencyMs as number);
  if (values.length === 0) return null;
  return Math.min(...values);
}

export function bandFor(avgMs: number | null, bestMs: number | null, reachable: boolean): Band {
  if (!reachable || avgMs === null || bestMs === null) return 'none';
  if (avgMs <= bestMs * 1.5) return 'green';
  if (avgMs <= bestMs * 3) return 'yellow';
  return 'red';
}

export function featuresCount(p: Provider): number {
  return Number(p.ipv6.length > 0) + Number(!!p.doh) + Number(!!p.dot) + Number(p.dnssec) + Number(p.anycast) + Number(!!p.ecs);
}

export function scoreProvider(
  provider: Provider,
  result: ProviderProbeResult,
  bestMs: number | null
): Omit<RankedResult, 'band'> {
  const latencyScore =
    result.avgLatencyMs !== null && bestMs !== null && bestMs > 0
      ? clamp((bestMs / result.avgLatencyMs) * 100, 0, 100)
      : 0;
  const reliabilityScore = clamp(result.reliability ?? 0, 0, 100);
  const privacyScore = clamp((provider.privacyRating / 5) * 100, 0, 100);
  const securityScore = clamp((provider.securityRating / 5) * 100, 0, 100);
  const availabilityScore = clamp((provider.availabilityRating / 5) * 100, 0, 100);
  const overallScore =
    WEIGHTS.latency * latencyScore +
    WEIGHTS.reliability * reliabilityScore +
    WEIGHTS.privacy * privacyScore +
    WEIGHTS.security * securityScore +
    WEIGHTS.availability * availabilityScore;
  return {
    provider,
    result,
    latencyScore,
    reliabilityScore,
    privacyScore,
    securityScore,
    availabilityScore,
    overallScore
  };
}

export function rankResults(
  providers: Provider[],
  results: ProviderProbeResult[],
  bestMs: number | null
): RankedResult[] {
  return providers
    .map((provider) => {
      const result = results.find((r) => r.providerId === provider.id);
      if (!result) {
        throw new Error(`Missing probe result for provider ${provider.id}`);
      }
      const scored = scoreProvider(provider, result, bestMs);
      return { ...scored, band: bandFor(result.avgLatencyMs, bestMs, result.reachable) };
    })
    .sort((a, b) => b.overallScore - a.overallScore);
}

export function buildRun(results: ProviderProbeResult[], currentDnsLatencyMs: number | null): BenchmarkRun {
  const startedAt = Date.now();
  return {
    results,
    bestLatencyMs: bestLatencyMs(results),
    currentDnsLatencyMs,
    startedAt,
    durationMs: 0
  };
}
```

- [ ] **Step 2: Write the failing test `tests/scoring.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import type { Provider, ProviderProbeResult } from '../src/engine/types';
import { bestLatencyMs, bandFor, scoreProvider, rankResults, featuresCount, WEIGHTS } from '../src/engine/scoring';

function provider(id: string, ratings: Partial<Provider> = {}): Provider {
  return {
    id, name: id, primaryIpv4: '1.1.1.1', secondaryIpv4: '1.0.0.1', ipv6: [],
    doh: 'https://x.example/dns-query', dot: null, website: '', privacyPolicy: '',
    company: '', country: '', jurisdiction: '', loggingPolicy: '',
    malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: null, anycast: false, popCount: null,
    privacyRating: 3, securityRating: 3, availabilityRating: 3, notes: '', ...ratings
  };
}

function result(id: string, avg: number | null, reachable = true, reliability = 100, staticOnly = false): ProviderProbeResult {
  return {
    providerId: id, avgLatencyMs: avg, minLatencyMs: avg, maxLatencyMs: avg,
    jitterMs: 0, reliability, reachable, samples: avg === null ? [] : [avg], staticOnly
  };
}

describe('scoring', () => {
  it('finds best latency among reachable tested providers', () => {
    const results = [result('a', 30), result('b', 12), result('c', null, false)];
    expect(bestLatencyMs(results)).toBe(12);
    expect(bestLatencyMs([result('a', null, false)])).toBeNull();
  });

  it('assigns bands by latency ratio', () => {
    expect(bandFor(10, 10, true)).toBe('green');
    expect(bandFor(20, 10, true)).toBe('yellow');
    expect(bandFor(40, 10, true)).toBe('red');
    expect(bandFor(null, 10, true)).toBe('none');
  });

  it('normalizes scores per weights', () => {
    const p = provider('a', { privacyRating: 5, securityRating: 5, availabilityRating: 5 });
    const r = result('a', 10);
    const s = scoreProvider(p, r, 10);
    expect(s.latencyScore).toBe(100);
    expect(s.reliabilityScore).toBe(100);
    expect(s.privacyScore).toBe(100);
    expect(s.overallScore).toBeCloseTo(100, 5);
    const expected = WEIGHTS.latency * 100 + WEIGHTS.reliability * 100 + WEIGHTS.privacy * 100 + WEIGHTS.security * 100 + WEIGHTS.availability * 100;
    expect(s.overallScore).toBeCloseTo(expected, 5);
  });

  it('scores static-only providers with zero latency/reliability', () => {
    const p = provider('a', { privacyRating: 5, securityRating: 5, availabilityRating: 5 });
    const s = scoreProvider(p, result('a', null, false, 0, true), 10);
    expect(s.latencyScore).toBe(0);
    expect(s.reliabilityScore).toBe(0);
  });

  it('ranks results by overall score descending', () => {
    const providers = [
      provider('fast', { privacyRating: 1, securityRating: 1, availabilityRating: 1 }),
      provider('slow', { privacyRating: 5, securityRating: 5, availabilityRating: 5 })
    ];
    const results = [result('fast', 10), result('slow', 500)];
    const ranked = rankResults(providers, results, 10);
    expect(ranked[0]!.provider.id).toBe('slow');
    expect(ranked[1]!.provider.id).toBe('fast');
  });

  it('counts features', () => {
    expect(featuresCount(provider('a', { ipv6: ['::1'], dot: 'dot.x', dnssec: true, anycast: true, ecs: true }))).toBe(5);
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/scoring.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/scoring.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add weighted scoring and ranking engine"
```

---

### Task 6: Recommendations engine

**Files:**
- Create: `src/engine/recommendations.ts`
- Test: `tests/recommendations.test.ts`

**Interfaces:**
- Consumes: `RankedResult`, `Recommendation` from `types.ts`; `featuresCount` from `scoring.ts`; `formatMs`/`formatReliability`/`formatScore` from `utils/format.ts`.
- Produces: `generateRecommendations(ranked: RankedResult[]): Recommendation[]` — 10 recommendations (overall, fastest, gaming, streaming, privacy, security, family, adblock, business, developer).

- [ ] **Step 1: Write `src/engine/recommendations.ts`**

```ts
import type { RankedResult, Recommendation } from './types';
import { featuresCount } from './scoring';
import { formatMs, formatReliability, formatScore } from '../utils/format';

function pick(ranked: RankedResult[], scoreFn: (r: RankedResult) => number): RankedResult | null {
  let best: RankedResult | null = null;
  let bestScore = -Infinity;
  for (const r of ranked) {
    const s = scoreFn(r);
    if (s > bestScore) {
      bestScore = s;
      best = r;
    }
  }
  return best;
}

function base(r: RankedResult): Omit<Recommendation, 'category' | 'title' | 'why'> {
  return {
    providerId: r.provider.id,
    providerName: r.provider.name,
    overallScore: r.overallScore,
    avgLatencyMs: r.result.avgLatencyMs,
    reliability: r.result.reliability,
    strengths: [],
    drawbacks: [],
    useCases: ''
  };
}

function strengthsOf(r: RankedResult): string[] {
  const s: string[] = [];
  if (r.provider.malwareBlocking) s.push('Malware/phishing blocking');
  if (r.provider.adBlocking) s.push('Ad and tracker blocking');
  if (r.provider.familyFiltering) s.push('Family filtering');
  if (r.provider.dnssec) s.push('DNSSEC validation');
  if (r.provider.doh) s.push('DNS-over-HTTPS');
  if (r.provider.dot) s.push('DNS-over-TLS');
  if (r.provider.ipv6.length > 0) s.push('IPv6 support');
  if (r.provider.anycast) s.push('Anycast network');
  return s.length > 0 ? s : ['Clean general-purpose resolver'];
}

function drawbacksOf(r: RankedResult, all: RankedResult[]): string[] {
  const d: string[] = [];
  if (r.provider.loggingPolicy !== 'none' && r.provider.loggingPolicy !== 'no logs') {
    d.push(`Logs data (${r.provider.loggingPolicy})`);
  }
  if (!r.provider.dnssec) d.push('No DNSSEC validation');
  if (!r.provider.doh && !r.provider.dot) d.push('No encrypted DNS endpoints');
  const faster = all.filter(
    (x) => x.result.avgLatencyMs !== null && r.result.avgLatencyMs !== null && x.result.avgLatencyMs < r.result.avgLatencyMs
  );
  if (faster.length > 0) d.push('Not the lowest-latency option');
  if (r.provider.popCount === null) d.push('POP count unknown');
  return d;
}

export function generateRecommendations(ranked: RankedResult[]): Recommendation[] {
  const tested = ranked.filter((r) => !r.result.staticOnly && r.result.reachable);
  const all = ranked;

  const fastest = pick(tested, (r) => (r.result.avgLatencyMs === null ? -Infinity : -r.result.avgLatencyMs));
  const gaming = pick(tested, (r) => r.latencyScore - (r.result.jitterMs ?? 0) * 0.5);
  const streaming = pick(tested, (r) => r.reliabilityScore * 0.5 + r.latencyScore * 0.5);
  const privacy = pick(all, (r) => r.privacyScore + (r.provider.doh || r.provider.dot ? 5 : 0));
  const security = pick(all, (r) => r.securityScore + (r.provider.malwareBlocking ? 10 : 0) + (r.provider.dnssec ? 5 : 0));
  const family = pick(all.filter((r) => r.provider.familyFiltering), (r) => r.privacyScore + r.overallScore * 0.1);
  const adBlock = pick(all.filter((r) => r.provider.adBlocking), (r) => r.overallScore);
  const business = pick(tested, (r) => r.availabilityScore + r.reliabilityScore);
  const developer = pick(
    all.filter((r) => r.provider.ipv6.length > 0 && r.provider.doh && r.provider.dot && r.provider.dnssec),
    (r) => r.overallScore
  );
  const overall = pick(all, (r) => r.overallScore);

  const mk = (
    category: string,
    title: string,
    chosen: RankedResult | null,
    why: (r: RankedResult) => string
  ): Recommendation | null => {
    if (!chosen) return null;
    const b = base(chosen);
    return {
      ...b,
      category,
      title,
      strengths: strengthsOf(chosen),
      drawbacks: drawbacksOf(chosen, all),
      useCases: why(chosen),
      why: why(chosen)
    };
  };

  return [
    mk('overall', 'Best Overall', overall, (r) =>
      `Highest overall score (${formatScore(r.overallScore)}/100) balancing latency, reliability, privacy and security.`
    ),
    mk('fastest', 'Fastest DNS', fastest, (r) =>
      `Lowest measured average latency at ${formatMs(r.result.avgLatencyMs)} across ${r.result.samples.length} probes.`
    ),
    mk('gaming', 'Best for Gaming', gaming, (r) =>
      `Lowest latency (${formatMs(r.result.avgLatencyMs)}) with consistent responses (jitter ${formatMs(r.result.jitterMs)}).`
    ),
    mk('streaming', 'Best for Streaming', streaming, (r) =>
      `Reliable (${formatReliability(r.result.reliability)}) and low-latency (${formatMs(r.result.avgLatencyMs)}) resolution.`
    ),
    mk('privacy', 'Best for Privacy', privacy, (r) =>
      `Strong privacy rating (${r.provider.privacyRating}/5), ${r.provider.loggingPolicy}, encrypted DNS (${r.provider.doh ? 'DoH' : ''}${r.provider.doh && r.provider.dot ? ' + ' : ''}${r.provider.dot ? 'DoT' : ''}).`
    ),
    mk('security', 'Best for Security', security, (r) =>
      `${r.provider.malwareBlocking ? 'Malware blocking, ' : ''}${r.provider.dnssec ? 'DNSSEC validation, ' : ''}security rating ${r.provider.securityRating}/5.`
    ),
    mk('family', 'Best Family DNS', family, (r) =>
      `Family filtering and ${r.provider.securityRating}/5 security rating; blocks adult content.`
    ),
    mk('adblock', 'Best Ad Blocking DNS', adBlock, (r) =>
      `Built-in ad and tracker blocking with an overall score of ${formatScore(r.overallScore)}/100.`
    ),
    mk('business', 'Best Business DNS', business, (r) =>
      `High availability rating (${r.provider.availabilityRating}/5) and ${formatReliability(r.result.reliability)} reliability.`
    ),
    mk('developer', 'Best Developer DNS', developer, (r) =>
      `Fast resolution with IPv6, DoH, DoT and DNSSEC (${featuresCount(r.provider)} advanced features).`
    )
  ].filter((x): x is Recommendation => x !== null);
}
```

- [ ] **Step 2: Write the failing test `tests/recommendations.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import type { Provider, ProviderProbeResult, RankedResult } from '../src/engine/types';
import { generateRecommendations } from '../src/engine/recommendations';

function provider(id: string, overrides: Partial<Provider> = {}): Provider {
  return {
    id, name: id, primaryIpv4: '1.1.1.1', secondaryIpv4: '1.0.0.1', ipv6: [],
    doh: 'https://x.example/dns-query', dot: null, website: '', privacyPolicy: '',
    company: '', country: '', jurisdiction: '', loggingPolicy: 'none',
    malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: null, anycast: false, popCount: null,
    privacyRating: 3, securityRating: 3, availabilityRating: 3, notes: '', ...overrides
  };
}

function ranked(provider: Provider, avg: number, reliability = 100): RankedResult {
  const result: ProviderProbeResult = {
    providerId: provider.id, avgLatencyMs: avg, minLatencyMs: avg, maxLatencyMs: avg,
    jitterMs: 2, reliability, reachable: true, samples: [avg], staticOnly: false
  };
  return {
    provider, result,
    latencyScore: 100, reliabilityScore: reliability,
    privacyScore: provider.privacyRating * 20, securityScore: provider.securityRating * 20,
    availabilityScore: provider.availabilityRating * 20, overallScore: 90, band: 'green'
  };
}

describe('recommendations', () => {
  it('returns ten categories', () => {
    const rankedList = [
      ranked(provider('cloudflare', { privacyRating: 5, securityRating: 5, availabilityRating: 5, malwareBlocking: true, dnssec: true, doh: 'https://cf', dot: 'dot', ipv6: ['::1'], anycast: true }), 10),
      ranked(provider('adguard', { adBlocking: true }), 25),
      ranked(provider('family', { familyFiltering: true }), 30),
      ranked(provider('slow', { loggingPolicy: 'logs' }), 200)
    ];
    const recs = generateRecommendations(rankedList);
    expect(recs).toHaveLength(10);
    const cats = recs.map((r) => r.category);
    for (const c of ['overall', 'fastest', 'gaming', 'streaming', 'privacy', 'security', 'family', 'adblock', 'business', 'developer']) {
      expect(cats).toContain(c);
    }
  });

  it('fastest picks lowest average latency', () => {
    const rankedList = [ranked(provider('slow'), 200), ranked(provider('fast'), 12)];
    const recs = generateRecommendations(rankedList);
    const fastest = recs.find((r) => r.category === 'fastest')!;
    expect(fastest.providerId).toBe('fast');
    expect(fastest.avgLatencyMs).toBe(12);
    expect(fastest.why.length).toBeGreaterThan(10);
  });

  it('family category requires familyFiltering', () => {
    const rankedList = [ranked(provider('normal', { privacyRating: 5 }), 5), ranked(provider('kid', { familyFiltering: true }), 50)];
    const recs = generateRecommendations(rankedList);
    expect(recs.find((r) => r.category === 'family')!.providerId).toBe('kid');
  });

  it('excludes unreachable providers from latency categories', () => {
    const down: RankedResult = {
      ...ranked(provider('down'), 1),
      result: { providerId: 'down', avgLatencyMs: null, minLatencyMs: null, maxLatencyMs: null, jitterMs: null, reliability: 0, reachable: false, samples: [], staticOnly: false }
    };
    const rankedList = [down, ranked(provider('up'), 20)];
    const recs = generateRecommendations(rankedList);
    expect(recs.find((r) => r.category === 'fastest')!.providerId).toBe('up');
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/recommendations.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/recommendations.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add recommendation engine"
```

---

### Task 7: DNS provider dataset

**Files:**
- Create: `src/data/providers.ts`
- Test: `tests/providers.test.ts`

**Interfaces:**
- Consumes: `Provider` from `engine/types.ts`.
- Produces: `PROVIDERS: Provider[]`, `ALL_PROVIDERS: Provider[]`, `providerById(id): Provider | undefined`.

- [ ] **Step 1: Write `src/data/providers.ts`**

```ts
import type { Provider } from '../engine/types';

export const PROVIDERS: Provider[] = [
  {
    id: 'cloudflare', name: 'Cloudflare', primaryIpv4: '1.1.1.1', secondaryIpv4: '1.0.0.1',
    ipv6: ['2606:4700:4700::1111', '2606:4700:4700::1001'],
    doh: 'https://cloudflare-dns.com/dns-query', dot: '1.1.1.1',
    website: 'https://1.1.1.1', privacyPolicy: 'https://developers.cloudflare.com/1.1.1.1/privacy/',
    company: 'Cloudflare, Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 330,
    privacyRating: 5, securityRating: 4, availabilityRating: 5,
    notes: 'Largest anycast network; no logs.'
  },
  {
    id: 'cloudflare-family', name: 'Cloudflare Family', primaryIpv4: '1.1.1.2', secondaryIpv4: '1.0.0.2',
    ipv6: ['2606:4700:4700::1112', '2606:4700:4700::1002'],
    doh: 'https://family.cloudflare-dns.com/dns-query', dot: '1.1.1.2',
    website: 'https://1.1.1.1/family/', privacyPolicy: 'https://developers.cloudflare.com/1.1.1.1/privacy/',
    company: 'Cloudflare, Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 330,
    privacyRating: 5, securityRating: 5, availabilityRating: 5,
    notes: 'Blocks malware and adult content.'
  },
  {
    id: 'google', name: 'Google Public DNS', primaryIpv4: '8.8.8.8', secondaryIpv4: '8.8.4.4',
    ipv6: ['2001:4860:4860::8888', '2001:4860:4860::8844'],
    doh: 'https://dns.google/dns-query', dot: '8.8.8.8',
    website: 'https://dns.google', privacyPolicy: 'https://developers.google.com/speed/public-dns/privacy',
    company: 'Google LLC', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'temporary (24-48h)', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: true, anycast: true, popCount: 25,
    privacyRating: 3, securityRating: 4, availabilityRating: 5,
    notes: 'Served from Google\'s global network.'
  },
  {
    id: 'opendns', name: 'OpenDNS', primaryIpv4: '208.67.222.222', secondaryIpv4: '208.67.220.220',
    ipv6: ['2620:119:35::35', '2620:119:53::53'],
    doh: 'https://doh.opendns.com/dns-query', dot: '208.67.222.222',
    website: 'https://www.opendns.com', privacyPolicy: 'https://www.cisco.com/c/en/us/about/legal/privacy-full.html',
    company: 'Cisco / OpenDNS', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: true, anycast: true, popCount: 30,
    privacyRating: 3, securityRating: 4, availabilityRating: 4,
    notes: 'Long-running commercial resolver; legacy but reliable.'
  },
  {
    id: 'quad9', name: 'Quad9', primaryIpv4: '9.9.9.9', secondaryIpv4: '149.112.112.112',
    ipv6: ['2620:fe::fe', '2620:fe::9'],
    doh: 'https://dns.quad9.net/dns-query', dot: '9.9.9.9',
    website: 'https://quad9.net', privacyPolicy: 'https://quad9.net/privacy/',
    company: 'Quad9 Foundation / IBM', country: 'Switzerland', jurisdiction: 'CH',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 350,
    privacyRating: 5, securityRating: 5, availabilityRating: 5,
    notes: 'Threat-intelligence blocking; run with IBM and PCH.'
  },
  {
    id: 'adguard', name: 'AdGuard DNS', primaryIpv4: '94.140.14.14', secondaryIpv4: '94.140.15.15',
    ipv6: ['2a10:50c0::ad1:ff', '2a10:50c0::ad2:ff'],
    doh: 'https://dns.adguard-dns.com/dns-query', dot: 'dns.adguard-dns.com',
    website: 'https://adguard-dns.io', privacyPolicy: 'https://adguard-dns.io/en/privacy.html',
    company: 'AdGuard Software Ltd', country: 'Cyprus', jurisdiction: 'CY',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 180,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Blocks ads, trackers and malware by default.'
  },
  {
    id: 'adguard-family', name: 'AdGuard DNS Family', primaryIpv4: '94.140.14.15', secondaryIpv4: '94.140.15.16',
    ipv6: ['2a10:50c0::bad1:ff', '2a10:50c0::bad2:ff'],
    doh: 'https://family.adguard-dns.com/dns-query', dot: 'family.adguard-dns.com',
    website: 'https://adguard-dns.io', privacyPolicy: 'https://adguard-dns.io/en/privacy.html',
    company: 'AdGuard Software Ltd', country: 'Cyprus', jurisdiction: 'CY',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 180,
    privacyRating: 5, securityRating: 5, availabilityRating: 4,
    notes: 'Family protection with adult-content blocking.'
  },
  {
    id: 'nextdns', name: 'NextDNS', primaryIpv4: '45.90.28.0', secondaryIpv4: '45.90.30.0',
    ipv6: [],
    doh: 'https://dns.nextdns.io/dns-query', dot: 'dns.nextdns.io',
    website: 'https://nextdns.io', privacyPolicy: 'https://nextdns.io/privacy',
    company: 'NextDNS Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none (configurable)', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: true, anycast: true, popCount: 100,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Configurable filtering with per-device profiles.'
  },
  {
    id: 'cleanbrowsing', name: 'CleanBrowsing', primaryIpv4: '185.228.168.9', secondaryIpv4: '185.228.169.9',
    ipv6: ['2a0d:2a00:1::', '2a0d:2a00:2::'],
    doh: 'https://doh.cleanbrowsing.org/doh/family-filter/', dot: 'family-filter-dns.cleanbrowsing.org',
    website: 'https://cleanbrowsing.org', privacyPolicy: 'https://cleanbrowsing.org/privacy',
    company: 'CleanBrowsing Inc.', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'minimal', malwareBlocking: true, adBlocking: false, familyFiltering: true,
    dnssec: true, ecs: false, anycast: true, popCount: 20,
    privacyRating: 4, securityRating: 5, availabilityRating: 4,
    notes: 'Family filter blocks adult content and malware.'
  },
  {
    id: 'controld', name: 'Control D', primaryIpv4: '76.76.2.0', secondaryIpv4: '76.76.10.0',
    ipv6: ['2606:1a40::1', '2606:1a40::2'],
    doh: 'https://dns.controld.com/dns-query', dot: 'dns.controld.com',
    website: 'https://controld.com', privacyPolicy: 'https://controld.com/privacy',
    company: 'Control D', country: 'Canada', jurisdiction: 'CA',
    loggingPolicy: 'none (configurable)', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: true, ecs: true, anycast: true, popCount: 200,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Configurable DNS firewall with proxy options.'
  },
  {
    id: 'dns0-eu', name: 'DNS0.eu', primaryIpv4: '193.110.81.0', secondaryIpv4: '185.253.5.0',
    ipv6: ['2a0f:fc80::', '2a0f:fc81::'],
    doh: 'https://zero.dns0.eu/dns-query', dot: 'zero.dns0.eu',
    website: 'https://dns0.eu', privacyPolicy: 'https://www.dns0.eu/privacy',
    company: 'DNS0 (EU consortium)', country: 'European Union', jurisdiction: 'EU',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 40,
    privacyRating: 5, securityRating: 5, availabilityRating: 4,
    notes: 'EU-based, GDPR-aligned, threat blocking.'
  },
  {
    id: 'mullvad', name: 'Mullvad DNS', primaryIpv4: '194.242.2.2', secondaryIpv4: '194.242.2.3',
    ipv6: ['2a07:e340::2', '2a07:e340::3'],
    doh: 'https://dns.mullvad.net/dns-query', dot: 'dns.mullvad.net',
    website: 'https://mullvad.net/dns', privacyPolicy: 'https://mullvad.net/help/privacy-policy',
    company: 'Mullvad VPN AB', country: 'Sweden', jurisdiction: 'SE',
    loggingPolicy: 'none', malwareBlocking: true, adBlocking: true, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 25,
    privacyRating: 5, securityRating: 4, availabilityRating: 4,
    notes: 'Swedish privacy-first resolver; ad blocking optional.'
  },
  {
    id: 'comodo', name: 'Comodo Secure DNS', primaryIpv4: '8.26.56.26', secondaryIpv4: '8.20.247.20',
    ipv6: [], doh: null, dot: null,
    website: 'https://www.comodo.com/secure-dns/', privacyPolicy: 'https://www.comodo.com/repository/docs/legal/Comodo_Privacy_Policy.pdf',
    company: 'Comodo', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 15,
    privacyRating: 2, securityRating: 3, availabilityRating: 3,
    notes: 'Static estimate only — no DoH endpoint.'
  },
  {
    id: 'neustar', name: 'Neustar UltraDNS', primaryIpv4: '156.154.70.5', secondaryIpv4: '156.154.71.5',
    ipv6: ['2610:a1:1078::5', '2610:a1:1079::5'], doh: null, dot: null,
    website: 'https://www.home.neustar/dns', privacyPolicy: 'https://www.home.neustar/privacy-policy',
    company: 'Neustar', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 20,
    privacyRating: 2, securityRating: 3, availabilityRating: 4,
    notes: 'Static estimate only — no DoH endpoint.'
  },
  {
    id: 'yandex', name: 'Yandex DNS', primaryIpv4: '77.88.8.8', secondaryIpv4: '77.88.8.1',
    ipv6: ['2a02:6b8::feed:0ff', '2a02:6b8:0:1::feed:0ff'],
    doh: 'https://common.dot.yandex.net/dns-query', dot: 'dot.yandex.net',
    website: 'https://dns.yandex.com', privacyPolicy: 'https://yandex.com/legal/confidential/',
    company: 'Yandex LLC', country: 'Russia', jurisdiction: 'RU',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: false, popCount: null,
    privacyRating: 2, securityRating: 3, availabilityRating: 3,
    notes: 'Also offers Safe and Family tiers.'
  },
  {
    id: 'alternate', name: 'Alternate DNS', primaryIpv4: '76.76.19.19', secondaryIpv4: '76.223.122.150',
    ipv6: [], doh: null, dot: null,
    website: 'https://alternate-dns.com', privacyPolicy: 'https://alternate-dns.com/privacy',
    company: 'Alternate DNS', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 10,
    privacyRating: 4, securityRating: 2, availabilityRating: 3,
    notes: 'Static estimate only — no DoH endpoint.'
  },
  {
    id: 'safedns', name: 'SafeDNS', primaryIpv4: '195.46.39.39', secondaryIpv4: '195.46.39.40',
    ipv6: ['2a00:f480:1::39', '2a00:f480:2::40'],
    doh: 'https://doh.safedns.com/dns-query', dot: 'dot.safedns.com',
    website: 'https://www.safedns.com', privacyPolicy: 'https://www.safedns.com/privacy-policy',
    company: 'SafeDNS', country: 'Lithuania', jurisdiction: 'LT',
    loggingPolicy: 'retains some', malwareBlocking: true, adBlocking: true, familyFiltering: true,
    dnssec: false, ecs: false, anycast: true, popCount: 8,
    privacyRating: 3, securityRating: 4, availabilityRating: 3,
    notes: 'Cloud content filtering for families and businesses.'
  },
  {
    id: 'uncensoreddns', name: 'UncensoredDNS', primaryIpv4: '91.239.100.100', secondaryIpv4: '89.233.43.71',
    ipv6: ['2001:67c:28a4::', '2001:67c:28a4::1'], doh: null, dot: 'uncensoreddns.org',
    website: 'https://blog.uncensoreddns.org', privacyPolicy: 'https://blog.uncensoreddns.org/privacy/',
    company: 'UncensoredDNS', country: 'Denmark', jurisdiction: 'DK',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: false, popCount: null,
    privacyRating: 5, securityRating: 2, availabilityRating: 3,
    notes: 'Uncensored, no-logging resolver; static estimate (no DoH).'
  },
  {
    id: 'hurricane-electric', name: 'Hurricane Electric', primaryIpv4: '74.82.42.42', secondaryIpv4: '74.82.42.42',
    ipv6: ['2001:470:20::2'], doh: null, dot: null,
    website: 'https://dns.he.net', privacyPolicy: 'https://dns.he.net/privacy',
    company: 'Hurricane Electric', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: false, popCount: null,
    privacyRating: 4, securityRating: 2, availabilityRating: 4,
    notes: 'IPv6-friendly; static estimate (no DoH).'
  },
  {
    id: 'lumen', name: 'Level3 / Lumen (legacy)', primaryIpv4: '4.2.2.1', secondaryIpv4: '4.2.2.2',
    ipv6: [], doh: null, dot: null,
    website: 'https://www.lumen.com', privacyPolicy: 'https://www.lumen.com/en-us/about/legal/privacy.html',
    company: 'Lumen Technologies', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'retains some', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: false, ecs: false, anycast: true, popCount: 20,
    privacyRating: 2, securityRating: 2, availabilityRating: 3,
    notes: 'Legacy network resolver; static estimate (no DoH).'
  },
  {
    id: 'verisign', name: 'Verisign Public DNS', primaryIpv4: '64.6.64.6', secondaryIpv4: '64.6.65.6',
    ipv6: ['2620:74:1b::1:1', '2620:74:1c::2:2'], doh: null, dot: null,
    website: 'https://www.verisign.com/en_US/security-services/public-dns/index.xhtml',
    privacyPolicy: 'https://www.verisign.com/en_US/privacy/index.xhtml',
    company: 'Verisign', country: 'United States', jurisdiction: 'US',
    loggingPolicy: 'none', malwareBlocking: false, adBlocking: false, familyFiltering: false,
    dnssec: true, ecs: false, anycast: true, popCount: 10,
    privacyRating: 4, securityRating: 3, availabilityRating: 4,
    notes: 'No-logging resolver; static estimate (no DoH).'
  }
];

export const ALL_PROVIDERS: Provider[] = PROVIDERS;

export function providerById(id: string): Provider | undefined {
  return PROVIDERS.find((p) => p.id === id);
}
```

- [ ] **Step 2: Write the failing test `tests/providers.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { PROVIDERS, providerById } from '../src/data/providers';

const IPV4_RE = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;
const IPV6_RE = /^[0-9a-f:]+$/i;

describe('provider dataset', () => {
  it('has unique ids', () => {
    const ids = PROVIDERS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has valid IPv4 addresses', () => {
    for (const p of PROVIDERS) {
      expect(IPV4_RE.test(p.primaryIpv4), `${p.id} primary`).toBe(true);
      expect(IPV4_RE.test(p.secondaryIpv4), `${p.id} secondary`).toBe(true);
    }
  });

  it('has valid IPv6 addresses where declared', () => {
    for (const p of PROVIDERS) {
      for (const v6 of p.ipv6) expect(IPV6_RE.test(v6), `${p.id} ipv6 ${v6}`).toBe(true);
    }
  });

  it('has https DoH endpoints where declared', () => {
    for (const p of PROVIDERS) {
      if (p.doh) expect(p.doh.startsWith('https://'), `${p.id} doh`).toBe(true);
    }
  });

  it('has ratings within 1-5', () => {
    for (const p of PROVIDERS) {
      expect(p.privacyRating).toBeGreaterThanOrEqual(1);
      expect(p.privacyRating).toBeLessThanOrEqual(5);
      expect(p.securityRating).toBeGreaterThanOrEqual(1);
      expect(p.securityRating).toBeLessThanOrEqual(5);
      expect(p.availabilityRating).toBeGreaterThanOrEqual(1);
      expect(p.availabilityRating).toBeLessThanOrEqual(5);
    }
  });

  it('has required text fields', () => {
    for (const p of PROVIDERS) {
      expect(p.name.length).toBeGreaterThan(0);
      expect(p.website.length).toBeGreaterThan(0);
      expect(p.privacyPolicy.length).toBeGreaterThan(0);
      expect(p.loggingPolicy.length).toBeGreaterThan(0);
    }
  });

  it('contains the headline providers', () => {
    const ids = PROVIDERS.map((p) => p.id);
    for (const id of ['cloudflare', 'google', 'quad9', 'adguard', 'opendns', 'nextdns']) {
      expect(ids).toContain(id);
    }
  });

  it('resolves providerById', () => {
    expect(providerById('cloudflare')?.company).toBe('Cloudflare, Inc.');
    expect(providerById('nope')).toBeUndefined();
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/providers.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/providers.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add DNS provider dataset with validation"
```

---

### Task 8: Setup guides data + platform detection

**Files:**
- Create: `src/utils/platform.ts`
- Create: `src/data/setup-guides.ts`
- Test: `tests/platform.test.ts`

**Interfaces:**
- Consumes: `Provider` from `engine/types.ts`.
- Produces: `Platform = 'windows'|'macos'|'linux'|'android'`, `detectPlatform(ua?, platform?): Platform`, `GuideStep`, `SetupGuide`, `GUIDES: SetupGuide[]`, `guideForPlatform(platform)`, `buildCommands(provider): Record<Platform, string[]>`, `buildDownload(provider, platform)`.

- [ ] **Step 1: Write `src/utils/platform.ts`**

```ts
export type Platform = 'windows' | 'macos' | 'linux' | 'android';

export function detectPlatform(
  ua = navigator.userAgent,
  platform = (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ?? navigator.platform ?? ''
): Platform {
  const u = ua.toLowerCase();
  const p = platform.toLowerCase();
  if (p.includes('win') || /windows/i.test(u)) return 'windows';
  if (p.includes('mac') || /mac os|iphone|ipad/i.test(u)) return 'macos';
  if (p.includes('android') || /android/i.test(u)) return 'android';
  if (p.includes('linux') || /linux/i.test(u)) return 'linux';
  return 'linux';
}
```

- [ ] **Step 2: Write `src/data/setup-guides.ts`**

```ts
import type { Provider } from '../engine/types';
import type { Platform } from '../utils/platform';

export interface GuideCommand {
  label: string;
  code: string;
}

export interface GuideStep {
  title: string;
  body: string;
  command?: GuideCommand;
}

export interface GuideDownload {
  label: string;
  filename: string;
  content: string;
  mime: string;
}

export interface SetupGuide {
  platform: Platform;
  title: string;
  intro: string;
  steps: GuideStep[];
  download?: GuideDownload;
}

function resolvConfContent(p: Provider): string {
  return `nameserver ${p.primaryIpv4}\nnameserver ${p.secondaryIpv4}\n# ${p.name} — ${p.website}\n# Enable DoT where supported (see provider docs).\n`;
}

function setDnsCommands(p: Provider): string[] {
  return [
    `nslookup example.com ${p.primaryIpv4}`,
    `powershell "Set-DnsClientServerAddress -InterfaceAlias 'Ethernet' -ServerAddresses ${p.primaryIpv4},${p.secondaryIpv4}"`,
    `powershell "Get-NetAdapter -Name 'Ethernet' | Set-DnsClientServerAddress -ServerAddresses ${p.primaryIpv4},${p.secondaryIpv4}"`
  ];
}

function linuxCommands(p: Provider): string[] {
  return [
    `sudo resolvectl dns eth0 ${p.primaryIpv4} ${p.secondaryIpv4}`,
    `sudo resolvectl dns wlan0 ${p.primaryIpv4} ${p.secondaryIpv4}`,
    `echo "nameserver ${p.primaryIpv4}" | sudo tee /etc/resolv.conf`
  ];
}

function macCommands(p: Provider): string[] {
  return [
    `networksetup -setdnsservers Wi-Fi ${p.primaryIpv4} ${p.secondaryIpv4}`,
    `networksetup -setdnsservers Ethernet ${p.primaryIpv4} ${p.secondaryIpv4}`
  ];
}

export function buildCommands(p: Provider): Record<Platform, string[]> {
  return {
    windows: setDnsCommands(p),
    macos: macCommands(p),
    linux: linuxCommands(p),
    android: [
      `Settings → Network & internet → Wi-Fi → tap your network → Modify (pencil icon)`,
      `IP settings → Static → DNS 1: ${p.primaryIpv4}, DNS 2: ${p.secondaryIpv4}`
    ]
  };
}

export function buildDownload(p: Provider, platform: Platform): GuideDownload {
  const name = p.id.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  if (platform === 'linux') {
    return { label: 'Download resolv.conf', filename: `resolv-${name}.conf`, content: resolvConfContent(p), mime: 'text/plain' };
  }
  if (platform === 'windows') {
    const ps = `# Apply ${p.name} DNS on Windows\nGet-NetAdapter | ForEach-Object { Set-DnsClientServerAddress -InterfaceAlias $_.Name -ServerAddresses ${p.primaryIpv4},${p.secondaryIpv4} }\nWrite-Host "Done — ${p.name} DNS configured."\n`;
    return { label: 'Download PowerShell script', filename: `set-dns-${name}.ps1`, content: ps, mime: 'text/plain' };
  }
  if (platform === 'macos') {
    const sh = `#!/bin/sh\n# Apply ${p.name} DNS on macOS\nnetworksetup -setdnsservers Wi-Fi ${p.primaryIpv4} ${p.secondaryIpv4}\nnetworksetup -setdnsservers Ethernet ${p.primaryIpv4} ${p.secondaryIpv4}\necho "Done — ${p.name} DNS configured."\n`;
    return { label: 'Download shell script', filename: `set-dns-${name}.sh`, content: sh, mime: 'text/x-sh' };
  }
  return { label: 'Download settings note', filename: `dns-${name}.txt`, content: `Set Wi-Fi DNS to ${p.primaryIpv4} and ${p.secondaryIpv4} (${p.name}).`, mime: 'text/plain' };
}

export const GUIDES: SetupGuide[] = [
  {
    platform: 'windows',
    title: 'Windows 10 & 11',
    intro: 'Change your DNS using the built-in Settings app — no third-party software needed.',
    steps: [
      { title: 'Open network settings', body: 'Open Settings → Network & Internet. On Windows 11, also open the VPN/DNS area if prompted.' },
      { title: 'Edit adapter properties', body: 'Click "Change adapter options", right-click your active connection, and choose Properties.' },
      { title: 'Set DNS servers', body: 'Select "Internet Protocol Version 4 (TCP/IPv4)" → Properties → "Use the following DNS server addresses" and enter the values below.' },
      { title: 'Repeat for IPv6', body: 'Select "Internet Protocol Version 6 (TCP/IPv6)" and enter the IPv6 addresses if your network uses IPv6.' },
      { title: 'Verify', body: 'Open Command Prompt and run the verification command.' }
    ]
  },
  {
    platform: 'macos',
    title: 'macOS',
    intro: 'Set DNS servers through System Settings on macOS Ventura or later.',
    steps: [
      { title: 'Open network settings', body: 'Open System Settings → Network.' },
      { title: 'Select your connection', body: 'Choose Wi-Fi or Ethernet, then click Details… (or the "i" button).' },
      { title: 'Edit DNS', body: 'Click DNS → the + button under DNS servers, and add each address from the list below.' },
      { title: 'Apply', body: 'Click OK, then Done. Connections may briefly drop while settings apply.' },
      { title: 'Verify', body: 'Open Terminal and run the verification command.' }
    ]
  },
  {
    platform: 'linux',
    title: 'Linux (systemd-resolved)',
    intro: 'Use resolvectl on distros running systemd-resolved (Ubuntu, Debian, Fedora, Arch).',
    steps: [
      { title: 'Set DNS for a link', body: 'Run resolvectl against your active link (eth0, wlan0, enp0s3…). Use ip link to find the name.' },
      { title: 'Fallback: resolv.conf', body: 'On systems without systemd-resolved, write nameservers to /etc/resolv.conf (needs sudo).' },
      { title: 'Verify', body: 'Confirm with resolvectl status or the verification command.' }
    ]
  },
  {
    platform: 'android',
    title: 'Android',
    intro: 'Change DNS per Wi-Fi network on stock Android.',
    steps: [
      { title: 'Open Wi-Fi settings', body: 'Settings → Network & internet → Wi-Fi → tap the connected network.' },
      { title: 'Modify network', body: 'Tap the pencil/edit icon, then expand Advanced.' },
      { title: 'Set static DNS', body: 'Change IP settings to "Static" and enter DNS 1 and DNS 2 from the list below.' },
      { title: 'Save', body: 'Tap Save. The network will reconnect with the new DNS.' }
    ]
  }
];

export function guideForPlatform(platform: Platform): SetupGuide {
  return GUIDES.find((g) => g.platform === platform) ?? GUIDES[0]!;
}
```

- [ ] **Step 3: Write the failing test `tests/platform.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { detectPlatform } from '../src/utils/platform';
import { GUIDES, guideForPlatform, buildCommands, buildDownload } from '../src/data/setup-guides';
import { providerById } from '../src/data/providers';

describe('platform detection', () => {
  it('detects Windows', () => {
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32')).toBe('windows');
  });
  it('detects macOS', () => {
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel')).toBe('macos');
  });
  it('detects Android', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 13; Pixel 7)', 'Linux armv8l')).toBe('android');
  });
  it('detects Linux', () => {
    expect(detectPlatform('Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64')).toBe('linux');
  });
  it('falls back to linux for unknown', () => {
    expect(detectPlatform('weird-agent', '')).toBe('linux');
  });
});

describe('setup guides', () => {
  it('covers exactly the four platforms', () => {
    expect(GUIDES.map((g) => g.platform).sort()).toEqual(['android', 'linux', 'macos', 'windows']);
  });
  it('has steps for every platform', () => {
    for (const g of GUIDES) expect(g.steps.length).toBeGreaterThanOrEqual(3);
  });
  it('builds per-OS commands', () => {
    const p = providerById('cloudflare')!;
    expect(buildCommands(p).windows.length).toBeGreaterThan(0);
    expect(buildCommands(p).android[1]).toContain('1.1.1.1');
  });
  it('builds downloads per platform', () => {
    const p = providerById('cloudflare')!;
    expect(buildDownload(p, 'linux').filename).toBe('resolv-cloudflare.conf');
    expect(buildDownload(p, 'windows').content).toContain('1.1.1.1');
    expect(buildDownload(p, 'macos').filename.endsWith('.sh')).toBe(true);
  });
  it('resolves guide by platform', () => {
    expect(guideForPlatform('macos').title).toBe('macOS');
  });
});
```

- [ ] **Step 4: Run to verify failure**

Run: `npm run test -- tests/platform.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 5: Run to verify pass**

Run: `npm run test -- tests/platform.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add setup guides data and platform detection"
```

---

### Task 9: Education content data

**Files:**
- Create: `src/data/education.ts`
- Test: `tests/education.test.ts`

**Interfaces:**
- Consumes: nothing.
- Produces: `EducationSection = { id, title, body: string[] }`, `EDUCATION: EducationSection[]`, `FaqItem = { q, a }`, `FAQS: FaqItem[]`.

- [ ] **Step 1: Write `src/data/education.ts`**

```ts
export interface EducationSection {
  id: string;
  title: string;
  body: string[];
}

export interface FaqItem {
  q: string;
  a: string;
}

export const EDUCATION: EducationSection[] = [
  {
    id: 'what-is-dns',
    title: 'What is DNS?',
    body: [
      'The Domain Name System (DNS) is the phonebook of the internet. It translates human-readable names like example.com into the numeric IP addresses computers use to route traffic.',
      'Every time your browser loads a site, your device asks a DNS resolver to look up the site\'s address. The speed of that lookup — and the accuracy of the answer — depends on which resolver you use.'
    ]
  },
  {
    id: 'why-speed',
    title: 'Why DNS speed matters',
    body: [
      'DNS lookups happen on nearly every network request, so a slow resolver adds visible latency to page loads, video calls, and gaming.',
      'A fast resolver with a nearby anycast point-of-presence can shave tens of milliseconds per lookup — which adds up across hundreds of lookups per session.'
    ]
  },
  {
    id: 'dns-vs-vpn',
    title: 'DNS vs VPN',
    body: [
      'A VPN encrypts and reroutes all your traffic through a server, hiding your IP and location from the sites you visit.',
      'DNS only translates names to addresses. A privacy-respecting DNS resolver hides your DNS queries from your ISP but does not hide the rest of your traffic. They solve different problems and can be used together.'
    ]
  },
  {
    id: 'dns-vs-isp',
    title: 'DNS vs your ISP\'s DNS',
    body: [
      'By default your ISP provides your DNS resolver. It may be slow, may log your browsing, and may block or redirect domains.',
      'A public resolver gives you a choice: faster lookups, filtering options, encrypted DNS, and a defined privacy policy.'
    ]
  },
  {
    id: 'what-is-doh',
    title: 'What is DNS over HTTPS (DoH)?',
    body: [
      'DoH sends DNS queries inside an HTTPS session, so they are encrypted and indistinguishable from ordinary web traffic.',
      'This prevents ISPs and on-path attackers from reading or tampering with your DNS lookups.'
    ]
  },
  {
    id: 'what-is-dot',
    title: 'What is DNS over TLS (DoT)?',
    body: [
      'DoT encrypts DNS queries over a dedicated TLS connection on port 853.',
      'Like DoH it protects against snooping, but DoT uses a dedicated port that is easier for networks to recognize and block.'
    ]
  },
  {
    id: 'what-is-dnssec',
    title: 'What is DNSSEC?',
    body: [
      'DNSSEC cryptographically signs DNS records so resolvers and clients can verify answers were not tampered with.',
      'It defends against DNS spoofing and cache poisoning, adding a chain of trust from the root zone down to individual domains.'
    ]
  },
  {
    id: 'myths',
    title: 'Common myths',
    body: [
      'Myth: "Faster DNS makes your whole internet faster." Reality: DNS is one part of every connection; a fast resolver helps, but bandwidth and server latency dominate.',
      'Myth: "Public DNS is always less private." Reality: many public resolvers log less than ISP resolvers and offer encryption.',
      'Myth: "I need a VPN to get a different DNS." Reality: you can change DNS on any device in minutes without a VPN.',
      'Myth: "All public DNS is the same." Reality: providers differ in logging, filtering, DNSSEC, encryption, and network reach.'
    ]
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
    q: 'Which DNS should I pick?',
    a: 'Start with the Best Overall or Fastest recommendation, then switch to Security or Family options if those matter more to you.'
  },
  {
    q: 'Should I use DoH or DoT?',
    a: 'Either is far better than plain DNS. DoH blends in with normal HTTPS traffic; DoT uses a dedicated encrypted channel. Choose whichever your OS and router support most easily.'
  },
  {
    q: 'Will changing DNS break anything?',
    a: 'Rarely. Some networks or captive portals need the provider\'s DNS to function. If you have issues, revert to "automatic" DNS.'
  },
  {
    q: 'Does DNS speed matter for gaming?',
    a: 'Yes — lower lookup latency and consistent response times mean faster matchmaking, friend connections, and fewer timeouts.'
  },
  {
    q: 'What is anycast?',
    a: 'Anycast runs the same DNS servers from many locations, so your query is answered by the nearest node. It generally lowers latency and improves reliability.'
  }
];
```

- [ ] **Step 2: Write the failing test `tests/education.test.ts`**

```ts
import { describe, it, expect } from 'vitest';
import { EDUCATION, FAQS } from '../src/data/education';

describe('education content', () => {
  it('has unique ids', () => {
    const ids = EDUCATION.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('has body text in every section', () => {
    for (const s of EDUCATION) expect(s.body.join('').length).toBeGreaterThan(20);
  });
  it('covers the required topics', () => {
    const ids = EDUCATION.map((s) => s.id);
    for (const id of ['what-is-dns', 'why-speed', 'dns-vs-vpn', 'dns-vs-isp', 'what-is-doh', 'what-is-dot', 'what-is-dnssec', 'myths']) {
      expect(ids).toContain(id);
    }
  });
  it('has a reasonable FAQ', () => {
    expect(FAQS.length).toBeGreaterThanOrEqual(6);
    for (const f of FAQS) {
      expect(f.q.length).toBeGreaterThan(5);
      expect(f.a.length).toBeGreaterThan(20);
    }
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/education.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/education.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add educational content"
```

---

### Task 10: State store

**Files:**
- Create: `src/state/store.ts`
- Test: `tests/store.test.ts`

**Interfaces:**
- Consumes: `BenchmarkRun`, `RankedResult` from `engine/types.ts`; `Platform` from `utils/platform.ts`.
- Produces: `AppState`, `getState()`, `setState(patch)`, `subscribe(fn): () => void`, `setThemePref(theme)`, `setExcludedPref(ids)`, `isExcluded(id)`, `toggleExcluded(id)`.

- [ ] **Step 1: Write `src/state/store.ts`**

```ts
import type { BenchmarkRun, RankedResult } from '../engine/types';
import type { Platform } from '../utils/platform';

export interface AppState {
  route: string;
  testing: boolean;
  progress: Record<string, number | null>;
  run: BenchmarkRun | null;
  ranked: RankedResult[] | null;
  theme: 'light' | 'dark';
  excluded: string[];
  platform: Platform;
}

const STORAGE_THEME = 'dnsbench:theme';
const STORAGE_EXCLUDED = 'dnsbench:excluded';

function readTheme(): 'light' | 'dark' {
  try {
    const v = localStorage.getItem(STORAGE_THEME);
    if (v === 'light' || v === 'dark') return v;
  } catch { /* ignore */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readExcluded(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_EXCLUDED);
    if (raw) return JSON.parse(raw) as string[];
  } catch { /* ignore */ }
  return [];
}

const state: AppState = {
  route: '',
  testing: false,
  progress: {},
  run: null,
  ranked: null,
  theme: readTheme(),
  excluded: readExcluded(),
  platform: 'linux'
};

const listeners = new Set<() => void>();

export function getState(): AppState {
  return state;
}

export function setState(patch: Partial<AppState>): void {
  Object.assign(state, patch);
  for (const fn of listeners) fn();
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setThemePref(theme: 'light' | 'dark'): void {
  try { localStorage.setItem(STORAGE_THEME, theme); } catch { /* ignore */ }
  setState({ theme });
}

export function setExcludedPref(ids: string[]): void {
  try { localStorage.setItem(STORAGE_EXCLUDED, JSON.stringify(ids)); } catch { /* ignore */ }
  setState({ excluded: ids });
}

export function isExcluded(id: string): boolean {
  return state.excluded.includes(id);
}

export function toggleExcluded(id: string): void {
  const next = state.excluded.includes(id)
    ? state.excluded.filter((x) => x !== id)
    : [...state.excluded, id];
  setExcludedPref(next);
}
```

- [ ] **Step 2: Write the failing test `tests/store.test.ts`**

```ts
import { describe, it, expect, beforeEach } from 'vitest';
import { getState, setState, subscribe, setThemePref, setExcludedPref, isExcluded, toggleExcluded } from '../src/state/store';

beforeEach(() => {
  localStorage.clear();
  setState({ theme: 'light', excluded: [], testing: false, run: null, ranked: null, progress: {}, route: '' });
});

describe('store', () => {
  it('updates state and notifies subscribers', () => {
    let calls = 0;
    const off = subscribe(() => calls++);
    setState({ testing: true });
    expect(getState().testing).toBe(true);
    expect(calls).toBe(1);
    off();
    setState({ testing: false });
    expect(calls).toBe(1);
  });

  it('persists theme preference', () => {
    setThemePref('dark');
    expect(getState().theme).toBe('dark');
    expect(localStorage.getItem('dnsbench:theme')).toBe('dark');
  });

  it('persists excluded providers', () => {
    setExcludedPref(['google']);
    expect(isExcluded('google')).toBe(true);
    toggleExcluded('google');
    expect(isExcluded('google')).toBe(false);
    toggleExcluded('quad9');
    expect(isExcluded('quad9')).toBe(true);
    expect(JSON.parse(localStorage.getItem('dnsbench:excluded')!)).toEqual(['quad9']);
  });
});
```

- [ ] **Step 3: Run to verify failure**

Run: `npm run test -- tests/store.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 4: Run to verify pass**

Run: `npm run test -- tests/store.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: add state store with preference persistence"
```
