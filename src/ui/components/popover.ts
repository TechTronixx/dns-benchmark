import { el, clear } from '../dom';
import { icon } from './icon';
import { tooltip } from './tooltip';

export interface PopoverContent {
  title: string;
  rows: Array<{ label: string; value: string }>;
}

export function detailPopover(host: HTMLElement, getContent: () => PopoverContent): void {
  const pop = el('div', { class: 'popover', role: 'dialog', 'aria-label': 'Provider details' });
  const close = () => pop.remove();

  const render = () => {
    const c = getContent();
    clear(pop);
    const closeBtn = el('button', { type: 'button', class: 'popover-close', 'aria-label': 'Close' }, [icon('close')]);
    tooltip(closeBtn, 'Close');
    pop.appendChild(
      el('div', { class: 'popover-header' }, [
        el('h3', {}, [c.title]),
        closeBtn
      ])
    );
    const table = el('dl', { class: 'popover-rows' });
    for (const row of c.rows) {
      table.appendChild(el('dt', {}, [row.label]));
      table.appendChild(el('dd', {}, [row.value]));
    }
    pop.appendChild(table);
    pop.querySelector('.popover-close')!.addEventListener('click', close);
  };

  render();
  document.body.appendChild(pop);
  const rect = host.getBoundingClientRect();
  pop.style.top = `${Math.min(rect.bottom + 8, window.innerHeight - 200)}px`;
  pop.style.left = `${Math.max(8, Math.min(rect.left, window.innerWidth - 320))}px`;

  const onDocClick = (e: MouseEvent) => {
    if (!pop.contains(e.target as Node) && !host.contains(e.target as Node)) close();
  };
  const onEsc = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close();
  };
  setTimeout(() => document.addEventListener('click', onDocClick), 0);
  document.addEventListener('keydown', onEsc);
  pop.addEventListener(
    'remove',
    () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onEsc);
    },
    { once: true }
  );
}
