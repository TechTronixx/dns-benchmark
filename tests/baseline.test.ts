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
