import { svgEl } from '../dom';

export interface BarItem {
  label: string;
  value: number;
  band: 'green' | 'yellow' | 'red' | 'none';
  detail?: string;
}

export function barChart(items: BarItem[], opts: { width?: number; height?: number; ariaLabel?: string } = {}): SVGSVGElement {
  const width = opts.width ?? 560;
  const height = opts.height ?? 12 + items.length * 34;
  const barHeight = 18;
  const max = Math.max(1, ...items.map((i) => i.value));
  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    width: String(width),
    height: String(height),
    role: 'img',
    'aria-label': opts.ariaLabel ?? 'DNS latency comparison',
    class: 'chart chart-bars'
  });
  items.forEach((item, idx) => {
    const y = 8 + idx * 34;
    const barWidth = (item.value / max) * (width - 220);
    svg.appendChild(
      svgEl('text', {
        x: '0',
        y: String(y + 13),
        class: 'chart-label',
        'aria-hidden': 'true'
      }, [item.label])
    );
    svg.appendChild(
      svgEl('rect', {
        x: '190',
        y: String(y),
        width: String(Math.max(2, barWidth)),
        height: String(barHeight),
        rx: '4',
        class: `chart-bar chart-bar-${item.band}`
      })
    );
    svg.appendChild(
      svgEl('text', {
        x: String(196 + Math.max(2, barWidth)),
        y: String(y + 13),
        class: 'chart-value',
        'aria-hidden': 'true'
      }, [item.detail ?? String(Math.round(item.value))])
    );
  });
  return svg;
}
