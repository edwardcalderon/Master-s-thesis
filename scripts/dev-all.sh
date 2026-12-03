#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$ROOT"

pnpm thesis:ui:sync
pnpm --filter @tesis/web run sync:manuscript-copy

exec pnpm exec concurrently \
  --kill-others \
  --names web,app,infra \
  "pnpm --filter @tesis/web exec vite --host 127.0.0.1 --port 5173 --strictPort --force" \
  "EXPO_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090 pnpm --filter @tesis/app exec expo start --web --localhost --port 8081" \
  "sh infra/dev-up.sh --foreground"
