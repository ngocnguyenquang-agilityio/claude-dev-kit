# Plan: generator for new eval cases (#118)

Goal: `node scripts/new-eval.mjs <component>-<behavior> --preset read|write|agent|bash [--fixture]` writes the boilerplate of an eval case, so the `eval` skill writes only the prompt text and the behavior's graders.

Issue: `docs/issues/118-eval-case-generator.md`. Branch: `chore/eval-case-generator`.

## Steps

- [x] 1. Add `scripts/new-eval.mjs`
  - **What**: new script, shaped like `scripts/eval-history.mjs` (`option()`, `fail()`, `--root DIR`, no imports of the other scripts since they run top-level code).
    - Known components: `debug`, `grill`, `handoff`, `issue`, `memory`, `plan`, `review`, `ship`. A name that does not start with `<component>-` and a non-empty behavior is refused, and so is an existing folder; both exit 1 with a message and write nothing.
    - Preset to `allowed_tools`: `read` `[Read, Glob, Grep, Skill]`, `write` adds `Write, Edit`, `agent` adds `Agent`, `bash` adds `Bash`. A missing or unknown preset is refused.
    - Writes `prompt.md` (frontmatter `max_turns: 10`, `allowed_tools`, inline `tags: [...]`, body a one-line TODO), `graders/skill-fired.md` (`type: tool_used`, `tool: Skill`, `input_match: 'dev-kit:<component>'`).
    - Tags: `writes` for the `write` preset, `bash` for `bash`, `scaffold` with `--fixture`; `llm-judge` is never added. Take the vocabulary from the `KNOWN` list in `eval-history.mjs:207`. An empty list prints `tags: []`.
    - With `--fixture`, also writes `case.yaml` (`schema_version: "1.1"`, `name`, `context.scaffold_script: fixture.sh`) and an executable `fixture.sh` stub whose `package.json` uses `"test": "node --test"`.
    - Prints each created path.
  - **Done when**: `node scripts/new-eval.mjs grill-demo --preset read --root <temp dir>` exits 0 and the temp folder has `plugins/dev-kit/evals/grill-demo/prompt.md` and `graders/skill-fired.md`; `node scripts/eval-history.mjs flags grill-demo --root <temp dir>` prints no flags and exits 0; a second run of the same command exits 1.

- [x] 2. Add `tests/new-eval.test.mjs`
  - **What**: tests in the style of `tests/eval-history.test.mjs` (spawnSync on the script, `mkdtempSync` under `os.tmpdir()`, cleanup in `after()`). Cases: each preset's `allowed_tools` and tags; `--fixture` writes `case.yaml` and an executable `fixture.sh` and adds `scaffold`; unknown component refused; name with no behavior refused; existing folder refused and left untouched; missing or unknown preset refused; the generated tags are accepted by `eval-history.mjs flags`; a refused run writes nothing.
  - **Done when**: `node --test tests/new-eval.test.mjs` reports all tests pass, 0 fail. A test that asserts on the exact preset lists must read them from the behavior (the written file), not repeat the script's own table.

- [x] 3. Update `.claude/skills/eval/SKILL.md` step 3
  - **What**: step 3 first calls `node scripts/new-eval.mjs <component>-<behavior> --preset <read|write|agent|bash> [--fixture]`, then writes only the prompt text in `prompt.md`, the behavior's graders, and the fixture's content; add `llm-judge` to the tags by hand when a grader has `type: llm`; drop the lines the script now covers (frontmatter shape, `skill-fired.md` body, `case.yaml` shape, plain `node --test`), and keep the grader rules and the "delete `skill-fired.md` when the skill need not fire" note.
  - **Done when**: step 3 names the script and the presets; `grep -c "new-eval.mjs" .claude/skills/eval/SKILL.md` is 1 or more; no rule from `docs/memory/skill-evals.md` that step 3 stated was dropped (read the diff).

- [x] 4. Wire the new test file into CI, README and CHANGELOG
  - **What**: add `tests/new-eval.test.mjs` to the `node --test` line in `.github/workflows/ci.yml:24` (keep that file's line endings) and in `README.md:138-141`; update the README test count and per-file breakdown to the new totals from step 2; add a `CHANGELOG.md` entry for the script and its test count.
  - **Done when**: `grep -rn "eval-history.test.mjs" README.md .github CHANGELOG.md .claude` shows `new-eval.test.mjs` beside every `node --test` command; the README total equals the sum printed by running all four test files.
  - **Watch for**: "Behaviour change shipped without a changelog line or the matching sibling update". The sibling here is the eval skill (step 3) and the README count.

- [x] 5. Checks and acceptance
  - **What**: no file edits, run in this session. Run `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs tests/new-eval.test.mjs`; run `node scripts/new-eval.mjs grill-demo --preset read`, then `claude plugin validate --strict plugins/dev-kit`, then delete `plugins/dev-kit/evals/grill-demo/`; run `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` again.
  - **Done when**: all four test files pass with 0 fail; validate passes for the generated case, for `plugins/dev-kit` and for `.`; `git status` shows no `grill-demo` folder.

## Out of scope

- Rewriting existing cases, and the 30 existing `skill-fired.md` copies.
- `claude plugin eval init`.
- No eval run: the change touches only `scripts/`, `tests/`, `.claude/` and docs, which `.claude/rules/evals.md` exempts.

## Decisions

- Command shape, presets and the files written come from the issue.
- Accepted components: the 7 skills plus `memory` (settled with the user).
- Tags come from the flags; `llm-judge` is added by hand; `max_turns: 10`; the prompt body is a TODO line; the script prints created paths; CI, README and CHANGELOG are updated on this branch (settled with the user, "yes" to the batched defaults).

## Open questions

- None. Line endings of the new files follow the repo's existing files; check `ci.yml` before editing.
