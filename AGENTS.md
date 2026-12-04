# AGENTS.md

This repo holds the Laudro agent skills. Each skill is a folder `skills/<name>/` with `SKILL.md`, `references/*.md`, `README.md`, `LICENSE` (MIT-0) and a `package.json`. Each skill is published to npm from its folder (`skills/laudro` is `@laudrohq/skill`).

## Rules

- `SKILL.md` starts with front matter: `name` (the folder name) and a `description` that says when to use the skill. It follows the [Agent Skills spec](https://agentskills.io/specification): a name of at most 64 characters (`a-z`, `0-9`, single hyphens), a description of at most 1024 characters, and a `SKILL.md` under 500 lines and about 5000 tokens.
- The readers are developers outside Laudro. Never use words from Laudro's own code or servers (the worker, the site base, fake providers, `@laudro/` packages, paths in the Laudro repo). The list is `INTERNAL` in `test/skills.test.mjs`.
- Every reference has a front matter `description` (one sentence, ends with a full stop) and is linked from `SKILL.md`.
- Relative links must resolve. Use `example.com` or `localhost` in examples, never a real host, secret or person.
- `<developers site>` is a placeholder on purpose: the Laudro developer site puts its own address there.
- Every ` ```ts ` and ` ```tsx ` example must type-check against the versions of `@laudrohq/sdk`, `@laudrohq/site-kit` and `@laudrohq/contracts` locked in `pnpm-lock.yaml`. It may use `laudro`, `lang`, `date` and `param` without declaring them (`test/examples/globals.d.ts`). An import from `@/lib/*` must match the `laudro init` template (laudro/site-base); its exports are copied in `test/examples/stubs/lib/`.
- Every `laudro ...` command and flag must exist in the CLI release pinned in `.laudro-cli-version`. The test downloads that release and reads its `--help`. Renovate bumps the pin.
- Plain, short English. Rules, not essays.
- A skill change needs a changeset: `pnpm changeset`.
- A new skill: its first version is published once by hand, then a maintainer adds the npm trusted publisher (repo `laudro/skills`, workflow `release.yml`, environment `npm`). Until then the release job fails for it.

## Check your work

```sh
pnpm install
pnpm verify   # format, tests (spec, words, typed examples, CLI commands), tarball check
```

All of it must pass before a pull request is ready. CI also runs `skills-ref validate`, the reference checker of the spec. A version pull request gets its CI run from the release workflow.

## Agent evals

`evals/` holds eval cases for `claude plugin eval` (the repo root is a Claude Code plugin: `.claude-plugin/plugin.json`). Each case gives an agent a real task on a small site (`evals/_fixture/site.sh`, with the locked `@laudrohq` packages), once with the skill and once without, and graders check the files it wrote. A case passes at a score of 0.8 or more with the skill.

- Run them with `pnpm eval` (all) or `pnpm eval --case booking-form`. Every run is a paid model call: about $4 for the suite, about $0.15 a run.
- CI runs them on the version pull request (the release gate), every Monday, and by hand (Actions > Evals). They need the repository secret `ANTHROPIC_API_KEY`.
- A case loads the skill from `.cache/eval-plugin` (`plugins:` in its `prompt.md`), a copy without `evals/`: an eval run denies reads in the plugin folder that holds the cases, so the skill could not read its `references/`.
- Graders read files at fixed paths, so the prompt names the files. Prefer `regex` graders; use an `llm` grader only for wording, with concrete PASS and FAIL lines.
- When a case fails, run it with `--runs 1 --ablation none --keep-temp` and read `out/trace.jsonl` in the kept folder.
