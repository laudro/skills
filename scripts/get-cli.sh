#!/bin/sh
# Downloads the laudro CLI release named in .laudro-cli-version (from github.com/laudro/cli),
# checks its sha256 against the release's checksums.txt, and prints the path of the binary.
# The binary is kept in .cache/cli/<version>/, so a second run does not download again.
# Renovate bumps .laudro-cli-version when a new CLI is released.
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
version="$(tr -d ' \n' < "$root/.laudro-cli-version")"
dir="$root/.cache/cli/$version"
bin="$dir/laudro"

if [ -x "$bin" ]; then
  echo "$bin"
  exit 0
fi

case "$(uname -s)" in
  Linux) os=linux ;;
  Darwin) os=darwin ;;
  *) echo "get-cli: unsupported OS $(uname -s)" >&2; exit 1 ;;
esac
case "$(uname -m)" in
  x86_64 | amd64) arch=amd64 ;;
  arm64 | aarch64) arch=arm64 ;;
  *) echo "get-cli: unsupported CPU $(uname -m)" >&2; exit 1 ;;
esac

asset="laudro_${os}_${arch}.tar.gz"
base="https://github.com/laudro/cli/releases/download/v$version"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

curl -fsSL -o "$tmp/$asset" "$base/$asset"
curl -fsSL -o "$tmp/checksums.txt" "$base/checksums.txt"

want="$(grep " $asset\$" "$tmp/checksums.txt" | cut -d ' ' -f 1)"
if command -v sha256sum >/dev/null 2>&1; then
  got="$(sha256sum "$tmp/$asset" | cut -d ' ' -f 1)"
else
  got="$(shasum -a 256 "$tmp/$asset" | cut -d ' ' -f 1)"
fi
if [ -z "$want" ] || [ "$want" != "$got" ]; then
  echo "get-cli: sha256 of $asset does not match checksums.txt" >&2
  exit 1
fi

mkdir -p "$dir"
tar -xzf "$tmp/$asset" -C "$tmp"
mv "$tmp/laudro" "$bin"
chmod +x "$bin"
echo "$bin"
