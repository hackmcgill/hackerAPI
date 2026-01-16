# Modernization Ledger

Created: 2026-01-15
Last updated: 2026-01-15
Branch: krubenok/modernization

## Guiding decisions (record here as they are made)
- Runtime: Bun (target)
- Module system: TBD (ESM vs CJS interop)
- Lint/format: TBD (oxlint/oxfmt vs Biome)
- Test runner: Mocha (current) → TBD
- API docs: apidoc → OpenAPI (target)

---

## Phase 0 — Baseline + Inventory
- Status: Complete
- Owner: TBD
- Target date: TBD
- Steps:
  1. Dependency audit (runtime + dev + security)
  2. Runtime decision (Bun target)
  3. Env/config audit (all env vars, secrets, defaults)
  4. API surface map (routes + schemas)
  5. Test inventory + baseline run
- Checkpoints:
  - [x] Dependency list with risk notes
  - [x] Runtime decision recorded
  - [x] Env var catalog complete
  - [x] Endpoint inventory complete
  - [x] Test baseline results captured

### Phase 0 findings (2026-01-15)
- Dependency audit notes:
  - Deprecated: cryptiles@4.1.3, hoek@6.0.3, boom@7.2.2
  - Redundant types: @types/mongoose, @types/mongodb (both deprecated)
  - Vulnerabilities: npm audit reports 41 (9 low, 14 moderate, 15 high, 3 critical)
- Env var catalog (from code scan):
  - AUTH_PROVIDER_X509_CERT_URL, AUTH_URI, BUCKET_NAME, CLIENT_EMAIL, CLIENT_ID, CLIENT_X509_CERT_URL
  - COOKIE_SAME_SITE, COOKIE_SECRET
  - DB_ADDRESS_DEPLOY, DB_ADDRESS_DEV, DB_ADDRESS_TEST
  - DB_PASS_DEPLOY, DB_PASS_DEV, DB_PASS_TEST
  - DB_USER_DEPLOY, DB_USER_DEV, DB_USER_TEST
  - FRONTEND_ADDRESS_BETA, FRONTEND_ADDRESS_DEPLOY, FRONTEND_ADDRESS_DEV
  - GOOGLE_APPLICATION_CREDENTIALS
  - JWT_CONFIRM_ACC_SECRET, JWT_RESET_PWD_SECRET
  - NO_REPLY_EMAIL, NODE_ENV, PORT
  - PRIVATE_KEY, PRIVATE_KEY_ID, PROJECT_ID, SENDGRID_API_KEY, TOKEN_URI, TYPE
- API inventory (from @api tags):
  - index: GET / (version)
  - account: GET /account/self, GET /account/invite, GET /account/:id, POST /account/, POST /account/invite, PATCH /account/:id
  - auth: POST /auth/login, GET /auth/logout, POST /auth/password/forgot, PATCH /auth/password/change,
    POST /auth/password/reset, POST /auth/confirm/:token, GET /auth/rolebindings/:id, GET /auth/confirm/resend,
    GET /auth/roles
  - emails: GET /email/automated/status/:status/count, POST /email/automated/status/:status
  - hacker: GET /hacker/self, GET /hacker/stats, GET /hacker/:id, GET /hacker/email/:email, GET /hacker/resume:id,
    POST /hacker/, POST /hacker/assignReviewers, POST /hacker/resume/:id, POST /hacker/email/weekOf/:id,
    POST /hacker/email/dayOf/:id, PATCH /hacker/status/:id, PATCH /hacker/reviewerStatus/:id,
    PATCH /hacker/reviewerStatus2/:id, PATCH /hacker/reviewerName/:id, PATCH /hacker/reviewerName2/:id,
    PATCH /hacker/reviewerComments/:id, PATCH /hacker/accept/:id, PATCH /hacker/acceptEmail/:email,
    PATCH /hacker/batchAccept/, PATCH /hacker/checkin/:id, PATCH /hacker/:id, PATCH /hacker/confirmation/:id
  - role: POST /api/role/
  - search: GET /search/
  - settings: GET /settings/, PATCH /settings/
  - sponsor: GET /sponsor/self, GET /sponsor/:id, POST /sponsor/, PATCH /sponsor/
  - team: POST /team/, PATCH /team/join/, PATCH /team/leave/, PATCH /team/:hackerId, GET /team/:id
  - travel: GET /travel/self, GET /travel/:id, GET /travel/email/:email, POST /travel/,
    PATCH /travel/status/:id, PATCH /travel/offer/:id
  - volunteer: GET /volunteer/:id, POST /volunteer/
  - HTTP methods found: GET/POST/PATCH (no PUT/DELETE found)
- Baseline runs:
  - npm ci: succeeds with warnings (see dependency notes)
  - npm test: fails (missing BUCKET_NAME/SendGrid creds; storage service throws)
  - eslint (no-fix): fails with 139 errors (primarily no-unused-vars, no-prototype-builtins, parser error in team.middleware.js)

## Phase 1 — Tooling + Repo Hygiene
- Status: Complete
- Owner: TBD
- Target date: TBD
- Steps:
  1. Standardize package manager + scripts
  2. Add/align editor configs and formatting defaults
  3. Remove legacy CI references (Travis badges)
  4. Update README with current dev workflow
- Checkpoints:
  - [x] Scripts normalized
  - [x] Editor config added
  - [x] README/CI badges updated

### Phase 1 notes (2026-01-15)
- Added .editorconfig with 4-space defaults and Markdown trim exceptions.
- Removed Travis badges; added modernization note and current dev commands in README.
- Added packageManager metadata (bun@1.1.0) and script aliases (dev, lint:check, format:check).

## Phase 2 — Runtime + Build System
- Status: In progress
- Owner: TBD
- Target date: TBD
- Steps:
  1. Upgrade runtime
  2. Refresh lockfile
  3. Update Dockerfile/Procfile
  4. Document local dev bootstrap
- Checkpoints:
  - [x] Runtime upgrade done
  - [ ] Containers build
  - [x] Dev boot documented

### Phase 2 notes (2026-01-15)
- Dockerfile now uses oven/bun:1.1.0 and runs `bun run deploy`.
- Procfile now uses `bun run deploy`.
- package.json deploy script uses Bun to launch the app.
- README dev commands updated to Bun.
- app.json targets Heroku nodejs buildpack; fixed duplicate NO_REPLY_EMAIL entry to BUCKET_NAME (buildpack update pending).
- Added devcontainer + docker-compose with MongoDB for local dev and tests.

## Phase 3 — TypeScript Foundations
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Add tsconfig + build pipeline
  2. Add core types (Express/Mongoose)
  3. Define path alias strategy
  4. Decide on ESM/CJS strategy
- Checkpoints:
  - [ ] TS compiles
  - [ ] Module system decision recorded
  - [ ] First module migrated

## Phase 4 — Code Migration (Layered)
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Migrate models → services → controllers → routes
  2. Remove legacy libs (q, promise.allsettled, old multer)
  3. Normalize error handling + validation
- Checkpoints:
  - [ ] Models migrated
  - [ ] Services migrated
  - [ ] Controllers/routes migrated
  - [ ] Legacy libs removed

## Phase 5 — Lint/Format (oxlint/oxfmt or Biome)
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Choose lint/format tool
  2. Migrate rules/configs
  3. Add pre-commit hooks
- Checkpoints:
  - [ ] Lint/format passes
  - [ ] Pre-commit configured

## Phase 6 — Tests + Quality Gates
- Status: In progress
- Owner: TBD
- Target date: TBD
- Steps:
  1. Update tests for TS build
  2. Add smoke test and minimal e2e
  3. Define coverage target
- Checkpoints:
  - [ ] Tests pass in CI
  - [ ] Coverage target met

### Phase 6 notes (2026-01-15)
- Added MOCK_GCS and MOCK_SENDGRID flags with in-memory mocks for tests; default test script enables both.
- Test script now sets placeholder JWT/COOKIE secrets and a local DB_ADDRESS_TEST default.
- npm test now reaches database setup but fails if MongoDB is not running (rolebindings drop timeout).

## Phase 7 — CI/CD Modernization
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. GitHub Actions pipeline
  2. Cache deps + artifacts
  3. Deploy flow validation
- Checkpoints:
  - [ ] CI green
  - [ ] Deploy pipeline validated

## Phase 8 — Observability + Security
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Structured logging improvements
  2. Request tracing
  3. Dependency scanning
- Checkpoints:
  - [ ] Structured logs
  - [ ] Security scans clean

## Phase 9 — Docs + API Contracts
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. OpenAPI spec generation
  2. Doc publishing flow
  3. Versioning strategy
- Checkpoints:
  - [ ] OpenAPI spec published
  - [ ] Docs verified

## Phase 10 — Cleanup + Deprecations
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Remove dead code
  2. Deprecate old endpoints
  3. Cleanup legacy configs
- Checkpoints:
  - [ ] Dead code removed
  - [ ] Deprecation notices complete
