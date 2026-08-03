import { el } from '../dom';

let tooltipEl: HTMLElement | null = null;

export function tooltip(host: HTMLElement, label: string | (() => string)): void {
  const show = () => {
    const text = typeof label === 'function' ? label() : label;
    if (!text) return;
    if (!tooltipEl || !tooltipEl.isConnected) {
      tooltipEl = el('div', { class: 'tooltip', role: 'tooltip' });
      document.body.appendChild(tooltipEl);
    }
    tooltipEl.textContent = text;
    tooltipEl.classList.add('visible');
    const rect = host.getBoundingClientRect();
    const tw = tooltipEl.offsetWidth;
    const th = tooltipEl.offsetHeight;
    const left = Math.max(8, Math.min(rect.left + rect.width / 2 - tw / 2, window.innerWidth - tw - 8));
    const top = rect.top - th - 8;
    tooltipEl.style.left = `${left}px`;
    tooltipEl.style.top = `${top >= 8 ? top : rect.bottom + 8}px`;
  };
  const hide = () => {
    tooltipEl?.classList.remove('visible');
  };
  host.addEventListener('pointerenter', show);
  host.addEventListener('pointerleave', hide);
  host.addEventListener('focus', show);
  host.addEventListener('blur', hide);
  host.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') hide();
  });
}
