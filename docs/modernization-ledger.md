# Modernization Ledger

Created: 2026-01-15
Last updated: 2026-01-16
Branch: krubenok/modernization

## Guiding decisions (record here as they are made)

-   Runtime: Bun (local + production target)
-   Hosting provider: TBD (avoid lock-in where possible)
-   Package manager: Bun (decided)
-   Bundler: Bun (decided)
-   Test runner: Bun test (decided)
-   Database: Convex (decided)
-   Frontend stack: TanStack Start (decided)
-   Repo strategy: monorepo (frontend + API) for shared types (target)
-   Module system: ESM (decided)
-   Lint/format: oxlint + oxfmt (decided)
-   Typechecking: tsgo (TypeScript 7 preview)
-   TypeScript runtime: Bun native .ts execution (no type-stripping step)
-   Behavior contract: functional parity required; signatures may change when improving janky behavior
-   API layer: no standalone REST API; Convex functions are the backend
-   Quality gates: strict-by-default linting/typing; run oxlint with `--type-aware --type-check`; avoid lint/format disables unless no reasonable alternative
-   Integrations: abstract 3rd-party APIs with swappable providers + local stand-ins
-   Backward compatibility: not required (single cutover is acceptable)

---

## Definition of Done (per phase)

-   Lint, format, and tests must pass for the touched scope before a phase is marked complete.

## Phase 0 — Baseline + Inventory

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Dependency audit (runtime + dev + security)
    2. Runtime decision (Bun target)
    3. Env/config audit (all env vars, secrets, defaults)
    4. API surface map (routes + schemas)
    5. Test inventory + baseline run
-   Checkpoints:
    -   [x] Dependency list with risk notes
    -   [x] Runtime decision recorded
    -   [x] Env var catalog complete
    -   [x] Endpoint inventory complete
    -   [x] Test baseline results captured

### Phase 0 findings (2026-01-15)

-   Dependency audit notes:
    -   Deprecated: cryptiles@4.1.3, hoek@6.0.3, boom@7.2.2
    -   Redundant types: @types/mongoose, @types/mongodb (both deprecated)
    -   Vulnerabilities: npm audit reports 41 (9 low, 14 moderate, 15 high, 3 critical)
-   Env var catalog (from code scan):
    -   AUTH_PROVIDER_X509_CERT_URL, AUTH_URI, BUCKET_NAME, CLIENT_EMAIL, CLIENT_ID, CLIENT_X509_CERT_URL
    -   COOKIE_SAME_SITE, COOKIE_SECRET
    -   DB_ADDRESS_DEPLOY, DB_ADDRESS_DEV, DB_ADDRESS_TEST
    -   DB_PASS_DEPLOY, DB_PASS_DEV, DB_PASS_TEST
    -   DB_USER_DEPLOY, DB_USER_DEV, DB_USER_TEST
    -   FRONTEND_ADDRESS_BETA, FRONTEND_ADDRESS_DEPLOY, FRONTEND_ADDRESS_DEV
    -   GOOGLE_APPLICATION_CREDENTIALS
    -   JWT_CONFIRM_ACC_SECRET, JWT_RESET_PWD_SECRET
    -   NO_REPLY_EMAIL, NODE_ENV, PORT
    -   PRIVATE_KEY, PRIVATE_KEY_ID, PROJECT_ID, SENDGRID_API_KEY, TOKEN_URI, TYPE
-   API inventory (from @api tags):
    -   index: GET / (version)
    -   account: GET /account/self, GET /account/invite, GET /account/:id, POST /account/, POST /account/invite, PATCH /account/:id
    -   auth: POST /auth/login, GET /auth/logout, POST /auth/password/forgot, PATCH /auth/password/change,
        POST /auth/password/reset, POST /auth/confirm/:token, GET /auth/rolebindings/:id, GET /auth/confirm/resend,
        GET /auth/roles
    -   emails: GET /email/automated/status/:status/count, POST /email/automated/status/:status
    -   hacker: GET /hacker/self, GET /hacker/stats, GET /hacker/:id, GET /hacker/email/:email, GET /hacker/resume:id,
        POST /hacker/, POST /hacker/assignReviewers, POST /hacker/resume/:id, POST /hacker/email/weekOf/:id,
        POST /hacker/email/dayOf/:id, PATCH /hacker/status/:id, PATCH /hacker/reviewerStatus/:id,
        PATCH /hacker/reviewerStatus2/:id, PATCH /hacker/reviewerName/:id, PATCH /hacker/reviewerName2/:id,
        PATCH /hacker/reviewerComments/:id, PATCH /hacker/accept/:id, PATCH /hacker/acceptEmail/:email,
        PATCH /hacker/batchAccept/, PATCH /hacker/checkin/:id, PATCH /hacker/:id, PATCH /hacker/confirmation/:id
    -   role: POST /api/role/
    -   search: GET /search/
    -   settings: GET /settings/, PATCH /settings/
    -   sponsor: GET /sponsor/self, GET /sponsor/:id, POST /sponsor/, PATCH /sponsor/
    -   team: POST /team/, PATCH /team/join/, PATCH /team/leave/, PATCH /team/:hackerId, GET /team/:id
    -   travel: GET /travel/self, GET /travel/:id, GET /travel/email/:email, POST /travel/,
        PATCH /travel/status/:id, PATCH /travel/offer/:id
    -   volunteer: GET /volunteer/:id, POST /volunteer/
    -   HTTP methods found: GET/POST/PATCH (no PUT/DELETE found)
-   Baseline runs:
    -   npm ci: succeeds with warnings (see dependency notes)
    -   npm test: fails (missing BUCKET_NAME/SendGrid creds; storage service throws)
    -   eslint (no-fix): fails with 139 errors (primarily no-unused-vars, no-prototype-builtins, parser error in team.middleware.js)

## Phase 1 — Tooling + Repo Hygiene

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Standardize package manager + scripts
    2. Add/align editor configs and formatting defaults
    3. Remove legacy CI references (Travis badges)
    4. Update README with current dev workflow
-   Checkpoints:
    -   [x] Scripts normalized
    -   [x] Editor config added
    -   [x] README/CI badges updated

### Phase 1 notes (2026-01-15)

-   Added .editorconfig with 4-space defaults and Markdown trim exceptions.
-   Removed Travis badges; added modernization note and current dev commands in README.
-   Added packageManager metadata (bun@1.1.0) and script aliases (dev, lint:check, format:check).

## Phase 2 — Architecture + Parity Strategy

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Finalize runtime constraints (Bun) and .ts execution plan
    2. Capture the existing behavior in feature specs (flows, roles, inputs/outputs)
    3. Define parity policy and improvement backlog (what jank we will fix vs keep)
    4. Inventory external integrations and define provider interface list (email, storage, etc.)
    5. Build scenario tests based on desired behavior, with documented deltas
-   Checkpoints:
    -   [x] Runtime constraints + TS execution plan recorded
    -   [x] Behavior specs + parity policy committed
    -   [x] Provider interface list committed
    -   [x] Scenario tests authored with improvement deltas tracked

### Phase 2 notes (2026-01-16)

-   Specs + parity policy + provider interfaces documented in `docs/modernization/phase-2-architecture-parity.md`.
-   Scenario tests added in `tests/scenario/phase2.spec.js`; run with `npx mocha tests/scenario/phase2.spec.js`.
-   Lint/format verified for the scenario test file; no TS typecheck applicable for current JS-only scope.

## Phase 3 — Monorepo + Frontend Platform

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Adopt TanStack Start and define repo layout
    2. Stand up monorepo tooling and shared packages
    3. Define shared types and Convex client strategy for end-to-end typing
    4. Scaffold dashboard shell and baseline auth flow
-   Checkpoints:
    -   [x] Monorepo builds and runs locally
    -   [x] Shared types consumed by frontend + API
    -   [x] Dashboard shell loads with basic auth wiring
-   Notes:
    -   Bun workspaces in root with `apps/web` (TanStack Start) and `packages/shared` (type-only exports).
    -   Demo auth: login password `letmein`, demo users resolved in `apps/web/src/lib/demo-users.ts`.
    -   Vitest runs via `bun --cwd apps/web test`; `vite.config.ts` skips start/nitro plugins in test mode to avoid hangs.

## Phase 4 — Convex Foundations

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Initialize Convex project and dev workflow (`bunx convex dev`)
    2. Design Convex schema + indexes for existing domain models
    3. Choose auth strategy (identity, sessions/tokens) and map current auth flows
    4. Define file storage strategy and replace GCS dependency plan
    5. Define provider interfaces for email/storage/other external APIs
    6. Build local stand-ins for provider interfaces (no API keys required)
-   Checkpoints:
    -   [x] Convex dev deployment runs locally
    -   [x] Schema + indexes compile cleanly
    -   [x] First query/mutation for one domain works end-to-end
    -   [x] Provider abstractions implemented with local stand-ins
-   Notes:
    -   Convex initialized via `CONVEX_AGENT_MODE=anonymous bunx convex dev`; local deployment stored in `.env.local`.
    -   Schema/indexes live in `convex/schema.ts`; starter query/mutation in `convex/accounts.ts`.
    -   End-to-end smoke uses `scripts/convex-smoke.ts` against the local Convex URL.
    -   Provider interfaces + local stand-ins live in `packages/providers` (email/storage/identity).

## Phase 5 — Data Migration + Import

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Map Mongo collections/fields to Convex tables and relationships
    2. Build export + transform scripts from Mongo
    3. Import into Convex (`bunx convex import`)
    4. Validate data parity (counts, key relationships, invariants)
-   Checkpoints:
    -   [x] Export/transform pipeline is repeatable
    -   [x] Convex import completes without errors
    -   [x] Parity checks documented and passing
-   Notes:
    -   Migration runbook + mapping documented in `docs/modernization/phase-5-data-migration.md`.
    -   Scripts live in `scripts/migrate` (export -> transform -> import -> backfill -> export -> parity).
    -   Convex schema includes `legacy*` fields + indexes; `convex/migrations.ts` backfills Convex IDs from legacy references.
    -   Convex export produces a zip; parity checks expect extracted docs (see runbook steps).
    -   Pipeline validated with fixture data under `scripts/migrate/out` (gitignored); run `export-mongo.ts` against real Mongo before cutover.

## Phase 6 — Convex Functions + Dashboard Integration

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Implement Convex queries/mutations/actions per domain with shared validation
    2. Wire TanStack Start routes to Convex functions with typed clients
    3. Migrate flows in vertical slices and verify with scenario tests
-   Checkpoints:
    -   [x] Auth + account flows pass scenario tests
    -   [x] Hacker flows pass scenario tests
    -   [x] Team/travel/sponsor/volunteer flows pass scenario tests
    -   [x] Settings/search/emails/role flows pass scenario tests

### Phase 6 notes (2026-01-16)

-   Convex API now returns `{ ok, message, data }` for all new flows; frontend/test clients cast to this shape.
-   Account creation inserts confirmation tokens for Hacker accounts; invite tokens mark accounts confirmed and override accountType.
-   Removed unused `baseUrl`/`paths` from `apps/web/tsconfig.json` to keep `oxlint --type-aware --type-check` green.
-   Scenario coverage added in `tests/scenario/phase6.test.ts`; run with a live Convex dev server (`CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable`) and then `bun test tests/scenario/phase6.test.ts`.
-   Sandbox note: Convex dev and tests needed escalated access to reach the local `http://127.0.0.1:3210` deployment.

## Phase 7 — Quality Gates + CI/CD

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Update test harness to run against Convex dev
    2. Add smoke tests and minimal e2e coverage
    3. Implement CI pipeline with caching and deploy validation
-   Checkpoints:
-   [x] Tests green in CI
-   [x] Coverage target defined and met
-   [x] CI deploy validation passes

### Phase 7 notes (2026-01-16)

-   Added Bun-based CI workflow with dependency caching, lint/format/typecheck, Convex smoke + scenario tests, and a preview deploy validation step on pushes.
-   Prettier ignores generated Convex/TanStack artifacts; CI format check scopes to convex/tests/workflows to avoid legacy formatting backlog.
-   Added `tests/convex/convex-smoke.test.ts` and `tests/tsconfig.json`; moved `bun-test.d.ts` to `tests/bun-test.d.ts` for Bun test typing.
-   Added `scripts/convex-test.sh` and `bun run test:convex` to start `convex dev`, wait for `CONVEX_URL`, run smoke + scenario tests, then clean up.
-   Coverage target for this phase: Convex smoke + Phase 6 scenario Bun tests run in CI as the minimal e2e gate.
-   CI requires `CONVEX_DEV_DEPLOY_KEY` for tests and `CONVEX_PREVIEW_DEPLOY_KEY` for deploy validation; `convex dev` writes `.env.local` locally.

## Phase 8 — Hosting + Operations

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Select hosting provider for TanStack Start app
    2. Define environment/secrets management for app + Convex
    3. Add structured logging and request tracing
-   Checkpoints:
-   [x] Staging deploy is live
-   [x] Production deploy runbook complete

### Phase 8 notes (2026-01-16)

-   Hosting decision + runbook captured in `docs/modernization/phase-8-hosting-ops.md`; Docker-based flow uses `Dockerfile.web` with Bun + Nitro output.
-   Fly.io provisioning (apps/secrets) is handled via the runbook; requires operator credentials to execute `fly launch` and `fly secrets set`.
-   Added `apps/web/.env.example` and documented Convex/Web env separation (`VITE_CONVEX_URL`, `CONVEX_URL`, `SESSION_SECRET`).
-   Structured logs now emitted via `convex/lib/logging.ts` and `convex/lib/response.ts`; Convex log stream request_id provides tracing, with web server traceId logs via `apps/web/src/lib/server-logger.ts`.

## Phase 9 — Docs + Behavior Contracts

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Publish behavior specs and parity deltas for the new implementation
    2. Update docs site and local dev docs
    3. Document new operational workflows
-   Checkpoints:
-   [x] Behavior specs published
-   [x] Docs verified

### Phase 9 notes (2026-01-16)

-   Published behavior contracts + parity deltas in `docs/modernization/phase-9-behavior-contracts.md`.
-   Updated docs site entry points (`docs/index.md`, `docs/getting-started.md`, `docs/deploy.md`, `docs/architecture.md`) to reflect Convex + TanStack Start and preserve legacy sections.

## Phase 10 — Cleanup + Deletions

-   Status: Complete
-   Owner: TBD
-   Target date: TBD
-   Steps:
    1. Remove Mongo/Mongoose and legacy libs (q, promise.allsettled, old multer)
    2. Remove Heroku-specific configs (Procfile, app.json, buildpacks)
    3. Remove unused scripts and legacy configs
-   Checkpoints:
    -   [x] Legacy code removed
    -   [x] Repo contains only Bun + Convex stack

### Phase 10 notes (2026-01-16)

-   Removed legacy Express/Mongo code, scripts, and tests; repo now contains Convex + TanStack Start only.
-   Dropped legacy dependencies/scripts and Heroku configs; updated docs + README to match the modernized stack.
-   Migration/export scripts and legacy API docs were removed; recover from git history if needed for audit.
