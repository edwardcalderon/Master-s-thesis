#!/usr/bin/env sh
set -eu

root_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
cd "$root_dir"
temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT HUP INT TERM

node "$root_dir/scripts/check-browser-model-parity.mjs" "$temp_dir/browser-results.json"
python3 "$root_dir/scripts/compare-browser-model-parity.py" "$temp_dir/browser-results.json"
