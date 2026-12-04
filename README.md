# Laudro agent skills

Agent skills for building restaurant websites on the [Laudro](https://laudro.app) API. A skill is a folder with a `SKILL.md` and `references/`. It tells a coding agent (Claude Code, Codex, Cursor and others) the rules: which package to use, what never to do, and how to test.

| Skill                              | npm               | What it covers                                                                                  |
| ---------------------------------- | ----------------- | ----------------------------------------------------------------------------------------------- |
| [`laudro`](skills/laudro/SKILL.md) | `@laudrohq/skill` | A restaurant site on the Laudro API: data, booking requests, forms, webhooks, the `laudro` CLI. |

## Install

- `laudro init` writes the skill into every new site.
- Or copy `skills/laudro/` into `.claude/skills/laudro/` (Claude Code) or `.agents/skills/laudro/`.
- Or install it from npm: `pnpm add -D @laudrohq/skill`, then copy `node_modules/@laudrohq/skill`.

Online, with every reference as Markdown: https://developers.laudro.app/docs/skill.md

## Contributing

Issues and pull requests are welcome. See [CONTRIBUTING.md](https://github.com/laudro/.github/blob/main/CONTRIBUTING.md). Run `pnpm verify` before you open a pull request, and add a changeset (`pnpm changeset`) when a skill changes.

## License

MIT-0 (MIT No Attribution). You may copy the skills into your own projects with no notice. See [LICENSE](LICENSE).
