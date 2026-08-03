import type { BenchmarkRun, RankedResult, Recommendation } from '../engine/types';
import type { Platform } from '../utils/platform';

export interface AppState {
  route: string;
  testing: boolean;
  progress: Record<string, number | null>;
  run: BenchmarkRun | null;
  ranked: RankedResult[] | null;
  recommendations: Recommendation[] | null;
  theme: 'light' | 'dark';
  excluded: string[];
  platform: Platform;
}

const STORAGE_THEME = 'dnsbench:theme';
const STORAGE_EXCLUDED = 'dnsbench:excluded';
const DEFAULT_EXCLUDED = ['lumen'];

function readTheme(): 'light' | 'dark' {
  try {
    const v = localStorage.getItem(STORAGE_THEME);
    if (v === 'light' || v === 'dark') return v;
  } catch { /* ignore */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function readExcluded(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_EXCLUDED);
    if (raw) return JSON.parse(raw) as string[];
  } catch { /* ignore */ }
  return [...DEFAULT_EXCLUDED];
}

const state: AppState = {
  route: '',
  testing: false,
  progress: {},
  run: null,
  ranked: null,
  recommendations: null,
  theme: readTheme(),
  excluded: readExcluded(),
  platform: 'linux'
};

const listeners = new Set<() => void>();

export function getState(): AppState {
  return state;
}

export function setState(patch: Partial<AppState>): void {
  Object.assign(state, patch);
  for (const fn of listeners) fn();
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setThemePref(theme: 'light' | 'dark'): void {
  try { localStorage.setItem(STORAGE_THEME, theme); } catch { /* ignore */ }
  setState({ theme });
}

export function setExcludedPref(ids: string[]): void {
  try { localStorage.setItem(STORAGE_EXCLUDED, JSON.stringify(ids)); } catch { /* ignore */ }
  setState({ excluded: ids });
}

export function isExcluded(id: string): boolean {
  return state.excluded.includes(id);
}

export function toggleExcluded(id: string): void {
  const next = state.excluded.includes(id)
    ? state.excluded.filter((x) => x !== id)
    : [...state.excluded, id];
  setExcludedPref(next);
}
