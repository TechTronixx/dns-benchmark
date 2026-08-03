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
