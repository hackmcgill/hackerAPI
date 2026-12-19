# Phase 8 — Hosting + Operations

## Hosting decision
- Provider: Fly.io (Docker-based, minimal lock-in).
- App target: TanStack Start (`apps/web`) built with Nitro preset `bun`.
- Runtime: Bun (same as local runtime decision).

### Build + start
- Build: `bun --cwd apps/web build`
- Start: `bun --cwd apps/web start`

### Docker image
- Dockerfile: `Dockerfile.web`
- Example local run:
  - `docker build -f Dockerfile.web -t hackboard-web .`
  - `docker run --rm -p 3000:3000 --env-file apps/web/.env hackboard-web`

### Staging deploy (Fly.io)
- Create app and config from the Dockerfile: `fly launch`
- Set secrets: `fly secrets set VITE_CONVEX_URL=... CONVEX_URL=... SESSION_SECRET=...`
- Deploy: `fly deploy`

### Production runbook (Fly.io)
- Provision a separate Fly app for production: `fly launch`
- Apply production secrets via `fly secrets set`
- Deploy with the same Dockerfile: `fly deploy`

## Environment + secrets management
- Web app env (see `apps/web/.env.example`):
  - `VITE_CONVEX_URL` (public, client-side)
  - `CONVEX_URL` (server-only, used by server functions)
  - `SESSION_SECRET` (server-only, min 32 chars)
  - `PORT` (optional runtime port)
- Convex env:
  - `CONVEX_DEPLOY_KEY` stored in CI secrets for `convex dev`/`convex deploy`.
  - `CONVEX_URL` for local testing is written to `.env.local` by `convex dev`.

## Structured logging + request tracing
- Convex logs are structured as JSON via `convex/lib/logging.ts`.
- `convex/lib/response.ts` emits a structured log per API response with `event`, `ok`, and `message`.
- Convex log stream attaches `request_id` to every log event, enabling per-request tracing in Convex dashboards/log streams.
- Web server functions emit structured logs with `traceId` via `apps/web/src/lib/server-logger.ts`.
