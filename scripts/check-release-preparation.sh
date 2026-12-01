#!/usr/bin/env sh
set -eu

base_ref=""
if [ "${1:-}" = "--base" ]; then
  base_ref="${2:?Missing base ref after --base}"
fi

root_dir=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
temp_dir=$(mktemp -d)
trap 'rm -rf "$temp_dir"' EXIT HUP INT TERM

if [ -n "$base_ref" ]; then
  # Compare endpoint trees, not the merge base: equivalent snapshots may already be
  # present on both diverged histories and should not be classified as new release scope.
  git -C "$root_dir" diff --no-renames --name-only "$base_ref" HEAD > "$temp_dir/changed.txt"
  before_ref="$base_ref"
  after_ref="HEAD"
else
  git -C "$root_dir" diff --cached --no-renames --name-only --diff-filter=ACMRTD > "$temp_dir/changed.txt"
  before_ref="HEAD"
  after_ref=INDEX
fi

snapshot_file() {
  source_ref=$1
  source_path=$2
  destination=$3
  if [ "$source_ref" = "INDEX" ]; then
    object=":$source_path"
  else
    object="$source_ref:$source_path"
  fi
  mkdir -p "$(dirname -- "$destination")"
  if ! git -C "$root_dir" show "$object" > "$destination" 2>/dev/null; then
    : > "$destination"
  fi
}

mkdir "$temp_dir/before" "$temp_dir/after"
for source_path in VERSION package.json thesis/main.tex thesis/es/main.tex apps/web/ui-versions/current.json release-state.json release-patch-state.json; do
  snapshot_file "$before_ref" "$source_path" "$temp_dir/before/$source_path"
  snapshot_file "$after_ref" "$source_path" "$temp_dir/after/$source_path"
done

# These files can change through manuscript-to-site synchronization. Snapshot them so
# the scope checker can distinguish generated thesis copy from independent UI edits.
while IFS= read -r source_path; do
  case "$source_path" in
    apps/web/src/locales/en.json|apps/web/src/locales/es.json|packages/content/src/locales/en.json|packages/content/src/locales/es.json)
      snapshot_file "$before_ref" "$source_path" "$temp_dir/before/files/$source_path"
      snapshot_file "$after_ref" "$source_path" "$temp_dir/after/files/$source_path"
      ;;
  esac
done < "$temp_dir/changed.txt"

node "$root_dir/scripts/check-release-preparation.mjs" "$temp_dir"
