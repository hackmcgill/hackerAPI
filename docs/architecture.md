# HackerAPI architecture

## Overview (modernized)

-   Backend: Convex functions in `convex/` with shared validators and response helpers.
-   Frontend: TanStack Start app in `apps/web` with Convex clients.
-   Data: Convex schema in `convex/schema.ts`.
-   Shared types: `packages/shared`.
-   Providers: integration interfaces + local stand-ins in `packages/providers`.
-   Tests: Bun scenario + smoke tests in `tests/`.

## References

-   Behavior contracts: `docs/modernization/phase-9-behavior-contracts.md`
-   Hosting runbook: `docs/modernization/phase-8-hosting-ops.md`
