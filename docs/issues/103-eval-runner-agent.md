# Eval runner: a repo-local agent that runs, diagnoses and records eval cases

## Goal

This repo only, not the plugin. Running evals means many full sessions with long, noisy output, and finding out why a run failed means reading kept traces by hand. An `eval-runner` agent runs the given cases, works out why runs failed and records the results. It returns only a short report, so the main session's context stays clean.

## Tasks

- [ ] `.claude/agents/eval-runner.md` (Sonnet; tools: Read, Grep, Glob, Bash). Input: case names, the number of runs (default 3), and extra flags such as `--scaffold` or `--allow-tools`.
- [ ] Run `claude plugin eval` with `--keep-temp`. For each failed run, read the reply (the last `result` line of `out/trace.jsonl`) and the grader votes. Classify the failure as a skill miss, a grader miss or a judge miss. Read only `out/`, and never run git in the kept folder.
- [ ] After the commit, run `node scripts/eval-history.mjs record` and `compare --base main`. When the working tree has uncommitted changes, say so and skip recording.
- [ ] Report: each case with its pass count out of N, the cause of each failure, and any new gotcha for the main session to add to `docs/memory/skill-evals.md`. The agent does not write memory itself.
- [ ] `README.md` (a contributor section) and `CHANGELOG.md` under Unreleased.

## Acceptance criteria

- Running the agent on `review-pattern-record` and `grill-pushback` with 3 runs returns a report with each pass count. When a run fails, the report names its cause, taken from the kept trace.
- When the working tree has uncommitted changes, the agent refuses to record and says why.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Writing cases.
- The weekly CI workflow, and #93.
- Any file under `plugins/dev-kit/`.

## Depends on

none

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

## Plan

[docs/plans/2026-12-02-eval-runner-agent.md](../plans/2026-12-02-eval-runner-agent.md)
