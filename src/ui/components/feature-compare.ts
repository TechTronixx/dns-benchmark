import type { RankedResult } from '../../engine/types';
import { el } from '../dom';
import { icon } from './icon';

function cell(v: string, ok: boolean | null): HTMLElement {
  if (ok === null) return el('td', {}, [v]);
  const cls = ok ? 'fc-yes' : 'fc-no';
  return el('td', { title: v }, [el('span', { class: cls }, [icon(ok ? 'check' : 'close')])]);
}

function yesNo(v: boolean): string {
  return v ? 'Yes' : 'No';
}

export function featureCompare(ranked: RankedResult[]): HTMLElement {
  const wrap = el('div', { class: 'table-scroll' });
  const table = el('table', { class: 'feature-compare' });
  const thead = el('thead', {}, [
    el('tr', {}, [
      el('th', { scope: 'col' }, ['Feature']),
      ...ranked.map((r) => el('th', { scope: 'col' }, [r.provider.name]))
    ])
  ]);
  const tbody = el('tbody');

  const rows: Array<{ label: string; value: (r: RankedResult) => [string, boolean | null] }> = [
    { label: 'DoH', value: (r) => [r.provider.doh ? 'Yes' : 'No', !!r.provider.doh] },
    { label: 'DoT', value: (r) => [r.provider.dot ? 'Yes' : 'No', !!r.provider.dot] },
    { label: 'DNSSEC', value: (r) => [yesNo(r.provider.dnssec), r.provider.dnssec] },
    { label: 'Malware blocking', value: (r) => [yesNo(r.provider.malwareBlocking), r.provider.malwareBlocking] },
    { label: 'Ad blocking', value: (r) => [yesNo(r.provider.adBlocking), r.provider.adBlocking] },
    { label: 'Family filtering', value: (r) => [yesNo(r.provider.familyFiltering), r.provider.familyFiltering] },
    { label: 'IPv6', value: (r) => [yesNo(r.provider.ipv6.length > 0), r.provider.ipv6.length > 0] },
    { label: 'Anycast', value: (r) => [yesNo(r.provider.anycast), r.provider.anycast] },
    { label: 'Logging', value: (r) => [r.provider.loggingPolicy, null] },
    { label: 'Country', value: (r) => [r.provider.country, null] }
  ];

  for (const rowDef of rows) {
    const tr = el('tr', {}, [
      el('th', { scope: 'row' }, [rowDef.label]),
      ...ranked.map((r) => {
        const [v, ok] = rowDef.value(r);
        return cell(v, ok);
      })
    ]);
    tbody.appendChild(tr);
  }
  table.appendChild(thead);
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}
