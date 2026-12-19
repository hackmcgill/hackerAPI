# Phase 9 — Docs + Behavior Contracts

Date: 2026-01-16
Owner: TBD

## Behavior contract summary (modernized stack)

-   API surface is now Convex functions (no REST layer). All responses return `{ ok, message, data? }`.
-   Auth flows return session tokens that are stored in the TanStack Start session cookie.
-   Account confirmation + password reset tokens are passed in the mutation body (Convex args), not HTTP headers.
-   Role bindings are enforced via Convex role data, replacing route-based RBAC middleware.

## Behavior specs + parity deltas

### Auth + account

-   Login: `api.auth.login` returns `{ token, accountId, email, accountType }`.
-   Logout: `api.auth.logout` invalidates token.
-   Confirm: `api.auth.confirmAccount` expects `{ token }` in args.
-   Reset: `api.auth.requestPasswordReset` and `api.auth.resetPassword` use token in args.
-   Account create: `api.accounts.create` accepts optional invite token.

### Hacker + team + travel + sponsor + volunteer

-   Flows are covered by `tests/scenario/phase6.test.ts` (see Phase 6 notes).

### Parity deltas (from Phase 2 backlog)

-   Normalized response shapes `{ ok, message, data }`: done (Phase 6).
-   Token delivery via body args instead of headers: accepted delta (Phase 6).
-   Email template selection consolidation: pending (not yet unified under a single provider boundary).
-   Stats caching via provider-backed cache instead of memory-cache: pending.

## Operational workflows (modernized)

-   Run Convex dev: `CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable`
-   Run scenario + smoke tests: `bun run test:convex`
-   Web dev server: `bun --cwd apps/web dev`
-   Web build: `bun --cwd apps/web build`
-   CI workflow: `.github/workflows/node.js.yml`

## References

-   Architecture + parity: `docs/modernization/phase-2-architecture-parity.md`
-   Convex foundations: `docs/modernization/phase-4-convex-foundations.md`
-   Hosting + ops: `docs/modernization/phase-8-hosting-ops.md`
