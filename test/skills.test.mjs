// Checks every skill in skills/<name>/: front matter, one link per reference, links that resolve,
// no real domains or secrets, and that code examples import only names the packages export.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const skills = readdirSync(path.join(root, "skills"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name);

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
