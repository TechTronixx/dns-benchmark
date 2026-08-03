# Contributing

Thanks for contributing to the DNS Benchmark & Recommendation Tool!

## Ground rules

- **TDD**: every engine/data change lands with a failing test first, then the passing test. Run `bun run test` before finishing.
- **No backend**: this project is deliberately zero-backend. Don't add servers, analytics, cookies, or external API calls.
- **Static data**: provider facts (IPs, ratings, policies) live in `src/data/providers.ts`. Keep the shape in `src/engine/types.ts` and update `tests/providers.test.ts` when the schema changes.
- **Verification**: `bun run build` and `bun run test` must both pass. For UI changes, confirm in a browser and keep Lighthouse > 95.

## Getting started

```bash
bun install
bun run dev
```

## Project layout

See [README.md](README.md#project-layout).

## Pull requests

1. Fork and branch.
2. Make a focused change with tests.
3. Run `bun run test` and `bun run build`.
4. Open a PR describing the change and any provider-data edits with sources.

## Data accuracy

Provider latency is measured at runtime and is never hard-coded. Static provider attributes (IP addresses, ratings, logging policy, features) should be verifiable from the linked privacy policy / provider site; cite the source in the PR description.
