// Type-checks every ```ts and ```tsx code example in every skill against the locked versions of
// @laudrohq/sdk, @laudrohq/site-kit and @laudrohq/contracts. A wrong field, a wrong argument or a
// wrong import fails here, with the Markdown file and line.
//
// An example may use the names in test/examples/globals.d.ts without declaring them. Imports from
// `@/lib/*` resolve to test/examples/stubs/lib/, a copy of the `laudro init` template's exports.
// `@/components/*` resolve to test/examples/stubs/components/, components an example writes.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { it } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const out = path.join(root, ".cache", "examples");
const stubs = path.join(root, "test", "examples");

/** Every ts/tsx fence of every skill: where it is, and its code. */
function examples() {
  const list = [];
  for (const skill of readdirSync(path.join(root, "skills"))) {
    const dir = path.join(root, "skills", skill);
    const refs = existsSync(path.join(dir, "references"))
      ? readdirSync(path.join(dir, "references")).map((f) => `references/${f}`)
      : [];
    for (const rel of ["SKILL.md", ...refs].filter((f) => f.endsWith(".md"))) {
      const text = readFileSync(path.join(dir, rel), "utf8");
      for (const m of text.matchAll(/^```(tsx?)[^\n]*\n([\s\S]*?)^```/gm)) {
        const line = text.slice(0, m.index).split("\n").length + 1; // first line of the code
        list.push({ md: `skills/${skill}/${rel}`, line, ext: m[1], code: m[2] });
      }
    }
  }
  return list;
}

it("type-checks the code examples", () => {
  const list = examples();
  assert.ok(list.length > 5, `only ${list.length} examples found`);

  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const where = new Map(); // generated file -> its example
  list.forEach((ex, i) => {
    const file = `example-${i}.${ex.ext}`;
    // `export {}` makes each example a module, so top-level await works and names do not clash.
    writeFileSync(path.join(out, file), `${ex.code}\nexport {};\n`);
    where.set(file, ex);
  });
  writeFileSync(
    path.join(out, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          noUncheckedIndexedAccess: true,
          target: "es2022",
          module: "preserve",
          moduleResolution: "bundler",
          jsx: "react-jsx",
          lib: ["es2023", "dom"],
          types: ["node"],
          skipLibCheck: true,
          noEmit: true,
          paths: {
            "@/lib/*": [path.join(stubs, "stubs", "lib", "*")],
            "@/components/*": [path.join(stubs, "stubs", "components", "*")],
            "next/navigation": [path.join(stubs, "stubs", "next-navigation.d.ts")],
          },
        },
        files: [path.join(stubs, "globals.d.ts"), ...where.keys()],
      },
      null,
      2,
    ),
  );

  const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
  const res = spawnSync(process.execPath, [tsc, "-p", out, "--pretty", "false"], {
    encoding: "utf8",
  });
  const errors = `${res.stdout}${res.stderr}`
    .split("\n")
    .filter((l) => l.trim())
    .map((l) => {
      // example-3.ts(12,5): error TS2339: ... -> skills/x/references/y.md:40: error TS2339: ...
      const m = /(example-\d+\.tsx?)\((\d+),\d+\): (.*)$/.exec(l);
      const ex = m && where.get(m[1]);
      return ex ? `${ex.md}:${ex.line + Number(m[2]) - 1}: ${m[3]}` : l;
    });
  assert.equal(res.status, 0, `code examples do not type-check:\n${errors.join("\n")}`);
});
