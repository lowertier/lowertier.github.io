#!/bin/sh
# Copy the user guides and design notes from a lowerTier checkout into content/.
# Usage: scripts/sync-docs.sh [path to lowerTier checkout]   (default: ../lowertier)
set -eu
src="${1:-../lowertier}"
here="$(cd "$(dirname "$0")/.." && pwd)"
test -f "$src/docs/getting-started.md" || { echo "no lowerTier docs at $src" >&2; exit 1; }
rm -rf "$here/content"
mkdir -p "$here/content/design"
for f in "$src"/docs/*.md; do
  case "$(basename "$f")" in lt-fleet.md) continue ;; esac   # operational notes for one test fleet
  cp "$f" "$here/content/"
done
cp "$src"/docs/design/*.md "$here/content/design/"
echo "synced $(git -C "$src" rev-parse --short HEAD) ($(find "$here/content" -name '*.md' | wc -l | tr -d ' ') files)"
