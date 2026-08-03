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
    expect(formatMs(null)).toBe('n/a');
  });

  it('formats reliability and score', () => {
    expect(formatReliability(99.6)).toBe('100%');
    expect(formatReliability(null)).toBe('n/a');
    expect(formatScore(87.4)).toBe('87');
  });
});
