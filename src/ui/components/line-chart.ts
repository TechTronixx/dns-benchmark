import { svgEl } from '../dom';

export interface SeriesPoint {
  providerId: string;
  label: string;
  values: number[];
  color: string;
}

export function lineChart(
  series: SeriesPoint[],
  opts: { width?: number; height?: number; ariaLabel?: string } = {}
): SVGSVGElement {
  const width = opts.width ?? 560;
  const height = opts.height ?? 180;
  const pad = { top: 12, right: 12, bottom: 24, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const maxSamples = Math.max(0, ...series.map((s) => s.values.length));
  const maxVal = Math.max(1, ...series.flatMap((s) => s.values));

  const x = (i: number) => pad.left + (maxSamples <= 1 ? innerW / 2 : (i / (maxSamples - 1)) * innerW);
  const y = (v: number) => pad.top + innerH - (v / maxVal) * innerH;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${width} ${height}`,
    width: String(width),
    height: String(height),
    role: 'img',
    'aria-label': opts.ariaLabel ?? 'Latency over time',
    class: 'chart chart-line'
  });

  for (let i = 0; i <= 4; i++) {
    const gy = pad.top + (i / 4) * innerH;
    svg.appendChild(svgEl('line', { x1: String(pad.left), y1: String(gy), x2: String(width - pad.right), y2: String(gy), class: 'chart-grid' }));
    const val = maxVal - (i / 4) * maxVal;
    svg.appendChild(svgEl('text', { x: '0', y: String(gy + 4), class: 'chart-axis', 'aria-hidden': 'true' }, [String(Math.round(val))]));
  }

  for (const s of series) {
    if (s.values.length < 2) continue;
    let d = '';
    s.values.forEach((v, i) => {
      d += `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)} `;
    });
    svg.appendChild(
      svgEl('path', {
        d,
        fill: 'none',
        stroke: s.color,
        'stroke-width': '2',
        class: 'chart-line-path',
        'data-provider': s.providerId
      })
    );
  }
  for (const s of series) {
    if (s.values.length < 1) continue;
    s.values.forEach((v, i) => {
      svg.appendChild(
        svgEl('circle', {
          cx: x(i).toFixed(1),
          cy: y(v).toFixed(1),
          r: '2.5',
          fill: s.color,
          'data-provider': s.providerId
        })
      );
    });
  }

  return svg;
}
