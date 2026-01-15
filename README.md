# hackerAPI

API for registration, live-site

## Modernization

See `docs/modernization-ledger.md` for the rolling plan and checkpoints. Runtime target is Bun.

## Development (current)

```bash
bun install
bun run test
bun run dev
```

Note: tests run with mocked SendGrid/GCS and placeholder JWT/COOKIE secrets by default, but still require MongoDB.

## How to use and contribute

See documentation here: <https://docs.mchacks.ca>

## Deploy

[![Deploy](https://www.herokucdn.com/deploy/button.svg)](https://heroku.com/deploy)
