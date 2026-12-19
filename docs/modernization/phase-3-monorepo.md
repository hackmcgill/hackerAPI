# Phase 3 - Monorepo + Frontend Platform

Date: 2026-01-17
Owner: TBD

## Repo layout
- `/` - legacy API (Node/Express) with existing routes and tests.
- `apps/web` - TanStack Start React app (dashboard shell + auth flow).
- `packages/shared` - shared type-only exports for API + frontend.

## Shared types
- Package: `@hackerapi/shared`
- Exports: `AccountType`, `AuthUser`, `SessionData`, `DashboardMetric`, `HackerStatus`.
- Consumption:
  - API (JSDoc): `middlewares/auth.middleware.js` uses `AuthUser` for request typing.
  - Web (TS): `apps/web/src/lib/auth.ts` and routes import types via `import type`.

## Convex client strategy (planned)
- Convex codegen will live under `apps/web/convex/_generated`.
- `packages/shared` will re-export Convex-generated types + client helpers once Convex is initialized:
  - `packages/shared/src/convex.ts` to re-export `api`, `Id`, and `ConvexClient` types.
  - Frontend uses `convex/react` with `api` from shared.
  - Backend actions/mutations use the same `api` types for end-to-end typing.

## Running the dashboard app
- Install deps from repo root with Bun workspaces.
- Start dev server:
  - `bun --cwd apps/web dev`
- Build:
  - `bun --cwd apps/web build`

## Notes
- Demo auth uses session cookies with a `SESSION_SECRET` fallback for local development.
- Login uses demo users (password `letmein`) and redirects to `/dashboard`.
