import { runBenchmark, DEFAULT_OPTIONS } from '../engine/probe';
import { estimateCurrentDnsLatency } from '../engine/baseline';
import { bestLatencyMs, rankResults, buildRun } from '../engine/scoring';
import { generateRecommendations } from '../engine/recommendations';
import { PROVIDERS } from '../data/providers';
import { getState, setState } from '../state/store';
import type { BenchmarkRun, RankedResult, Recommendation } from '../engine/types';

export interface BenchmarkOutput {
  run: BenchmarkRun;
  ranked: RankedResult[];
  recommendations: Recommendation[];
}

export async function runFullBenchmark(onProviderDone?: () => void): Promise<BenchmarkOutput> {
  const excluded = getState().excluded;
  const active = PROVIDERS.filter((p) => !excluded.includes(p.id));

  setState({ testing: true, progress: {} });

  const startedAt = Date.now();
  const results = await runBenchmark(active, DEFAULT_OPTIONS, (providerId, ms) => {
    setState({ progress: { ...getState().progress, [providerId]: ms } });
    onProviderDone?.();
  });

  const currentDnsLatencyMs = await estimateCurrentDnsLatency(3);

  const run: BenchmarkRun = {
    ...buildRun(results, currentDnsLatencyMs),
    startedAt,
    durationMs: Date.now() - startedAt,
    bestLatencyMs: bestLatencyMs(results)
  };

  const ranked = rankResults(active, results, run.bestLatencyMs);
  const recommendations = generateRecommendations(ranked);

  setState({ testing: false, progress: {}, run, ranked, recommendations });
  return { run, ranked, recommendations };
}
