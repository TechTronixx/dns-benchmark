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
    const results = [result('fast', 10), result('slow', 10)];
    const ranked = rankResults(providers, results, 10);
    expect(ranked[0]!.provider.id).toBe('slow');
    expect(ranked[1]!.provider.id).toBe('fast');
  });

  it('counts features', () => {
    expect(featuresCount(provider('a', { ipv6: ['::1'], dot: 'dot.x', dnssec: true, anycast: true, ecs: true }))).toBe(6);
  });
});
