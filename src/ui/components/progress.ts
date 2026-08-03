import { el } from '../dom';

export interface ProgressState {
  current: number;
  total: number;
  label: string;
}

export function progressBar(getState: () => ProgressState): HTMLElement {
  const live = el('div', { class: 'visually-hidden', 'aria-live': 'polite' });
  const fill = el('div', { class: 'progress-fill' });
  const track = el('div', { class: 'progress-track' }, [fill]);
  const label = el('div', { class: 'progress-label' });
  const root = el('div', { class: 'progress' }, [live, track, label]);

  const update = () => {
    const s = getState();
    const pct = s.total <= 0 ? 0 : Math.round((s.current / s.total) * 100);
    fill.style.transform = `scaleX(${pct / 100})`;
    live.textContent = `${s.label}: ${s.current} of ${s.total} providers tested`;
    label.textContent = `${s.label} (${s.current}/${s.total})`;
  };

  update();
  return root;
}
