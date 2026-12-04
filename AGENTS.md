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
