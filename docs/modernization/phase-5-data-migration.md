# Phase 5 - Data Migration + Import

Date: 2026-01-17
Owner: TBD

## Collection mapping
| Mongo collection | Convex table |
| --- | --- |
| accounts | accounts |
| hackers | hackers |
| teams | teams |
| travels / travel | travel |
| sponsors | sponsors |
| staff / staffs | staff |
| volunteers | volunteers |
| roles | roles |
| rolebindings | roleBindings |
| settings | settings |
| emailtemplates | emailTemplates |
| buses | buses |
| accountconfirmationtokens | accountConfirmationTokens |
| passwordresettokens | passwordResetTokens |

## Legacy ID strategy
Convex import cannot preserve Mongo ObjectIds, so each record is imported with:
- `legacyId` (the Mongo `_id` string)
- `legacyAccountId`, `legacyHackerId`, `legacyTeamId`, etc. for references

After import, `convex/migrations.ts` backfills the real Convex ID references from the legacy fields.

## Scripts
All scripts live in `scripts/migrate`:
- `export-mongo.ts`: export raw Mongo docs to JSONL (adds `legacyId`).
- `transform-mongo.ts`: transform raw exports into Convex import JSONL.
- `import-convex.ts`: runs `bunx convex import` for each table.
- `backfill-relationships.ts`: fills Convex ID references using legacy mappings.
- `verify-parity.ts`: compares counts + validates key relationships using Convex export.

### Typical runbook (local)
1. Start Convex dev: `CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable`
2. Export Mongo:
   - `MONGO_URI="mongodb://..." bun run scripts/migrate/export-mongo.ts`
3. Transform:
   - `bun run scripts/migrate/transform-mongo.ts`
4. Import:
   - `bun run scripts/migrate/import-convex.ts --replace`
5. Backfill references:
   - `bun run scripts/migrate/backfill-relationships.ts`
6. Export Convex data:
   - `bunx convex export --path scripts/migrate/out/convex-export`
7. Validate parity:
   - `bun run scripts/migrate/verify-parity.ts`

## Notes
- `convex/schema.ts` includes temporary `legacy*` fields + indexes for migration.
- If counts or reference checks fail, re-run backfill after correcting legacy IDs.
