# Eval skill: draft a case with the user and hand it to eval-runner

## Goal

This repo only. Every change to a plugin skill, agent or hook needs an eval, and the rules for writing a good case live only as gotchas in memory. An `eval` skill settles with the user which behavior to grade, writes the case following those gotchas, and passes it to `eval-runner` to hold it to 3 of 3 runs.

## Tasks

- [ ] `.claude/skills/eval/SKILL.md`: read `docs/memory/skill-evals.md` first. Ask which behavior to grade, and whether the case grades output or triggering.
- [ ] Write `plugins/dev-kit/evals/<component>-<behavior>/` with `case.yaml`, `prompt.md`, `graders/` and a `fixture.sh` when needed. Choose graders by end state: a `regex` file grader instead of a `tool_used` `Edit`, and the step's action instead of a bare file name. Name the skill in the prompt when the case grades output.
- [ ] Hand the case to `eval-runner` with the right flags. Below 3 of 3, fix the case or the skill from the agent's diagnosis and run again; ask the user when it is unclear which one to fix.
- [ ] When the agent reports a new gotcha, the main session writes it to `docs/memory/skill-evals.md`.
- [ ] `README.md` and `CHANGELOG.md` under Unreleased.

## Acceptance criteria

- Running the skill for one real behavior that has no case yet produces a case that passes 3 of 3 runs through `eval-runner`, and its result is recorded in `docs/evals/history.jsonl`.
- The new case contains no `tool_used` grader that checks a file's final content.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Changing existing cases.
- Changing `issue` or `plan`.
- An eval for this skill itself.

## Depends on

- #103: the skill hands every run to `eval-runner`.

## Decisions

Settled with `grill` on 2026-12-02 for #103, #104 and #105 together.

### Decisions

- Location: this repo only, as `.claude/skills/eval/` and `.claude/agents/eval-runner.md`. They do not ship with the plugin, so the `docs/vision.md` gate for new components does not apply.
- Scope: write a case, run it, diagnose failures, and record and compare results with `scripts/eval-history.mjs`.
- Split: the skill settles with the user what to grade and writes the case. The `eval-runner` agent runs `claude plugin eval`, reads `--keep-temp` traces for failures and returns a short report.
- Trigger: a rule in this repo (`.claude/rules/evals.md`), not a change to the plugin's `issue` or `plan` skills, which ship to other projects that do not have the skill. Pushed back once on calling a repo-local skill from plugin skills; settled on the repo rule.
- Run scope at `issue finish`: only the cases for what the branch changed, plus new ones, 3 runs each. The full suite stays in the weekly CI run.
- Pass bar: 3 of 3 runs. A 2 of 3 result is diagnosed or run again, never reported as passed.

### Assumptions

- Affected cases are found by folder prefix (`grill-*`, `plan-*`, `review-*`...). A changed hook or agent maps to the cases that mention it; when there are none, the skill asks the user.
- The gotchas stay in `docs/memory/skill-evals.md`. The skill reads them first; the agent reports new ones and the main session writes them.
- `eval-runner` runs on Sonnet, like `implementer`.
- The rule goes in a new `.claude/rules/evals.md`, since this repo has no `CLAUDE.md` or `.claude/rules/` yet.
- The repo-only skill and agent get no eval of their own.

### Out of scope

- Changes to the plugin's `issue` and `plan` skills.
- The weekly CI workflow and #93.
- Replacing `anthropic-skills:skill-creator`, which uses a different eval format.

### Open risks

- Cost: about 3 full sessions per affected case on every plugin change.
- On Windows the evals have no shell, so cases that need `Bash` only prove themselves on Linux, and Linux CI cannot run git steps until #93 is fixed.
