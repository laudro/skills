// Checks every skill in skills/<name>/: front matter and size by the Agent Skills spec
// (https://agentskills.io/specification), one link per reference, links that resolve, no real
// domains or secrets, no Laudro-internal words, and that code examples import only names the
// packages export. The code examples are type-checked in examples.test.mjs, the CLI commands in
// cli.test.mjs.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const skills = readdirSync(path.join(root, "skills"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

/**
 * Words that belong to Laudro's own code and servers. Outside developers never see these, so a
 * skill must not use them. Add a word here when a review finds a new one.
 */
const INTERNAL = [
  [/\bworkers?\b/i, "the Laudro job runner: say what Laudro does, not which server does it"],
  [/\bsite base\b/i, 'internal name: say "the `laudro init` template"'],
  [/@laudro\//, "private package scope: public packages are @laudrohq/*"],
  [/\bfake providers?\b/i, "Laudro's own test setup: say what a demo resto does"],
  [/\bdev_outbox\b/i, "Laudro's own test table"],
  [/\bsupabase\b/i, "Laudro's own database"],
  [/\bmonorepo\b/i, "Laudro's own repo layout"],
  [/(?<![\w./-])(apps|packages)\/[a-z]/, "a path in Laudro's own repo"],
  [/\b(k8s|kubernetes|mash-cluster)\b/i, "Laudro's own hosting"],
  [
    /localhost:(3000|310[01]|3110|3120|3130|3200|32[234]0|5432\d)\b/,
    "a port of Laudro's own dev setup",
  ],
];

/** The front matter of a Markdown file as a map of `key: value` lines. */
function frontMatter(text) {
  const fm = /^---\n([\s\S]*?)\n---\n/.exec(text);
  return Object.fromEntries(
    (fm?.[1] ?? "")
      .split("\n")
      .map((line) => /^([a-z-]+):\s*(.*)$/.exec(line))
      .filter(Boolean)
      .map((m) => [m[1], m[2]]),
  );
}

/** Where the types of each package entry live in node_modules. */
const ENTRIES = {
  "@laudrohq/sdk": ["@laudrohq/sdk", "dist/index.d.ts"],
  "@laudrohq/sdk/core": ["@laudrohq/sdk", "dist/core.d.ts"],
  "@laudrohq/sdk/next": ["@laudrohq/sdk", "dist/next.d.ts"],
  "@laudrohq/sdk/forms": ["@laudrohq/sdk", "dist/forms.d.ts"],
  "@laudrohq/site-kit": ["@laudrohq/site-kit", "dist/index.d.ts"],
  "@laudrohq/site-kit/client": ["@laudrohq/site-kit", "dist/client.d.ts"],
  "@laudrohq/site-kit/server": ["@laudrohq/site-kit", "dist/server.d.ts"],
  "@laudrohq/contracts": ["@laudrohq/contracts", "dist/index.d.ts"],
};

/** The names a .d.ts file exports (its `export { a, b as c }` lists). */
function exportedNames(spec) {
  const [pkg, file] = ENTRIES[spec];
  const dir = path.join(root, "node_modules", pkg);
  // Strip comments first: JSDoc examples hold `export const POST = ...` lines.
  const text = readFileSync(path.join(dir, file), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const names = new Set();
  for (const m of text.matchAll(/export\s+(?:type\s+)?\{([^}]*)\}/g)) {
    for (const part of m[1].split(",")) {
      const name = part
        .trim()
        .replace(/^type\s+/, "")
        .replace(/^.*\sas\s+/, "")
        .trim();
      if (name) names.add(name);
    }
  }
  for (const m of text.matchAll(
    /export\s+(?:declare\s+)?(?:const|function|class|type|interface)\s+(\w+)/g,
  )) {
    names.add(m[1]);
  }
  return names;
}

for (const name of skills) {
  const dir = path.join(root, "skills", name);
  const refs = existsSync(path.join(dir, "references"))
    ? readdirSync(path.join(dir, "references")).filter((f) => f.endsWith(".md"))
    : [];
  const mdFiles = [path.join(dir, "SKILL.md"), ...refs.map((f) => path.join(dir, "references", f))];

  describe(`skills/${name}`, () => {
    it("has SKILL.md with its name and a description", () => {
      const text = readFileSync(path.join(dir, "SKILL.md"), "utf8");
      assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .{40,}\\n---\\n`));
    });

    it("follows the Agent Skills spec for name, description and size", () => {
      const text = readFileSync(path.join(dir, "SKILL.md"), "utf8");
      const fm = frontMatter(text);
      // name: 1-64 chars, a-z 0-9 and single hyphens, not at the start or end, same as the folder.
      assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/, "folder name");
      assert.ok(name.length <= 64, "name is over 64 characters");
      assert.equal(fm.name, name);
      assert.ok(fm.description.length <= 1024, "description is over 1024 characters");
      // The spec: keep SKILL.md under 500 lines and its body under about 5000 tokens.
      assert.ok(text.split("\n").length < 500, "SKILL.md has 500 lines or more");
      const body = text.replace(/^---\n[\s\S]*?\n---\n/, "");
      assert.ok(
        body.length / 4 < 5000,
        `SKILL.md body is about ${Math.round(body.length / 4)} tokens`,
      );
    });

    it("uses no Laudro-internal words", () => {
      const files = [...mdFiles, path.join(dir, "README.md")].filter((f) => existsSync(f));
      for (const file of files) {
        const lines = readFileSync(file, "utf8").split("\n");
        lines.forEach((line, i) => {
          for (const [re, why] of INTERNAL) {
            const m = re.exec(line);
            assert.ok(!m, `${path.relative(dir, file)}:${i + 1}: "${m?.[0]}" (${why})`);
          }
        });
      }
    });

    it("links every reference from SKILL.md", () => {
      const text = readFileSync(path.join(dir, "SKILL.md"), "utf8");
      for (const f of refs) assert.ok(text.includes(`(references/${f})`), f);
    });

    it("gives every reference a one-line description", () => {
      for (const f of refs) {
        const fm = /^---\n([\s\S]*?)\n---\n/.exec(
          readFileSync(path.join(dir, "references", f), "utf8"),
        );
        assert.match(fm?.[1] ?? "", /^description:\s*\S.+\.$/m, f);
      }
    });

    it("has only relative links that resolve", () => {
      for (const file of mdFiles) {
        const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
        for (const m of text.matchAll(/\]\(([^)\s]+)\)/g)) {
          const link = m[1];
          if (/^[a-z][a-z0-9+.-]*:/i.test(link) || link.startsWith("#")) continue;
          const target = path.resolve(path.dirname(file), link.split("#")[0]);
          assert.ok(existsSync(target), `${path.relative(dir, file)} -> ${link}`);
        }
      }
    });

    it("never uses a real domain or secret", () => {
      for (const file of mdFiles) {
        const text = readFileSync(file, "utf8");
        assert.doesNotMatch(text, /lds_live_[A-Za-z0-9]{8,}/, file);
        assert.doesNotMatch(
          text,
          /https?:\/\/(?!example\.com|localhost|api\.example\.com)[a-z0-9.-]+\.[a-z]{2,}/i,
          file,
        );
      }
    });

    it("imports only names that the packages export (code examples)", () => {
      let checked = 0;
      for (const file of mdFiles) {
        const text = readFileSync(file, "utf8");
        for (const fence of text.matchAll(/```tsx?\n([\s\S]*?)```/g)) {
          for (const m of fence[1].matchAll(/import\s+(type\s+)?\{([^}]*)\}\s*from\s*"([^"]+)"/g)) {
            const spec = m[3];
            if (spec.startsWith("@laudrohq/")) assert.ok(ENTRIES[spec], `unknown entry ${spec}`);
            if (!ENTRIES[spec]) continue; // next/cache and other third-party modules
            const names = exportedNames(spec);
            for (const part of m[2].split(",")) {
              const n = part
                .trim()
                .replace(/^type\s+/, "")
                .replace(/\s+as\s+\w+$/, "");
              if (!n) continue;
              assert.ok(names.has(n), `${path.basename(file)}: ${n} from ${spec}`);
              checked++;
            }
          }
        }
      }
      if (name === "laudro") assert.ok(checked > 10, `only ${checked} imports checked`);
    });
  });
}
