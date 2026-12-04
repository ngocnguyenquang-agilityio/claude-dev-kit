# Smoke-first eval runs

## Goal

Run a case once, and run the full 3 only after that single run passes, so a case that fails costs one run instead of three. A case still passes only at 3 of 3.

## Decisions

- Smoke-first applies in the `eval` skill and at `issue finish` (`.claude/rules/evals.md`).
- The `eval-runner` passes `--max-cost-usd 3` on every call.
- Trimming the three priciest cases is left for a separate follow-up issue.

## Tasks

Plan: [docs/plans/2026-12-04-eval-smoke-first.md](../plans/2026-12-04-eval-smoke-first.md)

- [x] `.claude/agents/eval-runner.md`: accept a smoke mode (1 run), and add `--max-cost-usd 3` to every call.
- [x] `.claude/skills/eval/SKILL.md` step 4: smoke run first, 3 runs only after it passes.
- [x] `.claude/rules/evals.md` step 2: the same order at `issue finish`.

## Acceptance criteria

- A fresh `claude -p` run asked for a finish plan on a skill change lists a 1-run step before the 3-run step, as #105 checked the rule.
- `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Trimming `plan-implementer-dispatch`, `issue-start-linked-plan` and `issue-start-plan`.
- Running cases in parallel with `-j`.
- Using a cheaper `--model` for drafts.

## Depends on

none
