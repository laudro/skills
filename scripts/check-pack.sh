#!/bin/sh
# Proves each packed skill holds only SKILL.md, references/*, LICENSE, README.md, CHANGELOG.md and
# package.json. Run from the repo root: sh scripts/check-pack.sh
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

for dir in "$root"/skills/*/; do
  name="$(basename "$dir")"
  rm -f "$tmp"/*.tgz
  (cd "$dir" && pnpm pack --pack-destination "$tmp" >/dev/null)
  tgz="$(ls "$tmp"/*.tgz)"
  bad="$(tar tzf "$tgz" | sed 's#^package/##' | grep -v -E '^(references/.+\.md|SKILL\.md|README\.md|CHANGELOG\.md|LICENSE|package\.json)$' || true)"
  if [ -n "$bad" ]; then
    echo "FAIL: unexpected files in the $name tarball:" >&2
    echo "$bad" >&2
    exit 1
  fi
  for need in SKILL.md README.md LICENSE package.json; do
    if ! tar tzf "$tgz" | grep -qx "package/$need"; then
      echo "FAIL: $need is missing from the $name tarball" >&2
      exit 1
    fi
  done
  if ! tar xzOf "$tgz" package/LICENSE | grep -q "MIT No Attribution"; then
    echo "FAIL: the $name tarball is not MIT-0" >&2
    exit 1
  fi
  echo "$name tarball ok"
done
