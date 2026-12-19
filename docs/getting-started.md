# How to get started

## What you will need before you can use this

-   Bun (runtime + package manager)
-   Convex CLI access for local dev (`bunx convex dev`)

## Setting up this repo (modernized stack)

1. Clone the repository: `git clone https://github.com/hackmcgill/hackerAPI.git`
2. Install Bun: <https://bun.sh/docs/installation>
3. Install dependencies: `bun install`
4. Start Convex dev (creates `.env.local`): `CONVEX_AGENT_MODE=anonymous bunx convex dev --tail-logs disable`
5. Start the web app: `bun --cwd apps/web dev`

Environment defaults live in `apps/web/.env.example`. Copy to `apps/web/.env` for local overrides.

## Testing

-   Convex smoke + scenario tests: `bun run test:convex`
-   Web app tests: `bun --cwd apps/web test`
