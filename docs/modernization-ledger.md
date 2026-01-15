# Modernization Ledger

Created: 2026-01-15
Last updated: 2026-01-15
Branch: krubenok/modernization

## Guiding decisions (record here as they are made)
- Runtime: TBD (Node LTS vs Bun)
- Module system: TBD (ESM vs CJS interop)
- Lint/format: TBD (oxlint/oxfmt vs Biome)
- Test runner: Mocha (current) → TBD
- API docs: apidoc → OpenAPI (target)

---

## Phase 0 — Baseline + Inventory
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Dependency audit (runtime + dev + security)
  2. Runtime decision (Node LTS vs Bun)
  3. Env/config audit (all env vars, secrets, defaults)
  4. API surface map (routes + schemas)
  5. Test inventory + baseline run
- Checkpoints:
  - [ ] Dependency list with risk notes
  - [ ] Runtime decision recorded
  - [ ] Env var catalog complete
  - [ ] Endpoint inventory complete
  - [ ] Test baseline results captured

## Phase 1 — Tooling + Repo Hygiene
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Standardize package manager + scripts
  2. Add/align editor configs and formatting defaults
  3. Remove legacy CI references (Travis badges)
  4. Update README with current dev workflow
- Checkpoints:
  - [ ] Scripts normalized
  - [ ] Editor config added
  - [ ] README/CI badges updated

## Phase 2 — Runtime + Build System
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Upgrade runtime
  2. Refresh lockfile
  3. Update Dockerfile/Procfile
  4. Document local dev bootstrap
- Checkpoints:
  - [ ] Runtime upgrade done
  - [ ] Containers build
  - [ ] Dev boot documented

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
- Status: Not started
- Owner: TBD
- Target date: TBD
- Steps:
  1. Update tests for TS build
  2. Add smoke test and minimal e2e
  3. Define coverage target
- Checkpoints:
  - [ ] Tests pass in CI
  - [ ] Coverage target met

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
