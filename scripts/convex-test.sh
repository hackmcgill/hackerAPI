#!/usr/bin/env bash
set -euo pipefail

export CONVEX_AGENT_MODE="${CONVEX_AGENT_MODE:-anonymous}"

bunx convex dev --tail-logs disable &
CONVEX_PID=$!

cleanup() {
    if kill -0 "$CONVEX_PID" 2>/dev/null; then
        kill "$CONVEX_PID"
    fi
}
trap cleanup EXIT

get_convex_url() {
    if [[ -f .env.local ]]; then
        sed -n 's/^CONVEX_URL=//p' .env.local | tail -n 1 | sed 's/^"//;s/"$//'
    fi
}

convex_url=""
for _ in {1..60}; do
    convex_url="$(get_convex_url || true)"
    if [[ -n "$convex_url" ]]; then
        if curl --silent --output /dev/null "$convex_url"; then
            break
        fi
    fi
    sleep 1
done

if [[ -z "$convex_url" ]]; then
    echo "CONVEX_URL was not written to .env.local."
    exit 1
fi

if ! curl --silent --output /dev/null "$convex_url"; then
    echo "Convex dev server did not become ready at $convex_url."
    exit 1
fi

bun test tests/convex/convex-smoke.test.ts tests/scenario/phase6.test.ts
