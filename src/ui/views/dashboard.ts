import { el } from '../dom';
import { getState } from '../../state/store';
import { navigate } from '../router';
import { barChart } from '../components/bar-chart';
import { lineChart } from '../components/line-chart';
import { rankingTable } from '../components/ranking-table';
import { featureCompare } from '../components/feature-compare';
import { expander } from '../components/expander';
import { detailPopover } from '../components/popover';
import { formatMs, formatReliability, formatScore } from '../../utils/format';
import { copyText } from '../../utils/download';
import { icon } from '../components/icon';
import { tooltip } from '../components/tooltip';
import type { BenchmarkRun, RankedResult, Recommendation } from '../../engine/types';

function fastestCard(ranked: RankedResult[]): HTMLElement | null {
  const best = [...ranked]
    .filter((r) => !r.result.staticOnly && r.result.reachable && r.result.avgLatencyMs !== null)
    .sort((a, b) => (a.result.avgLatencyMs ?? Infinity) - (b.result.avgLatencyMs ?? Infinity))[0];
  if (!best) return null;
  const btn = el(
    'button',
    { type: 'button', class: 'hero-card', 'data-provider': best.provider.id },
    [
      el('span', { class: 'hero-kicker' }, [icon('bolt'), 'Fastest for your location']),
      el('span', { class: 'hero-name' }, [best.provider.name]),
      el('span', { class: 'hero-latency' }, [formatMs(best.result.avgLatencyMs)]),
      el('span', { class: 'hero-sub' }, ['encrypted DNS query round-trip (ms)'])
    ]
  );
  btn.addEventListener('click', () => {
    detailPopover(btn, () => ({
      title: best.provider.name,
      rows: [
        { label: 'Company', value: best.provider.company },
        { label: 'Avg latency', value: formatMs(best.result.avgLatencyMs) },
        { label: 'Reliability', value: formatReliability(best.result.reliability) },
        { label: 'Overall score', value: formatScore(best.overallScore) },
        { label: 'DoH', value: best.provider.doh ?? 'No' },
        { label: 'Logging', value: best.provider.loggingPolicy }
      ]
    }));
  });
  tooltip(btn, 'View details');
  return btn;
}

function recommendationCards(recs: Recommendation[]): HTMLElement {
  const grid = el('div', { class: 'rec-grid' });
  for (const rec of recs) {
    const card = el('article', { class: 'rec-card' }, [
      el('h3', {}, [rec.title]),
      el('div', { class: 'rec-provider' }, [rec.providerName]),
      el('p', { class: 'rec-why' }, [rec.why])
    ]);
    if (rec.strengths.length > 0) {
      const ul = el('ul', { class: 'rec-list' });
      for (const s of rec.strengths) ul.appendChild(el('li', {}, [s]));
      card.appendChild(ul);
    }
    grid.appendChild(card);
  }
  return grid;
}

function resultsSummary(ranked: RankedResult[], run: BenchmarkRun, recommendations: Recommendation[] | null): string {
  const lines: string[] = [];
  lines.push('DNS Benchmark — Results');
  lines.push('=======================');
  lines.push('');
  lines.push(`Completed in ${formatMs(run.durationMs)} · your current DNS ≈ ${formatMs(run.currentDnsLatencyMs)}`);
  lines.push('');

  const fastest = [...ranked]
    .filter((r) => !r.result.staticOnly && r.result.reachable && r.result.avgLatencyMs !== null)
    .sort((a, b) => (a.result.avgLatencyMs ?? Infinity) - (b.result.avgLatencyMs ?? Infinity))[0];
  if (fastest) {
    lines.push(`Fastest for your location: ${fastest.provider.name} — ${formatMs(fastest.result.avgLatencyMs)}`);
    lines.push('');
  }

  lines.push('Ranking');
  lines.push('-------');
  const rows = ranked.map((r) => ({
    name: r.provider.name,
    latency: formatMs(r.result.avgLatencyMs),
    reliability: formatReliability(r.result.reliability),
    score: formatScore(r.overallScore),
    band: r.band
  }));
  const nameW = Math.max(8, ...rows.map((r) => r.name.length)) + 2;
  const latW = Math.max(7, ...rows.map((r) => r.latency.length)) + 2;
  const relW = Math.max(11, ...rows.map((r) => r.reliability.length)) + 2;
  const headerRow = `#  ${'Provider'.padEnd(nameW)}${'Latency'.padEnd(latW)}${'Reliability'.padEnd(relW)}Score  Band`;
  lines.push(headerRow);
  lines.push('-'.repeat(headerRow.length));
  rows.forEach((r, i) => {
    lines.push(
      `${String(i + 1).padStart(2)}  ${r.name.padEnd(nameW)}${r.latency.padEnd(latW)}${r.reliability.padEnd(relW)}${r.score.padStart(5)}  ${r.band}`
    );
  });
  lines.push('');

  if (recommendations && recommendations.length > 0) {
    lines.push('Recommendations');
    lines.push('--------------');
    const titleW = Math.max(...recommendations.map((r) => r.title.length)) + 2;
    for (const rec of recommendations) {
      lines.push(`${rec.title.padEnd(titleW)}: ${rec.providerName} — ${rec.why}`);
    }
    lines.push('');
  }

  lines.push('Generated with DNS Benchmark — https://github.com/TechTronixx/dns-benchmark');
  return lines.join('\n');
}

function copyPanel(ranked: RankedResult[], run: BenchmarkRun, recommendations: Recommendation[] | null): HTMLElement {
  const copyLabel = el('span', {}, ['Copy results']);
  const out = el('div', { class: 'copy-panel' }, [
    el('p', {}, ['Copy a clean, formatted summary of your results to share or paste anywhere.']),
    el('div', { class: 'btn-row' }, [
      el(
        'button',
        { type: 'button', class: 'btn btn-primary', 'data-copy': 'results' },
        [icon('copy'), copyLabel]
      )
    ])
  ]);
  out.querySelector('button[data-copy="results"]')!.addEventListener('click', async () => {
    const ok = await copyText(resultsSummary(ranked, run, recommendations));
    copyLabel.textContent = ok ? 'Copied' : 'Failed';
    setTimeout(() => (copyLabel.textContent = 'Copy results'), 1500);
  });
  return out;
}

function historyChart(ranked: RankedResult[]): HTMLElement {
  const top = ranked
    .filter((r) => r.result.samples.length > 0)
    .slice(0, 5);
  if (top.length === 0) return el('p', {}, ['No latency samples recorded.']);
  const colors = ['#00e187', '#38bdf8', '#a78bfa', '#fbbf24', '#fb7185'];
  const series = top.map((r, i) => ({
    providerId: r.provider.id,
    label: r.provider.name,
    values: r.result.samples,
    color: colors[i % colors.length]!
  }));
  const wrap = el('div', { class: 'chart-wrap' });
  wrap.appendChild(lineChart(series, { ariaLabel: 'Per-probe latency over time for the top 5 providers' }));
  const legend = el('div', { class: 'legend' });
  for (const s of series) {
    legend.appendChild(
      el('span', { class: 'legend-item' }, [el('span', { class: 'legend-dot', style: `background:${s.color}` }), s.label])
    );
  }
  wrap.appendChild(legend);
  return wrap;
}

export function dashboardView(): HTMLElement {
  const root = el('div', { class: 'view dashboard-view' });
  const { run, ranked, recommendations } = getState();
  if (!run || !ranked) {
    root.appendChild(
      el('div', { class: 'empty-state' }, [
        el('h2', {}, ['No benchmark results yet']),
        el('button', { type: 'button', class: 'btn btn-primary', 'data-go': 'bench' }, [icon('play'), 'Run a benchmark'])
      ])
    );
    root.querySelector('button[data-go="bench"]')!.addEventListener('click', () => navigate('#/'));
    return root;
  }

  const hero = fastestCard(ranked);
  if (hero) root.appendChild(hero);

  const runInfo = el('p', { class: 'run-info' }, [
    `Completed in ${formatMs(run.durationMs)} · your current DNS ≈ ${formatMs(run.currentDnsLatencyMs)}`
  ]);
  root.appendChild(runInfo);

  const bars = barChart(
    ranked.map((r) => ({
      label: r.provider.name,
      value: r.result.avgLatencyMs ?? 0,
      band: r.band,
      detail: r.result.avgLatencyMs !== null ? formatMs(r.result.avgLatencyMs) : 'n/a'
    })),
    { ariaLabel: 'Average latency by provider, fastest to slowest' }
  );
  root.appendChild(el('div', { class: 'chart-wrap' }, [bars]));

  if (recommendations && recommendations.length > 0) {
    root.appendChild(
      expander('Recommendations', () => recommendationCards(recommendations), { open: true })
    );
  }

  root.appendChild(
    expander('Latency over time', () => historyChart(ranked))
  );

  root.appendChild(
    expander('Full ranking', () => rankingTable(ranked))
  );

  root.appendChild(
    expander('Feature comparison', () => featureCompare(ranked))
  );

  root.appendChild(expander('Copy results', () => copyPanel(ranked, run, recommendations)));

  return root;
}
