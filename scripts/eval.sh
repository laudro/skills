#!/bin/sh
# Runs the agent evals in evals/ with `claude plugin eval`: each case gives an agent a real task on
# a small Laudro site, with and without the skill, and grades what it wrote. Every run is a paid
# model call (about $4 for the whole suite). Needs Claude Code and its login, or ANTHROPIC_API_KEY.
# Extra arguments go to `claude plugin eval`, for example: sh scripts/eval.sh --case booking-form
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
sh scripts/eval-plugin.sh

# --scaffold runs each case's fixture.sh (our own script). Write and Edit are the only tools
# granted beyond the read-only set: no shell, no network.
claude plugin eval . "$@" \
  --scaffold \
  --trust-plugin \
  --no-publish \
  --model "${EVAL_MODEL:-claude-sonnet-5-5}" \
  --judge-model "${EVAL_JUDGE_MODEL:-claude-haiku-5-5}" \
  --threshold "${EVAL_THRESHOLD:-0.8}" \
  --max-cost-usd "${EVAL_MAX_COST_USD:-15}" \
  --allow-tools Write Edit
