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
    expect(jitter([2, 4, 6])).toBeCloseTo(4 / 3, 5);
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
