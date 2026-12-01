#!/bin/sh
set -eu

ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
SECRET_DIR="$ROOT/infra/.secrets"
mkdir -p "$SECRET_DIR"
chmod 0700 "$SECRET_DIR"

for name in pb-admin-email pb-admin-password pb-encryption-key smtp-host smtp-port smtp-username smtp-password smtp-from smtp-auth-method smtp-tls; do
  if [ ! -f "$SECRET_DIR/$name" ]; then
    : > "$SECRET_DIR/$name"
  fi
  chmod 0600 "$SECRET_DIR/$name"
done

cd "$ROOT"
docker compose -f infra/docker-compose.yml -f infra/docker-compose.dev.yml --profile maildev up -d --build
printf 'PocketBase: http://localhost:8090\nMailpit:    http://localhost:8025\n'
