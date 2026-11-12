#!/bin/sh
# Download Panchang from Fontshare into fonts/. The ITF Free Font License allows
# self-hosting for this site but not redistribution, so the file stays out of git.
set -eu
here="$(cd "$(dirname "$0")/.." && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
curl -fsSL -o "$work/panchang.zip" https://api.fontshare.com/v2/fonts/download/panchang
unzip -q -j "$work/panchang.zip" 'Panchang_Complete/Fonts/WEB/fonts/Panchang-Variable.woff2' -d "$work"
mkdir -p "$here/fonts"
mv "$work/Panchang-Variable.woff2" "$here/fonts/"
echo "fonts/Panchang-Variable.woff2"
