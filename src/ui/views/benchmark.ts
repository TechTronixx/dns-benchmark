import { el } from '../dom';
import { PROVIDERS } from '../../data/providers';
import { getState } from '../../state/store';
import { runFullBenchmark } from '../../state/runner';
import { navigate } from '../router';
import { expander } from '../components/expander';
import { toggleExcluded } from '../../state/store';
import { progressBar } from '../components/progress';
import { icon } from '../components/icon';
import { statRow } from '../components/stat-row';
import type { StatCell } from '../components/stat-row';
import { formatMs } from '../../utils/format';

function providerSelect(): HTMLElement {
  const excluded = getState().excluded;
  const list = el('ul', { class: 'provider-check-list' });
  for (const p of PROVIDERS) {
    const item = el('li', { class: 'provider-check' });
    const label = el('label', {});
    const cb = el('input', { type: 'checkbox', checked: excluded.includes(p.id) ? 'checked' : '' });
    cb.addEventListener('change', () => toggleExcluded(p.id));
    label.appendChild(cb);
    label.appendChild(el('span', {}, [p.name]));
    if (p.doh === null) label.appendChild(el('span', { class: 'badge badge-static' }, ['static']));
    item.appendChild(label);
    list.appendChild(item);
  }
  return list;
}

function providerStrip(): HTMLElement {
  const state = getState();
  const latencies = new Map((state.run?.results ?? []).map((r) => [r.providerId, r.avgLatencyMs]));
  const order =
    state.ranked && state.ranked.length > 0
      ? [...state.ranked]
          .sort((a, b) => (a.result.avgLatencyMs ?? Infinity) - (b.result.avgLatencyMs ?? Infinity))
          .map((r) => r.provider)
      : PROVIDERS.filter((p) => !state.excluded.includes(p.id));
  const list = el('ul', { class: 'provider-strip', 'aria-label': 'Providers in this benchmark' });
  for (const p of order) {
    const ms = latencies.get(p.id) ?? null;
    const row = el('li', { class: 'strip-row' });
    row.appendChild(el('span', { class: 'strip-prompt', 'aria-hidden': 'true' }, ['$']));
    row.appendChild(el('span', { class: 'strip-name' }, [p.name]));
    if (p.doh === null) row.appendChild(el('span', { class: 'badge badge-static' }, ['static']));
    row.appendChild(el('span', { class: 'strip-ms num' }, [ms === null ? '-- ms' : formatMs(ms)]));
    list.appendChild(row);
  }
  return list;
}

export function benchmarkView(): HTMLElement {
  const root = el('div', { class: 'view benchmark-view' });

  const hero = el('section', { class: 'hero' }, [
    el('p', { class: 'eyebrow' }, ['Public DNS benchmark']),
    el('h1', {}, ['Find the fastest DNS for your location']),
    el(
      'p',
      { class: 'hero-sub' },
      [
        'Measures encrypted DNS-over-HTTPS round-trips to public resolvers, right from your browser. Nothing is sent to a server and no data is collected.'
      ]
    )
  ]);

  const live = el('div', { class: 'visually-hidden', 'aria-live': 'polite' });
  const status = el('div', { class: 'run-status' });
  const progress = progressBar(() => {
    const state = getState();
    const done = Object.keys(state.progress).length;
    const total = PROVIDERS.filter((p) => !state.excluded.includes(p.id) && p.doh).length;
    return { current: done, total, label: 'Benchmarking' };
  });

  const runBtn = el('button', { type: 'button', class: 'btn btn-primary btn-lg' }, [icon('play'), 'Run benchmark']);
  runBtn.addEventListener('click', async () => {
    runBtn.disabled = true;
    status.textContent = 'Testing encrypted DNS endpoints\u2026';
    live.textContent = 'Benchmark started';
    try {
      await runFullBenchmark();
      status.textContent = 'Done.';
      live.textContent = 'Benchmark complete';
      navigate('#/dashboard');
    } catch {
      status.textContent = 'Benchmark failed.';
      live.textContent = 'Benchmark failed';
    } finally {
      runBtn.disabled = false;
    }
  });

  const runBar = el('div', { class: 'run-bar' }, [
    el('span', { class: 'run-prompt', 'aria-hidden': 'true' }, ['$']),
    runBtn,
    status,
    live,
    progress
  ]);

  const controls = el('section', { class: 'controls' }, [
    runBar,
    expander(`Choose providers (${PROVIDERS.length})`, providerSelect, { summaryClass: 'providers-summary' })
  ]);

  const howItWorks = expander('How this works', () => {
    const box = el('div', { class: 'prose' });
    for (const text of [
      'Browsers cannot send raw DNS-over-UDP or DNS-over-TLS packets, so this tool measures the round-trip time of an encrypted DoH query to each provider\u2019s server.',
      'Each provider is probed 8 times after a warm-up request, with up to 5 probes running concurrently. A 4-second timeout marks an unreachable provider.',
      'Providers without a DoH endpoint are marked "static" and are not live-tested; they are shown for reference only.',
      'The overall score weighs latency 40%, reliability 25%, privacy 15%, security 15%, and global availability 5%.'
    ]) {
      box.appendChild(el('p', {}, [text]));
    }
    return box;
  });

  const privacy = expander('Privacy', () => {
    const box = el('div', { class: 'prose' });
    box.appendChild(
      el('p', {}, [
        'No personal information is collected. No IP addresses are stored, no analytics or tracking scripts run, and there is no backend server. Your preferences and past results are kept only in your browser\u2019s localStorage.'
      ])
    );
    return box;
  });

  const stats: StatCell[] = [
    { icon: 'server', value: PROVIDERS.length, format: ' providers', label: 'tested from your location' },
    { icon: 'clock', value: 30, format: ' s', label: 'average run time' },
    { icon: 'shield', value: 100, format: '%', label: 'runs in your browser' }
  ];

  root.appendChild(hero);
  root.appendChild(runBar);
  root.appendChild(providerStrip());
  root.appendChild(statRow(stats));
  root.appendChild(controls);
  root.appendChild(howItWorks);
  root.appendChild(privacy);
  return root;
}
