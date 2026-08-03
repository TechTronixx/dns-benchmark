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
