# AGENTS.md

This repo holds the Laudro agent skills. Each skill is a folder `skills/<name>/` with `SKILL.md`, `references/*.md`, `README.md`, `LICENSE` (MIT-0) and a `package.json`. Each skill is published to npm from its folder (`skills/laudro` is `@laudrohq/skill`).

## Rules

- `SKILL.md` starts with front matter: `name` (the folder name) and a `description` that says when to use the skill.
- Every reference has a front matter `description` (one sentence, ends with a full stop) and is linked from `SKILL.md`.
- Relative links must resolve. Use `example.com` or `localhost` in examples, never a real host, secret or person.
- `<developers site>` is a placeholder on purpose: the Laudro developer site puts its own address there.
- A code example may import only names that `@laudrohq/sdk`, `@laudrohq/site-kit` and `@laudrohq/contracts` export. The tests check it against the versions locked in `pnpm-lock.yaml`.
- Plain, short English. Rules, not essays.
- A skill change needs a changeset: `pnpm changeset`.
- A new skill: its first version is published once by hand, then a maintainer adds the npm trusted publisher (repo `laudro/skills`, workflow `release.yml`, environment `npm`). Until then the release job fails for it.

## Check your work

```sh
pnpm install
pnpm verify   # format, tests, tarball check
```

All of it must pass before a pull request is ready.
