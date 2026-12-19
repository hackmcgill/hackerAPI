# hackerAPI

Modernized registration platform built on Convex + TanStack Start.

## Modernization

See `docs/modernization-ledger.md` for the rolling plan and checkpoints. Runtime target is Bun.

## Development

```bash
bun install
CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable
bun --cwd apps/web dev
```

## Tests

```bash
bun run test:convex
```

## How to use and contribute

See documentation here: <https://docs.mchacks.ca>
