# Plan: eval skill (#104) and eval rule (#105)

Goal: add a repo-local `eval` skill that settles with the user which behavior to grade, writes the case following the gotchas in memory, and hands it to `eval-runner` (#103, done) until it passes 3 of 3. Then add a repo rule that makes `plan` include an eval step for plugin changes and makes `issue finish` run the affected cases.

Issues: [#104](../issues/104-eval-skill.md), [#105](../issues/105-eval-rule.md)

Order: #105 depends on #104, so two branches and two PRs: `feat/eval-skill` first, then `feat/eval-rule` cut from `main` after #104 merges. Nothing in either touches `plugins/dev-kit/`, so the vision gate for new components does not apply.

## Part 1: #104 `eval` skill (branch `feat/eval-skill`)

- [ ] 1. Write the skill
  - What: new `.claude/skills/eval/SKILL.md` (frontmatter `name: eval`, a `description` that triggers on "write/add an eval", "grade this behavior", "eval for X"). Body, in order:
    1. Read `docs/memory/skill-evals.md` first.
    2. Settle with the user, one batched question: which behavior to grade, and whether the case grades output or triggering. Facts findable in the repo (existing cases for the component under `plugins/dev-kit/evals/<component>-*`) are looked up, never asked.
    3. Write `plugins/dev-kit/evals/<component>-<behavior>/` with `case.yaml` (copy the shape of `grill-vague-request/case.yaml`, `schema_version: "1.1"`), `prompt.md`, `graders/` and `fixture.sh` only when the case needs files. Rules from memory: grade end state with a `regex` grader on `target: {source: file, path}`, never a `tool_used` `Edit`; a `tool_used` `input_match` names the step's action, not a bare file name; name the skill in the prompt when the case grades output; put earlier interview rounds in the prompt, since a case is one session; list `Bash` in `allowed_tools` only if the case needs it.
    4. Spawn `eval-runner` with the case, 3 runs and the flags the case needs (`--scaffold` when `fixture.sh` exists, `--allow-tools Edit Write` for cases that write files, `--judge-model sonnet`).
    5. Below 3 of 3: fix the case or the skill from the agent's diagnosis (grader miss or judge miss → the case; skill miss → the skill, after asking the user), run again; ask the user when it is unclear which one to fix.
    6. New gotchas in the agent's report are written by this session to `docs/memory/skill-evals.md` (one line, with the issue number).
  - Done when: `claude plugin validate --strict .` passes, and `grep -c` finds each of `skill-evals.md`, `eval-runner`, `tool_used`, `regex`, `--scaffold`, `3 of 3` and `skill-evals.md` write-back at least once in the file.
- [ ] 2. Document it
  - What: `README.md`, in the eval section next to the `eval-runner` paragraph: one short paragraph naming `.claude/skills/eval/` (repo-local, not shipped with the plugin). `CHANGELOG.md` under `## Unreleased`: one `- Added: ... (#104)` bullet in the style of the lines around it. The skill list at `README.md` for plugin skills and `docs/vision.md` stay as they are.
  - Done when: `grep -c "skills/eval" README.md` prints 1 or more and `grep -n "(#104)" CHANGELOG.md` shows one line under `## Unreleased`.
- [ ] 3. Run the checks
  - What: no file changes.
  - Done when: `node --test tests/hooks.test.mjs` passes, and `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` both pass.
- [ ] 4. Acceptance run, in a new session (skills and agents created mid-session are not loaded)
  - What: commit step 1-3 first (ask the user), because `record` refuses a dirty tree. Pick one real behavior with no case yet (candidates, to settle with the user: `issue finish` runs checks before review, or `review` reports a missing test; I will check `plugins/dev-kit/evals/` for the gap before proposing). Invoke the skill on it. Check the case has no `tool_used` grader on a file's final content.
  - Done when: `eval-runner` reports 3/3 for the new case and `docs/evals/history.jsonl` has the recorded entry.
- [ ] 5. Review and PR commands
  - What: run the `review` skill, then show the exact commit, push and PR commands and wait for the user's yes.

## Part 2: #105 `.claude/rules/evals.md` (branch `feat/eval-rule`, after #104 merges)

- [ ] 6. Confirm how the rule loads
  - What: Claude Code loads `.claude/rules/*.md` without a `paths:` frontmatter at session start, as project rules. Check this against the docs (`claude-code-guide` agent) before relying on it; if it does not load on its own, add a `CLAUDE.md` with one line linking the rule.
  - Done when: the answer is written in the PR description, and `CLAUDE.md` exists only if it was needed.
- [ ] 7. Write the rule
  - What: new `.claude/rules/evals.md`, short and imperative:
    - When a branch changes `plugins/dev-kit/skills`, `agents` or `hooks`, the plan gets a step that uses the `eval` skill for the changed behavior. A change limited to `docs/`, `README.md`, `CHANGELOG.md` or `scripts/` adds no eval step.
    - At `issue finish`, run the affected cases through `eval-runner`, 3 runs each: cases by folder prefix (`plugins/dev-kit/skills/grill/` → `grill-*`); a changed hook or agent → the cases whose files mention it (`grep -l` over `plugins/dev-kit/evals/`); none found → ask the user. New cases run too. The full suite stays in the weekly CI run.
    - Pass bar: 3 of 3. A lower score is diagnosed and run again, never reported as passed.
  - Done when: `grep -c` finds `eval-runner`, `3 of 3`, `grill-*` and `docs/` in the file.
- [ ] 8. Changelog
  - What: `CHANGELOG.md` under `## Unreleased`: one `- Added: ... (#105)` bullet.
  - Done when: `grep -n "(#105)" CHANGELOG.md` shows one line under `## Unreleased`.
- [ ] 9. Run the checks
  - What: same commands as step 3.
  - Done when: all three pass.
- [ ] 10. Acceptance run, in a new session
  - What: (a) ask the session to plan a one-line change to `plugins/dev-kit/skills/grill/SKILL.md` (throwaway branch, not committed): the plan has an eval step and, at finish, only `grill-*` cases run. (b) Plan a change limited to `docs/`: no eval step.
  - Done when: both observed and the outcomes are noted in the PR description. This is a manual check; per the issue there is no eval for the rule.
- [ ] 11. Review and PR commands
  - What: run the `review` skill, then show the commit, push and PR commands and wait for the user's yes.

## Risks

- Steps 4 and 10 spend real sessions (about 3 per case) and need a fresh session to load the new skill and rule.
- On Windows the evals have no shell, so a case that needs `Bash` only proves itself on Linux (#93); choose the acceptance behavior so it does not need `Bash`.
- 3 of 3 can be hard to reach on judge-graded cases (several existing ones sit at 2 of 3); step 4 may take diagnosis rounds.

## Decisions to confirm

- Which behavior step 4 grades (I propose to look for a gap in `plugins/dev-kit/evals/` and suggest one when we get there).
- Two branches and two PRs, #104 before #105 (my default; one combined PR is the alternative).
