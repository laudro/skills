#!/bin/sh
# Copies the plugin (.claude-plugin and skills/) to .cache/eval-plugin, without evals/. Every eval
# case loads that copy (`plugins:` in its prompt.md). An eval run denies reads in the plugin folder
# that holds the cases, so a skill loaded from the repo root could not read its own references/.
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
out="$root/.cache/eval-plugin"
rm -rf "$out"
mkdir -p "$out"
cp -R "$root/.claude-plugin" "$root/skills" "$out/"
rm -rf "$out"/skills/*/node_modules
