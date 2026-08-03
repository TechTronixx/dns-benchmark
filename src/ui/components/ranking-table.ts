import type { RankedResult } from '../../engine/types';
import { formatMs, formatReliability, formatScore } from '../../utils/format';
import { el } from '../dom';
import { detailPopover } from './popover';

export function rankingTable(ranked: RankedResult[], onToggleExcluded?: (id: string) => void): HTMLElement {
  const wrap = el('div', { class: 'table-scroll' });
  const table = el('table', { class: 'ranking-table' });
  const thead = el('thead', {}, [
    el('tr', {}, [
      el('th', { scope: 'col' }, ['#']),
      el('th', { scope: 'col' }, ['Provider']),
      el('th', { scope: 'col' }, ['Avg latency']),
      el('th', { scope: 'col' }, ['Reliability']),
      el('th', { scope: 'col' }, ['Score']),
      el('th', { scope: 'col' }, ['Band'])
    ])
  ]);
  const tbody = el('tbody');
  ranked.forEach((r, i) => {
    const row = el('tr', { class: `band-${r.band}` });
    row.appendChild(el('td', {}, [String(i + 1)]));
    const nameCell = el('td', {});
    const nameBtn = el(
      'button',
      { type: 'button', class: 'link-button', 'data-provider': r.provider.id },
      [r.provider.name]
    );
    nameBtn.addEventListener('click', () => {
      detailPopover(nameBtn, () => ({
        title: r.provider.name,
        rows: [
          { label: 'Company', value: r.provider.company },
          { label: 'Country / jurisdiction', value: `${r.provider.country} (${r.provider.jurisdiction})` },
          { label: 'Avg latency', value: formatMs(r.result.avgLatencyMs) },
          { label: 'Reliability', value: formatReliability(r.result.reliability) },
          { label: 'Overall score', value: formatScore(r.overallScore) },
          { label: 'DoH', value: r.provider.doh ?? 'No' },
          { label: 'DoT', value: r.provider.dot ?? 'No' },
          { label: 'Logging', value: r.provider.loggingPolicy },
          { label: 'DNSSEC', value: r.provider.dnssec ? 'Yes' : 'No' },
          { label: 'Malware blocking', value: r.provider.malwareBlocking ? 'Yes' : 'No' },
          { label: 'Notes', value: r.provider.notes }
        ]
      }));
    });
    nameCell.appendChild(nameBtn);
    row.appendChild(nameCell);
    row.appendChild(el('td', {}, [formatMs(r.result.avgLatencyMs)]));
    row.appendChild(el('td', {}, [formatReliability(r.result.reliability)]));
    row.appendChild(el('td', {}, [formatScore(r.overallScore)]));
    const bandCell = el('td', {});
    bandCell.appendChild(el('span', { class: `badge badge-${r.band}` }, [r.band]));
    if (r.result.staticOnly) {
      bandCell.appendChild(el('span', { class: 'badge badge-static', title: 'No DoH endpoint; static estimate' }, ['static']));
    }
    row.appendChild(bandCell);
    if (onToggleExcluded) {
      const actionCell = el('td', {});
      const btn = el('button', { type: 'button', class: 'exclude-btn' }, ['Exclude']);
      btn.addEventListener('click', () => onToggleExcluded(r.provider.id));
      actionCell.appendChild(btn);
      row.appendChild(actionCell);
    }
    tbody.appendChild(row);
  });
  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}
