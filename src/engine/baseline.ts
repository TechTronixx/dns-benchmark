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
