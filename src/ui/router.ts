import { getState, setState } from '../state/store';
import { clear } from './dom';

type ViewFn = () => HTMLElement;

export interface Route {
  path: string;
  view: ViewFn;
  title: string;
}

function parseHash(): string {
  const raw = window.location.hash.replace(/^#/, '');
  return raw.split('?')[0] ?? '/';
}

export function createRouter(root: HTMLElement, routes: Route[], nav: HTMLElement): void {
  const render = () => {
    const path = parseHash();
    const route = routes.find((r) => {
      if (r.path === '/') return path === '/' || path === '';
      return path.startsWith(r.path);
    }) ?? routes[0]!;
    setState({ route: path });
    document.title = `${route.title} | DNS Benchmark`;
    nav.querySelectorAll('a[href^="#"]').forEach((a) => {
      const href = a.getAttribute('href');
      const isRoot = href === '#/';
      const isActive = isRoot ? path === '/' || path === '' : path.startsWith(href!.replace('#', ''));
      if (isActive) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    clear(root);
    root.appendChild(route.view());
    window.scrollTo(0, 0);
  };

  window.addEventListener('hashchange', render);
  nav.addEventListener('click', (e) => {
    const target = (e.target as HTMLElement).closest('a[href^="#"]');
    if (target) {
      const href = target.getAttribute('href');
      if (href && href !== window.location.hash) {
        render();
      }
    }
  });
  render();
}

export function navigate(path: string): void {
  window.location.hash = path;
}

export function activePath(): string {
  return parseHash();
}
