#!/bin/bash
set -euo pipefail
: "${BETA_OWNER_KEY:?Missing owner key}" "${BETA_OWNER_EMAIL:?Missing owner email}" "${DATABASE_URL:?Missing database}"
[[ "$EMAIL_PROVIDER" = disabled && "$APP_DEPLOYMENT" = production ]]
mkdir -p "$LOCAL_STORAGE_DIR"
(cd packages/database && ./node_modules/.bin/prisma migrate deploy && node --import tsx scripts/beta-template.ts)
(cd apps/worker && exec node --import tsx src/index.ts) &
worker=$!
(cd apps/renderer && exec node --import tsx src/index.ts) &
renderer=$!
(cd apps/web && exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}") &
web=$!
trap 'kill "$worker" "$renderer" "$web" 2>/dev/null || true' EXIT
wait -n
exit 1
