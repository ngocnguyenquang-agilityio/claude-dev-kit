# Plan: smoke-first eval runs (#117)

Goal: run a case once first and run the full 3 only after that run passes, with a cost cap on every eval call; a case still passes only at 3 of 3.

Issue file: `docs/issues/117-eval-smoke-first.md`

- [x] 1. `eval-runner`: smoke mode and cost cap
  - **What**: `.claude/agents/eval-runner.md`. In Input, say the prompt may ask for a smoke run (1 run): the agent runs `--runs 1`, classifies any failure as usual, and reports `smoke 1/1` or `smoke 0/1`. Add `--max-cost-usd 3` to the run command in Work, after checking the flag with `claude plugin eval --help`. A smoke run is recorded like any other.
  - **Done when**: `grep -c "max-cost-usd 3" .claude/agents/eval-runner.md` prints 1 or more, the file names smoke mode in Input, and `claude plugin eval --help` lists `--max-cost-usd`.
- [x] 2. `eval` skill step 4: smoke first
  - **What**: `.claude/skills/eval/SKILL.md` step 4. Spawn `eval-runner` with 1 run; only when it passes, spawn it with 3 runs. A failed smoke run is diagnosed as below and run again as 1 run once fixed. Keep "3 of 3 passes the case" and "never report 2 of 3 as passed".
  - **Done when**: step 4 names the 1-run spawn before the 3-run spawn, and the "3 of 3" lines are still there (`grep -n "3 of 3" .claude/skills/eval/SKILL.md`).
- [x] 3. `issue finish` rule: same order
  - **What**: `.claude/rules/evals.md` "At `issue finish`" step 2 and 3: spawn with 1 run first, then 3 runs only for the cases whose smoke run passed. Pass rule stays 3 of 3.
  - **Done when**: step 2 lists the 1-run spawn before the 3-run one, and `grep -n "3 of 3" .claude/rules/evals.md` still matches.
- [x] 4. Checks and review
  - **What**: no file change. Run the checks and the `review` skill; a fresh `claude -p` asked for a finish plan on a skill change must list a 1-run step before the 3-run step.
  - **Done when**: `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs` shows 0 fail, `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass, and the `claude -p` check lists the steps in that order.

## Out of scope

Trimming `plan-implementer-dispatch`, `issue-start-linked-plan` and `issue-start-plan`; running cases with `-j`; a cheaper `--model` for drafts. No eval step: the changed paths are only under `.claude/`.

## Decisions

- Smoke-first applies in the `eval` skill and at `issue finish`.
- `eval-runner` passes `--max-cost-usd 3` on every call.
- Defaults I took (say if you want another): the agent takes smoke mode from the prompt ("1 run"), not a new flag; the README line 157 and `CHANGELOG.md` get one line each in step 2 and 3 if they describe the old flow.

## Open questions

none
