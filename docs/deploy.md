# How to deploy

## Fly.io + Docker

See the runbook in `docs/modernization/phase-8-hosting-ops.md`.

Quick start:

```plain
fly launch
fly secrets set VITE_CONVEX_URL=... CONVEX_URL=... SESSION_SECRET=...
fly deploy
```
