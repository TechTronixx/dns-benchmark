import { getState, setThemePref } from '../../state/store';
import { el } from '../dom';
import { icon } from './icon';
import { tooltip } from './tooltip';

export function themeToggle(): HTMLElement {
  const btn = el('button', { type: 'button', class: 'theme-toggle', 'aria-label': 'Toggle dark mode' });
  const sync = () => {
    const theme = getState().theme;
    const isDark = theme === 'dark';
    btn.replaceChildren(icon(isDark ? 'sun' : 'moon'));
    btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  };
  sync();
  btn.addEventListener('click', () => {
    setThemePref(getState().theme === 'dark' ? 'light' : 'dark');
  });
  tooltip(btn, () => (getState().theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'));
  return btn;
}

export function applyTheme(theme: 'light' | 'dark'): void {
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--theme-color').trim() || (theme === 'dark' ? '#09090b' : '#f6f7f8'));
}
