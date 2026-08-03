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
