import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/print.css';

import { getState, setState, subscribe } from './state/store';
import { detectPlatform } from './utils/platform';
import { createRouter } from './ui/router';
import { benchmarkView } from './ui/views/benchmark';
import { dashboardView } from './ui/views/dashboard';
import { guidesView } from './ui/views/guides';
import { learnView } from './ui/views/learn';
import { applyTheme, themeToggle } from './ui/components/theme-toggle';
import { icon } from './ui/components/icon';
import { el } from './ui/dom';

function nav(): HTMLElement {
  const brand = el(
    'a',
    { class: 'brand', href: '#/', 'aria-label': 'DNS Benchmark home' },
    [el('span', { class: 'brand-mark' }, [icon('cpu')]), 'DNSBench']
  );
  const links = el('nav', { class: 'nav-links', 'aria-label': 'Main navigation' }, [
    el('a', { href: '#/' }, ['Benchmark']),
    el('a', { href: '#/dashboard' }, ['Results']),
    el('a', { href: '#/guides' }, ['Setup guides']),
    el('a', { href: '#/learn' }, ['Learn'])
  ]);
  const right = el('div', { class: 'nav-right' }, [themeToggle()]);
  const header = el('header', { class: 'site-header' }, [brand, links, right]);
  return header;
}

const GITHUB_URL = 'https://github.com/TechTronixx/dns-benchmark';

function footer(): HTMLElement {
  const year = new Date().getFullYear();
  const brand = el('div', { class: 'footer-brand' }, [
    el('span', { class: 'brand-mark' }, [icon('cpu')]),
    'DNSBench'
  ]);
  const links = el('nav', { class: 'footer-links', 'aria-label': 'Footer' }, [
    el('div', { class: 'footer-col' }, [
      el('h4', { class: 'footer-col-title' }, ['Product']),
      el('a', { href: '#/' }, ['Benchmark']),
      el('a', { href: '#/dashboard' }, ['Results']),
      el('a', { href: '#/guides' }, ['Setup guides']),
      el('a', { href: '#/learn' }, ['Learn'])
    ]),
    el('div', { class: 'footer-col' }, [
      el('h4', { class: 'footer-col-title' }, ['Project']),
      el('a', { href: GITHUB_URL, target: '_blank', rel: 'noopener noreferrer' }, ['Source code']),
      el('a', { href: `${GITHUB_URL}/blob/main/README.md`, target: '_blank', rel: 'noopener noreferrer' }, ['README']),
      el('a', { href: `${GITHUB_URL}/blob/main/LICENSE`, target: '_blank', rel: 'noopener noreferrer' }, ['License'])
    ])
  ]);
  const git = el('a', { class: 'footer-git', href: GITHUB_URL, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Source on GitHub' }, [
    el('span', { class: 'footer-git-icon' }, [icon('git')]),
    el('span', { class: 'footer-git-label' }, ['Star on GitHub'])
  ]);
  return el('footer', { class: 'site-footer' }, [
    el('div', { class: 'footer-inner' }, [
      el('div', { class: 'footer-top' }, [brand, git]),
      el('div', { class: 'footer-mid' }, [links]),
      el('p', { class: 'footer-note' }, [
        'Runs entirely in your browser. No data collected, no cookies, no tracking.'
      ]),
      el('p', { class: 'footer-meta' }, [
        `© ${year} DNSBench · MIT License · Built with TypeScript, Vite & Bun`
      ])
    ])
  ]);
}

const routes = [
  { path: '/', view: benchmarkView, title: 'Benchmark' },
  { path: '/dashboard', view: dashboardView, title: 'Results' },
  { path: '/guides', view: guidesView, title: 'Setup guides' },
  { path: '/learn', view: learnView, title: 'Learn' }
];

const app = document.getElementById('app')!;
const header = nav();
document.body.prepend(header);
document.body.appendChild(footer());

setState({ platform: detectPlatform() });
applyTheme(getState().theme);
subscribe(() => applyTheme(getState().theme));

createRouter(app, routes, header);
