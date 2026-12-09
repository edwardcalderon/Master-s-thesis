#!/usr/bin/env bash
set -euo pipefail

public_base_url="${JUPYTERLITE_PUBLIC_BASE:-/notebook-lab/}"

jupyter lite build \
  --contents notebooks \
  --output-dir apps/web/public/notebook-lab \
  --base-url "$public_base_url" \
  --no-sourcemaps

python3 scripts/prepare-jupyterlite-notebooks.py apps/web/public/notebook-lab
