# Eval rule: issue work in this repo writes and runs evals for plugin changes

## Goal

This repo only. Evals are easy to forget when an issue changes the plugin. A rule in this repo makes `plan` add an eval step and `issue finish` run the affected cases, without changing the plugin skills that ship to other projects.

## Tasks

- [ ] `.claude/rules/evals.md`: when a branch changes `plugins/dev-kit/skills|agents|hooks`, the plan gets a step that uses the `eval` skill for the changed behavior.
- [ ] At `issue finish`, run the affected cases through `eval-runner`, 3 runs each. Cases are found by folder prefix. A changed hook or agent maps to the cases that mention it; when there are none, ask the user. Any new cases run too. The full suite stays in weekly CI.
- [ ] Pass bar: 3 of 3 runs. A lower score is diagnosed and run again, never reported as passed.
- [ ] Load the rule from this repo: check whether `.claude/rules/` loads on its own or needs a `CLAUDE.md` that links it.
- [ ] `CHANGELOG.md` under Unreleased.

## Acceptance criteria

- A session that plans a one-line change to `plugins/dev-kit/skills/grill/SKILL.md` puts an eval step in the plan. At finish it runs only the `grill-*` cases and reports their scores.
- A change limited to `docs/` triggers no eval step.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Changes to `plugins/dev-kit/skills/issue` or `plan`.
- The CI workflow.

## Depends on

- #104: the rule calls the `eval` skill.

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
