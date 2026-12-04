// Checks that every `laudro ...` command in every skill exists in the pinned CLI release
// (.laudro-cli-version), with every flag it names. It reads `laudro <command> --help`.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { it } from "node:test";

const root = path.resolve(import.meta.dirname, "..");

/** Every `laudro ...` in inline code or at the start of a line in a code block. */
function commands() {
  const list = [];
  for (const skill of readdirSync(path.join(root, "skills"))) {
    const dir = path.join(root, "skills", skill);
    const refs = existsSync(path.join(dir, "references"))
      ? readdirSync(path.join(dir, "references")).map((f) => `references/${f}`)
      : [];
    for (const rel of ["SKILL.md", ...refs].filter((f) => f.endsWith(".md"))) {
      const lines = readFileSync(path.join(dir, rel), "utf8").split("\n");
      lines.forEach((line, i) => {
        const where = `skills/${skill}/${rel}:${i + 1}`;
        for (const m of line.matchAll(/`(laudro [^`]+)`/g)) list.push({ where, text: m[1] });
        if (/^\s*laudro /.test(line)) list.push({ where, text: line.trim() });
      });
    }
  }
  return list.map((c) => ({ ...c, text: c.text.replace(/\\\|/g, "|") }));
}

/** `laudro lang add|remove <code> --x` -> [["lang","add"],["lang","remove"]] and ["--x"]. */
function parse(text) {
  const tokens = text.split(/\s+/).slice(1);
  const words = [];
  for (const t of tokens) {
    if (!/^[a-z][a-z0-9|-]*$/.test(t)) break;
    words.push(t.split("|"));
  }
  let paths = [[]];
  for (const alts of words) paths = paths.flatMap((p) => alts.map((a) => [...p, a]));
  const flags = [...text.matchAll(/(?<![\w-])--[a-z][a-z-]*/g)].map((m) => m[0]);
  return { paths, flags };
}

it("names only commands and flags that the pinned CLI has", () => {
  const bin = execFileSync("sh", [path.join(root, "scripts", "get-cli.sh")], {
    encoding: "utf8",
  }).trim();
  const env = { ...process.env, LAUDRO_NO_UPDATE_CHECK: "1", NO_COLOR: "1" };
  const help = new Map();
  const helpOf = (words) => {
    const key = words.join(" ");
    if (!help.has(key)) {
      const res = spawnSync(bin, [...words, "--help"], { encoding: "utf8", env });
      help.set(key, { ok: res.status === 0, text: `${res.stdout}${res.stderr}` });
    }
    return help.get(key);
  };

  const list = commands();
  assert.ok(list.length > 20, `only ${list.length} commands found`);
  const problems = [];
  for (const { where, text } of list) {
    const { paths, flags } = parse(text);
    for (const words of paths) {
      const h = helpOf(words);
      if (!h.ok) {
        problems.push(`${where}: \`laudro ${words.join(" ")}\` is not a command`);
        continue;
      }
      // "Usage:\n  laudro lang add <code> [flags]" -> the command that answered: lang add
      const usage = /Usage:\n\s+laudro\s*([^\n]*)/.exec(h.text)?.[1] ?? "";
      const known = usage.split(/\s+/).filter((t) => /^[a-z][a-z0-9-]*$/.test(t));
      const rest = words.slice(known.length);
      const same = known.every((w, i) => w === words[i]);
      // Cobra answers the parent's help for an unknown subcommand. Extra words are arguments only
      // when the command has no subcommands.
      if (!same || (rest.length > 0 && /Available Commands:/.test(h.text))) {
        problems.push(`${where}: \`laudro ${words.join(" ")}\` is not a command`);
        continue;
      }
      for (const flag of flags) {
        if (!new RegExp(`(^|[\\s,])${flag}(?=[\\s=,]|$)`, "m").test(h.text)) {
          problems.push(`${where}: \`laudro ${known.join(" ")}\` has no flag ${flag}`);
        }
      }
    }
  }
  assert.deepEqual(problems, [], `\n${problems.join("\n")}`);
});
