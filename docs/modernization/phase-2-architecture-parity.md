# Phase 2 — Architecture + Parity Strategy

Date: 2026-01-16
Owner: TBD

## Runtime constraints + TS execution plan

-   Target runtime: Bun (v1.3.x). Node is only for legacy compatibility during migration.
-   Module system: ESM target, but current code is CommonJS. Migration must be incremental with explicit interop boundaries.
-   TS execution: Bun runs `.ts` directly (no build step). Use `tsgo` for type checks only.
-   Config expectations:
    -   Maintain `packageManager` alignment with Bun.
    -   Introduce `tsconfig.json` only when first TS entrypoint lands; use `moduleResolution: bundler` and `module: esnext`.
    -   Prefer `import`/`export`, avoid `require` except at interop boundaries.
    -   Avoid Node-only globals or unsupported native addons; validate Bun compatibility for each dependency.

## Parity policy

-   Preserve success/error status codes, error messages, and response shapes for existing routes unless explicitly documented in the improvement backlog.
-   Preserve role-based access control semantics, including `:self` and `:all` authorization rules.
-   Preserve token semantics for account confirmation and password reset (JWT payload, expiry windows).
-   Allow signature changes only when the old behavior is clearly janky and the change is documented as a parity delta.

## Improvement backlog (parity deltas)

-   Normalize response shapes so all endpoints return `{ message, data }` consistently (some routes return extra nested objects).
-   Consolidate email template selection into a single provider boundary; currently spread across multiple services.
-   Standardize token delivery (body vs headers) for reset/confirm flows.
-   Replace memory-cache usage in stats with provider-backed caching and fix stale cache invalidation.

## Feature specs (current behavior)

### Auth

-   `POST /api/auth/login`
    -   Auth: public
    -   Inputs: `{ email, password }`
    -   Success: `200`, message `Login successful.`; session cookie set
    -   Errors: `401` on invalid credentials
-   `GET /api/auth/logout`
    -   Auth: public
    -   Success: `200`, message `Logout successful.`
-   `POST /api/auth/password/forgot`
    -   Auth: public
    -   Inputs: `{ email }`
    -   Success: `200`, message `Send reset email successful.`
-   `PATCH /api/auth/password/change`
    -   Auth: authenticated
    -   Inputs: `{ oldPassword, newPassword }`
    -   Success: `200`, message `Reset password successful.`
-   `POST /api/auth/password/reset`
    -   Auth: reset token in header
    -   Inputs: `{ password }`
    -   Success: `200`, message `Reset password successful.`
-   `POST /api/auth/confirm/:token`
    -   Auth: public
    -   Inputs: `:token` path param
    -   Success: `200`, message `Confirm account successful.`
    -   Errors: `401` for invalid or mismatched token
-   `GET /api/auth/confirm/resend`
    -   Auth: authenticated
    -   Success: `200`, message `Send confirmation email successful.`
    -   Errors: `422` if already confirmed, `428` if token missing

### Account

-   `GET /api/account/self`
    -   Auth: authenticated + authorized
    -   Success: `200`, message `Account retrieval successful.`, data is account JSON (password stripped)
-   `POST /api/account/`
    -   Auth: public
    -   Inputs: account profile fields; optional `token` in body for invited accounts
    -   Success: `200`, message `Account creation successful.`
    -   Errors: `409` on existing account, `422` on validation
-   `POST /api/account/invite`
    -   Auth: authenticated + authorized (admin)
    -   Inputs: `{ email, accountType }`
    -   Success: `200`, message `Account invitation successful.`
-   `GET /api/account/invite`
    -   Auth: authenticated + authorized (admin)
    -   Success: `200`, message `Invite retrieval successful.`, data `{ invites: [...] }`
-   `PATCH /api/account/:id`
    -   Auth: authenticated + authorized (`:self` or `:all`)
    -   Inputs: partial account fields
    -   Success: `200`, message `Account update successful.`

### Hacker

-   `GET /api/hacker/self`
    -   Auth: authenticated + authorized
    -   Success: `200`, message `Hacker retrieval successful.`
-   `POST /api/hacker/`
    -   Auth: authenticated + authorized
    -   Inputs: `application` payload + `accountId`
    -   Success: `200`, message `Hacker creation successful.`
    -   Side effects: status defaults to Applied; email sent if configured
-   `PATCH /api/hacker/status/:id`
    -   Auth: authenticated + authorized (admin)
    -   Inputs: `{ status }`
    -   Success: `200`, message `Hacker update successful.`

### Team

-   `POST /api/team/`
    -   Auth: authenticated + authorized (hacker)
    -   Inputs: `{ name, projectName, devpostURL? }`
    -   Success: `200`, message `Team creation successful.`
-   `PATCH /api/team/join/`
    -   Auth: authenticated + authorized (hacker)
    -   Inputs: `{ name }`
    -   Success: `200`, message `Team join successful.`
    -   Errors: `404` if team not found, `409` if full or already a member
-   `PATCH /api/team/leave/`
    -   Auth: authenticated + authorized (hacker)
    -   Success: `200`, message `Removal from team successful.`
-   `GET /api/team/:id`
    -   Auth: authenticated + authorized (`:all`)
    -   Success: `200`, message `Team retrieval successful.`, data `{ team, members }`

### Volunteer

-   `POST /api/volunteer/`
    -   Auth: authenticated + authorized
    -   Inputs: `{ accountId }`
    -   Success: `200`, message `Volunteer creation successful.`
    -   Errors: `403` if account unconfirmed, `409` if account type mismatch
-   `GET /api/volunteer/:id`
    -   Auth: authenticated + authorized
    -   Success: `200`, message `Volunteer found by id`

## Provider interface list (external integrations)

-   EmailProvider
    -   `send(mailData)`
    -   `sendMultiple(mailData)`
    -   `render(templatePath, context)`
-   StorageProvider
    -   `upload(file, path)`
    -   `download(path)`
    -   `delete(path)`
    -   `exists(path)`
    -   `getPublicUrl(path)`
-   QRCodeProvider
    -   `generate(data, options)`
-   TokenSigner
    -   `sign(payload, options)`
    -   `verify(token)`
-   PasswordHasher
    -   `hash(password)`
    -   `compare(password, hash)`
-   CacheProvider
    -   `get(key)`
    -   `set(key, value, ttl)`
    -   `del(key)`

## Scenario tests + deltas

-   `tests/scenario/phase2.spec.js` (removed in Phase 10 cleanup)
    -   Scenario: invite email link generation includes token + accountType; uses HTTP for localhost.
    -   Scenario: confirmation email link uses HTTPS for non-localhost and hacker subject.
    -   Scenario: mock storage URL uses `mock://` scheme with bucket name.
    -   Deltas: none recorded for these flows.

## Sources

-   Routes: `routes/api/auth.js`, `routes/api/account.js`, `routes/api/hacker.js`, `routes/api/team.js`, `routes/api/volunteer.js`
-   Tests: `tests/account.test.js`, `tests/hacker.test.js`, `tests/team.test.js`, `tests/volunteer.test.js`
