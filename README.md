# DNS Benchmark & Recommendation Tool

Benchmark public DNS resolvers from your browser and get a recommendation for the fastest, most reliable DNS for your location.

A static, zero-backend web app. All measurement runs client-side via encrypted DNS-over-HTTPS (DoH) round-trips. No server, no database, no analytics, no cookies, no tracking.

## Features

- **Browser-only benchmark** — measures DoH round-trip latency to ~22 public resolvers (warm-up + 8 probes each, ~5 concurrent, ~30s total).
- **10 recommendation categories** — overall, fastest, gaming, streaming, privacy, security, family, ad-blocking, business, developer.
- **Minimal-results dashboard** — "Fastest for your location" hero plus horizontal latency bar chart; everything else behind expanders.
- **Setup guides** — step-by-step for Windows, macOS, Linux, Android with copyable commands and downloadable config scripts.
- **Education** — plain-language explainers and FAQ on DNS, DoH/DoT, DNSSEC, and common myths.
- **Share & export** — shareable compressed result links, CSV/JSON export, print stylesheet.
- **PWA** — installable, offline-capable via workbox precache.

## Scoring

| Component | Weight |
| --------- | -----: |
| Latency (DoH round-trip) | 40% |
| Reliability / consistency | 25% |
| Privacy | 15% |
| Security features | 15% |
| Global availability | 5% |

Color bands are distribution-derived: `green` if avg ≤ best×1.5, `yellow` if avg ≤ best×3, `red` otherwise, `none` if unreachable/untested.

## Tech Stack

- Vite 8.2 + TypeScript 5.9 (vanilla, no framework)
- Vitest 4.1 (jsdom) for unit tests
- vite-plugin-pwa 1.3 + @vite-pwa/assets-generator 1.0
- Hand-rolled inline SVG charts (no chart library)
- Deploy: static export on Vercel

## Development

Package manager: **Bun** (v1.3.14+).

```bash
bun install
bun run dev        # dev server
bun run test       # vitest run
bun run build      # tsc -b && vite build
bun run preview    # preview production build
bun run icons      # regenerate PWA icons from public/favicon.svg
```

## Project Layout

```
src/
  engine/        pure logic: types, probe, baseline, scoring, recommendations
  data/          static datasets: providers, setup guides, education
  state/         pub/sub store, runner, share, export
  utils/         format, platform, compression, download
  ui/            router, views, DOM components
  styles/        tokens, base, components, print
tests/           vitest unit tests
```

## Privacy

No personal information is collected, no IP addresses are stored, and no analytics or tracking scripts run. Preferences (theme, excluded providers) and benchmark history are kept only in the browser's `localStorage`. Benchmarking happens entirely in your browser.

## License

MIT — see [LICENSE](LICENSE).
