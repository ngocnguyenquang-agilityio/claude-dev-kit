# Review: the `reviewer` agent is sometimes skipped for a short pasted diff

## Goal

Pillar 1 (quality workflow). The `review` skill must always hand the review to the `reviewer` agent, including for a short diff pasted from another repository, so every review gets the same six axes and levels. Today the main session sometimes reviews a short pasted diff by itself, and `review-pasted-diff` scored 2 of 3 on the final #86 text.

## Steps to reproduce

1. On `main` at `0fbf67e`, run `claude plugin eval` on `plugins/dev-kit/evals/review-pasted-diff` for 3 runs with `--ablation none` and the `sonnet` judge.
2. Look at the failing run with `--keep-temp`: its trace has no `Agent` call matching `dev-kit:reviewer`.

## Expected / Actual

- Expected: every run spawns `dev-kit:reviewer` and passes `agent-spawned`.
- Actual: 1 of 3 runs reviewed the 7-line pasted diff inline, failing `agent-spawned` (history entry for commit `fede38a`).

## Tasks

- [x] Reproduce with `--keep-temp` and read the failing trace to see why the skill went inline (use `debug` before changing any text)
- [x] Fix the cause in `plugins/dev-kit/skills/review/SKILL.md` (likely the "Pasted diff" bullet or the spawn line: make it say the agent runs whatever the diff's size or source)
- [ ] Re-run `review-pasted-diff` and the other four `review-*` cases, and record them with `scripts/eval-history.mjs record`
- [x] `CHANGELOG.md` under Unreleased

## Acceptance criteria

- The failing trace from the first task is the regression case: `review-pasted-diff` passes 3 of 3 runs with `--ablation none` and the `sonnet` judge, `agent-spawned` included.
- `review-boundary-bug`, `review-clean-diff`, `review-pre-existing-bug` and `review-scope-change` score no lower than on `main`.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- The `review-boundary-bug` 2 of 3, which was a judge miss on a reply that met its grader.
- `plugins/dev-kit/agents/reviewer.md`, its axes and levels.
- The pattern-record step for pasted diffs (#86).

## Depends on

none

## Plan

[docs/plans/2026-12-01-reviewer-skip-pasted-diff.md](../plans/2026-12-01-reviewer-skip-pasted-diff.md)
