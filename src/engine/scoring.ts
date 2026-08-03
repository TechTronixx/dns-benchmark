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
