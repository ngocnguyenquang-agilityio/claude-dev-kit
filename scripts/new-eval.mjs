#!/usr/bin/env node
// Scaffolds an eval case with the files every case needs, so a new case starts valid.
//
//   node scripts/new-eval.mjs <component>-<behavior> --preset read|write|agent|bash [--fixture] [--root DIR]
//
// The name must start with a known component and a dash, as the eval rule maps a
// skill to its cases by that prefix. The preset sets allowed_tools, each one
// adding to the one before: read, write (Write, Edit), agent (Agent), bash (Bash).
// It writes prompt.md and graders/skill-fired.md under plugins/dev-kit/evals/<name>/.
// With --fixture it also writes case.yaml and an executable fixture.sh stub.
// Nothing is written when the name, the preset or the folder is wrong.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function option(name, fallback) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1];
}

const root = path.resolve(option("--root", path.join(path.dirname(fileURLToPath(import.meta.url)), "..")));

function fail(message) {
  console.error(message);
  process.exit(1);
}

const COMPONENTS = ["debug", "grill", "handoff", "issue", "memory", "plan", "review", "ship"];
const PRESETS = {
  read: ["Read", "Glob", "Grep", "Skill"],
  write: ["Read", "Glob", "Grep", "Skill", "Write", "Edit"],
  agent: ["Read", "Glob", "Grep", "Skill", "Write", "Edit", "Agent"],
  bash: ["Read", "Glob", "Grep", "Skill", "Write", "Edit", "Agent", "Bash"],
};

function usage() {
  fail(
    "Usage:\n" +
      "  node scripts/new-eval.mjs <component>-<behavior> --preset read|write|agent|bash [--fixture] [--root DIR]\n" +
      `Components: ${COMPONENTS.join(", ")}`,
  );
}

// Option values are not positionals, so skip the token after each option that takes one.
const valued = new Set(["--preset", "--root"]);
const positional = process.argv.slice(2).filter((arg, i, all) => !arg.startsWith("--") && !valued.has(all[i - 1]));
const name = positional[0];
if (!name || positional.length > 1) usage();

const component = COMPONENTS.find((c) => name.startsWith(`${c}-`) && name.length > c.length + 1);
if (!component) fail(`Name "${name}" must be <component>-<behavior> with component one of: ${COMPONENTS.join(", ")}`);
if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) fail(`Name "${name}" may only hold lowercase letters, digits and dashes`);

const preset = option("--preset");
if (!preset) fail(`Missing --preset. Presets: ${Object.keys(PRESETS).join(", ")}`);
if (!Object.hasOwn(PRESETS, preset)) fail(`Unknown preset "${preset}". Presets: ${Object.keys(PRESETS).join(", ")}`);

const withFixture = process.argv.includes("--fixture");
const caseDir = path.join(root, "plugins", "dev-kit", "evals", name);
if (fs.existsSync(caseDir)) fail(`Case folder already exists: ${caseDir}`);

// Same vocabulary as KNOWN in eval-history.mjs; llm-judge is left to the author.
const tags = [];
// Every preset above read puts Write and Edit in allowed_tools, which is what `writes` means.
if (preset !== "read") tags.push("writes");
if (preset === "bash") tags.push("bash");
if (withFixture) tags.push("scaffold");

const files = [
  [
    "prompt.md",
    `---\nmax_turns: 10\nallowed_tools: [${PRESETS[preset].join(", ")}]\ntags: [${tags.join(", ")}]\n---\n\nTODO: write the prompt that should make the ${component} skill fire.\n`,
  ],
  ["graders/skill-fired.md", `---\ntype: tool_used\ntool: Skill\ninput_match: 'dev-kit:${component}'\n---\n`],
];
if (withFixture) {
  files.push(["case.yaml", `schema_version: "1.1"\nname: ${name}\ncontext:\n  scaffold_script: fixture.sh\n`]);
  files.push([
    "fixture.sh",
    `#!/usr/bin/env bash\nset -euo pipefail\n\ncat > package.json <<'JSON'\n{\n  "name": "fixture",\n  "private": true,\n  "scripts": {\n    "test": "node --test"\n  }\n}\nJSON\n`,
    0o755,
  ]);
}

for (const [relative, content, mode] of files) {
  const target = path.join(caseDir, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, mode ? { mode } : undefined);
  if (mode) fs.chmodSync(target, mode);
  console.log(target);
}
