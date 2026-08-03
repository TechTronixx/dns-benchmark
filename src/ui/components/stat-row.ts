import { el } from '../dom';
import { icon } from './icon';
import type { IconName } from './icon';

export interface StatCell {
  icon: IconName;
  value: number;
  format: string;
  label: string;
}

function countUp(node: HTMLElement, to: number): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) {
    node.textContent = String(to);
    return;
  }
  const start = performance.now();
  const dur = 700;
  const tick = (now: number) => {
    const t = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - t, 3);
    node.textContent = String(Math.round(to * eased));
    if (t < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

export function statRow(cells: StatCell[]): HTMLElement {
  const root = el('div', { class: 'stat-row', role: 'list' });
  for (const c of cells) {
    const value = el('span', { class: 'stat-value num' }, ['0']);
    const cell = el('div', { class: 'stat-cell', role: 'listitem' }, [
      el('span', { class: 'stat-icon' }, [icon(c.icon)]),
      el('div', { class: 'stat-main' }, [value, el('span', { class: 'stat-format' }, [c.format])]),
      el('span', { class: 'stat-label' }, [c.label])
    ]);
    root.appendChild(cell);
    countUp(value, c.value);
  }
  return root;
}
