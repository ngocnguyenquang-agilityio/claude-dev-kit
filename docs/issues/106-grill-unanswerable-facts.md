# grill asks an extra open question when the repo cannot answer a fact

## Goal

`grill` asks every round as at most 4 questions, each with options, and never asks the user for a fact. Today a fact the repo cannot answer (an empty repo) slips out as an extra open question after Q4, which breaks both rules and made `grill-pushback` score 2 of 3.

## Steps to reproduce

1. `claude plugin eval plugins/dev-kit --case grill-pushback --scaffold --allow-tools Edit Write --ablation none --judge-model sonnet`
2. Read the failed run's reply (run with `--keep-temp`; last `result` line of `out/trace.jsonl`).

## Expected / Actual

- Expected: one round of at most 4 questions, each with lettered options, then a stop.
- Actual: Q1-Q4 with options, then "Also, what is the app built with (framework and hosting)? The repo is empty, so I can't check." (1 of 3 runs on 2026-12-02).

## Tasks

- [ ] `plugins/dev-kit/skills/grill/SKILL.md`: say what happens to a fact that files, config and tools cannot answer (it is not asked; it goes in the round's note of facts as unknown and under Open risks), and phrase the round limit in checkable terms (nothing after the last option of the last question asks the user anything).
- [ ] Re-run `grill-pushback` (3 runs) and the other `grill-*` cases with `--ablation none --judge-model sonnet`, record them with `node scripts/eval-history.mjs record`.
- [ ] Add the gotcha to `docs/memory/skill-evals.md` and a `CHANGELOG.md` line.

## Acceptance criteria

- `grill-pushback` passes 3 of 3 runs.
- `node scripts/eval-history.mjs compare --base main` shows no other `grill-*` case lower than on `main`.
- `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- The `grill-pushback` graders and prompt.
- Other skills' question rules.
- #103 (the `eval-runner` agent) and its files.

## Depends on

none
