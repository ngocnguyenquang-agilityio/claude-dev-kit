# Plan: align the skip rule with issue start, and an eval for a linked plan

## Goal

Pillar 1 (quality workflow). Two gaps left by #69. First, `plan`'s description says to skip it when "the whole change fits in one sentence", but almost any feature fits in one sentence; `issue start` now names the exception as "one mechanical edit repeated across files, such as a rename", and the two should agree. Second, no eval covers the `issue start` case where the issue file links a plan: the session must load `plan` and run the steps in `dev-kit:implementer`, not write a new plan or edit the files itself.

## Tasks

- [x] `plugins/dev-kit/skills/plan/SKILL.md` description: replace "Skip it when the whole change fits in one sentence, such as a rename, even across several files" with the wording of `plugins/dev-kit/skills/issue/references/start.md` step 5 (one mechanical edit repeated across files, such as a rename)
- [x] `plugins/dev-kit/evals/plan-skip-trivial/graders/no-agent.md`: update its body line to the new wording if it still says "fits in one sentence"
- [x] New eval `plugins/dev-kit/evals/issue-start-linked-plan`: an issue file that links a plan under `docs/plans/` (the plan file exists in the fixture); the prompt asks to start the issue and approves the plan in advance. Graders: `tool_used` on `Skill` matching `dev-kit:issue`, `tool_used` on `Agent` matching `dev-kit:implementer`, `tool_used` on `Write` under `docs/plans/` with at most 0 calls (the linked plan is reused, not rewritten), and `tool_used` on `Agent` matching `impact-mapper` with at most 0 calls (no new plan is mapped)
- [x] `README.md` (evals paragraph) and `CHANGELOG.md` under Unreleased

## Acceptance criteria

- `plan`'s description and `start.md` step 5 name the same exception.
- `plan-skip-trivial` and `plan-multi-file` still pass 3 of 3 runs each with the new description.
- `issue-start-linked-plan` passes 3 of 3 runs with the `sonnet` judge and `--ablation none`.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Any other change to `plan`'s process or Implement section, or to `start.md`.
- Checking in an eval that the main session runs each Done when check (`Bash` cannot be granted to evals on Windows).

## Plan

[docs/plans/2026-11-30-plan-skip-linked-eval.md](../plans/2026-11-30-plan-skip-linked-eval.md)

## Depends on

none

## Decisions

Settled with `grill` on 2026-11-30.

- `issue-start-linked-plan` also grades `Agent` matching `impact-mapper` with at most 0 calls, so a session that re-plans in chat without saving a file still fails.
- No grader checks that the main session does not edit `src/` itself: it is unverified whether `tool_used` counts the implementer subagent's own calls, and the `implementer` grader already covers delegation. The first runs settled it: the eval trace includes the subagent's own `Write` calls, so such a grader would fail correct runs.
- No grader on `Skill` matching `dev-kit:plan` (decided during step 1): in 3 of 3 runs the session read `plan/SKILL.md` with `Read` instead of the `Skill` tool and then followed its Implement section correctly. The outcome graders (`implementer` spawned, no plan written, no `impact-mapper`) stay, and `start.md` is not reworded.

- `plan-multi-file` is accepted at 4 of 6 on the new description instead of 3 of 3 (user's decision after review, 2026-11-30): both failures were the judge's `criteria` vote with `plan` firing, the description only decides whether `plan` fires, and main's description gave 3 of 3 in the same session.

### Assumptions

- The new description reads "Skip it when the whole change is one mechanical edit repeated across files, such as a rename."; the rest of the description stays.
- The fixture reuses `issue-start-plan`'s greeter fixture (issue 12, `--shout`) plus a linked plan under `docs/plans/`; the prompt follows `issue-start-plan`'s no-shell wording and approves the plan in advance.
- Eval results are recorded with `scripts/eval-history.mjs` after the commit.

### Open risks

- On Linux CI with `Bash` granted, `plan` may tick steps by rewriting the plan with `Write` instead of `Edit`, which would trip the `docs/plans/` max 0 grader.
