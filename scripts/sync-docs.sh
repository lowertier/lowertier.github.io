#!/bin/sh
# Copy the user guides and design notes from a lowerTier checkout into content/.
# Usage: scripts/sync-docs.sh [path to lowerTier checkout]   (default: ../lowertier)
set -eu
src="${1:-../lowertier}"
here="$(cd "$(dirname "$0")/.." && pwd)"
test -f "$src/docs/getting-started.md" || { echo "no lowerTier docs at $src" >&2; exit 1; }
# Use Git pathspecs, not shell globs. Local drafts must never enter content.
files=$(git -C "$src" ls-files -- ':(glob)docs/*.md' ':(glob)docs/design/*.md' ':(exclude)docs/lt-fleet.md')
test -n "$files" || { echo "no tracked guides" >&2; exit 1; }
tmp=$(mktemp -d "$here/.sync-docs.XXXXXX")
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/design"
printf '%s\n' "$files" | while IFS= read -r file; do
  test ! -L "$src/$file" || exit 1
  cp "$src/$file" "$tmp/${file#docs/}"
done
rm -rf "$here/content"
mv "$tmp" "$here/content"
echo "synced $(git -C "$src" rev-parse --short HEAD) ($(find "$here/content" -name '*.md' | wc -l | tr -d ' ') files)"
