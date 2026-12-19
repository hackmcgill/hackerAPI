# Phase 4 - Convex Foundations

Date: 2026-01-17
Owner: TBD

## Convex initialization
- `CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable` spins up a local deployment without interactive login.
- `.env.local` is created with `CONVEX_DEPLOYMENT` and `CONVEX_URL` (gitignored).
- For CI or shared deployments, use `CONVEX_DEPLOY_KEY` or `bunx convex login` when ready to link a real project.

## Schema + indexes
Schema lives in `convex/schema.ts` and mirrors the Mongoose models:
- Tables: `accounts`, `hackers`, `teams`, `travel`, `sponsors`, `staff`, `volunteers`, `roles`, `roleBindings`, `settings`, `emailTemplates`, `buses`, `accountConfirmationTokens`, `passwordResetTokens`.
- Key indexes:
  - `accounts.by_email`
  - `hackers.by_account`, `hackers.by_status`, `hackers.by_team`
  - `teams.by_name`
  - `travel.by_account`, `travel.by_hacker`, `travel.by_status`
  - `roles.by_name`, `roleBindings.by_account`
  - `emailTemplates.by_name`, `accountConfirmationTokens.by_email`
- All tables include `createdAt` and `updatedAt` timestamps for migration + audit hooks.

## First query/mutation
- `convex/accounts.ts` adds `getByEmail` (query) and `create` (mutation).
- `scripts/convex-smoke.ts` exercises both against a local deployment.

## Auth strategy + flow mapping
Decision: keep email/password auth for parity, backed by Convex data + session tokens.
- Identity source: `accounts` table (password hash stored in `password`).
- Sessions: issue short-lived tokens, store session metadata in a new `sessions` table (to be added in Phase 6 when wiring TanStack Start).
- Role access: `roleBindings` continues to map accounts -> roles -> routes.

Current flows to map:
- Login (`POST /auth/login`) -> `auth.login` mutation: verify password, issue token.
- Logout (`GET /auth/logout`) -> `auth.logout` mutation: revoke token.
- Password reset (`/auth/password/*`) -> use `passwordResetTokens` table + email provider.
- Account confirmation (`/auth/confirm/*`) -> use `accountConfirmationTokens` + email provider.

## File storage strategy
- Replace GCS with Convex file storage (`ctx.storage`).
- Store storage IDs on records (e.g., resume file ID alongside legacy URL during migration).
- Serve files via Convex HTTP actions with authorization gates.

## Provider interfaces
`packages/providers` defines interfaces and local stand-ins:
- `EmailProvider` + `LocalEmailProvider`
- `StorageProvider` + `LocalStorageProvider`
- `IdentityProvider` + `StaticIdentityProvider`

These will be wired into Convex actions/mutations in Phase 6 and replace direct SendGrid/GCS calls.
