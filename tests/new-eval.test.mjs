// Tests for scripts/new-eval.mjs. Each test runs the script as a separate
// process against a throwaway root and checks the files it wrote.
// Run with: node --test tests/new-eval.test.mjs
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const scripts = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const script = path.join(scripts, "new-eval.mjs");
const historyScript = path.join(scripts, "eval-history.mjs");
const made = [];

function makeRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "new-eval-"));
  made.push(root);
  return root;
}

function generate(root, ...args) {
  return spawnSync("node", [script, ...args, "--root", root], { encoding: "utf8" });
}

const evalsDir = (root) => path.join(root, "plugins", "dev-kit", "evals");
const caseDir = (root, name) => path.join(evalsDir(root), name);

// Reads the frontmatter of the written prompt.md as { tools, tags }.
function readPrompt(root, name) {
  const text = fs.readFileSync(path.join(caseDir(root, name), "prompt.md"), "utf8");
  const list = (key) => {
    const match = text.match(new RegExp(`^${key}: \\[(.*)\\]$`, "m"));
    assert.ok(match, `prompt.md has no inline ${key} list`);
    return match[1].split(",").map((item) => item.trim()).filter(Boolean);
  };
  return { tools: list("allowed_tools"), tags: list("tags") };
}

after(() => {
  for (const dir of made) fs.rmSync(dir, { recursive: true, force: true });
});

describe("presets", () => {
  it("read gives only the read tools and no tags", () => {
    const root = makeRoot();
    const result = generate(root, "grill-a", "--preset", "read");
    assert.equal(result.status, 0, result.stderr);
    const { tools, tags } = readPrompt(root, "grill-a");
    assert.ok(tools.includes("Skill") && tools.includes("Read"));
    for (const tool of ["Write", "Edit", "Agent", "Bash"]) assert.ok(!tools.includes(tool), tool);
    assert.deepEqual(tags, []);
  });

  it("write adds Write and Edit, not Agent, and tags writes", () => {
    const root = makeRoot();
    assert.equal(generate(root, "plan-a", "--preset", "write").status, 0);
    const { tools, tags } = readPrompt(root, "plan-a");
    assert.ok(tools.includes("Write") && tools.includes("Edit") && tools.includes("Skill"));
    assert.ok(!tools.includes("Agent") && !tools.includes("Bash"));
    assert.deepEqual(tags, ["writes"]);
  });

  it("agent adds Agent, not Bash, and keeps the write tools", () => {
    const root = makeRoot();
    assert.equal(generate(root, "review-a", "--preset", "agent").status, 0);
    const { tools, tags } = readPrompt(root, "review-a");
    assert.ok(tools.includes("Agent") && tools.includes("Write") && tools.includes("Edit"));
    assert.ok(!tools.includes("Bash"));
    assert.ok(!tags.includes("bash"));
    assert.ok(tags.includes("writes"));
  });

  it("bash adds Bash and tags bash", () => {
    const root = makeRoot();
    assert.equal(generate(root, "ship-a", "--preset", "bash").status, 0);
    const { tools, tags } = readPrompt(root, "ship-a");
    assert.ok(tools.includes("Bash") && tools.includes("Agent") && tools.includes("Write"));
    assert.ok(tags.includes("bash"));
    assert.ok(tags.includes("writes"));
  });

  it("writes the skill-fired grader for the component", () => {
    const root = makeRoot();
    assert.equal(generate(root, "debug-a", "--preset", "read").status, 0);
    const grader = fs.readFileSync(path.join(caseDir(root, "debug-a"), "graders", "skill-fired.md"), "utf8");
    assert.match(grader, /type: tool_used/);
    assert.match(grader, /dev-kit:debug/);
  });
});

describe("--fixture", () => {
  it("writes case.yaml and an executable fixture.sh and adds scaffold", () => {
    const root = makeRoot();
    assert.equal(generate(root, "issue-a", "--preset", "write", "--fixture").status, 0);
    const dir = caseDir(root, "issue-a");
    const yaml = fs.readFileSync(path.join(dir, "case.yaml"), "utf8");
    assert.match(yaml, /name: issue-a/);
    assert.match(yaml, /scaffold_script: fixture\.sh/);
    const fixture = path.join(dir, "fixture.sh");
    assert.ok(fs.readFileSync(fixture, "utf8").startsWith("#!"));
    if (process.platform !== "win32") assert.ok(fs.statSync(fixture).mode & 0o100, "fixture.sh is not executable");
    assert.deepEqual(readPrompt(root, "issue-a").tags, ["writes", "scaffold"]);
  });

  it("is absent without the flag", () => {
    const root = makeRoot();
    assert.equal(generate(root, "issue-b", "--preset", "read").status, 0);
    assert.ok(!fs.existsSync(path.join(caseDir(root, "issue-b"), "case.yaml")));
    assert.ok(!fs.existsSync(path.join(caseDir(root, "issue-b"), "fixture.sh")));
  });
});

describe("generated tags", () => {
  it("are accepted by eval-history flags for every preset", () => {
    const root = makeRoot();
    for (const preset of ["read", "write", "agent", "bash"]) {
      const name = `memory-${preset}`;
      assert.equal(generate(root, name, "--preset", preset, "--fixture").status, 0);
      const result = spawnSync("node", [historyScript, "flags", name, "--root", root], { encoding: "utf8" });
      assert.equal(result.status, 0, `${preset}: ${result.stderr}`);
    }
  });
});

describe("refusals", () => {
  const refused = [
    ["an unknown component", ["nope-a", "--preset", "read"]],
    ["a name with no behavior", ["plan-", "--preset", "read"]],
    ["a bare component", ["plan", "--preset", "read"]],
    ["a missing preset", ["plan-a"]],
    ["an unknown preset", ["plan-a", "--preset", "root"]],
  ];

  for (const [label, args] of refused) {
    it(`refuses ${label} and writes nothing`, () => {
      const root = makeRoot();
      const result = generate(root, ...args);
      assert.equal(result.status, 1);
      assert.ok(result.stderr.length > 0);
      assert.ok(!fs.existsSync(evalsDir(root)));
    });
  }

  it("refuses an existing folder and leaves its files untouched", () => {
    const root = makeRoot();
    const dir = caseDir(root, "plan-a");
    fs.mkdirSync(dir, { recursive: true });
    const prompt = path.join(dir, "prompt.md");
    fs.writeFileSync(prompt, "mine");
    const result = generate(root, "plan-a", "--preset", "bash", "--fixture");
    assert.equal(result.status, 1);
    assert.equal(fs.readFileSync(prompt, "utf8"), "mine");
    assert.deepEqual(fs.readdirSync(dir), ["prompt.md"]);
  });
});
