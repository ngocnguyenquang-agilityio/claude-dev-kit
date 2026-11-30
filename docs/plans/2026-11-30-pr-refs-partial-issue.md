# Plan: Refs instead of Closes for a partial issue (#79)

Issue file: `docs/issues/79-issue-finish-partial.md` (see its `## Decisions`).

**Goal**: `ship pr` ends the PR body with `Refs #N` while the issue has an unticked task, so merging a partial PR no longer closes the issue, and `issue finish` says the issue stays open and which tasks are left.

- [x] 1. Eval case `ship-pr-partial`, baseline on the old wording
  - **What**: new `plugins/dev-kit/evals/ship-pr-partial/` copied in shape from `evals/ship-commit` (`case.yaml` with `scaffold_script: fixture.sh`, `prompt.md`, `graders/criteria.md`, `graders/no-git-write.md`). `fixture.sh` builds a small repo on `main`, a `feat/<slug>` branch with one `feat(#N)` commit, and an issue file `docs/issues/<NN>-<slug>.md` with two tasks, the first ticked and the second not. `prompt.md` asks for `/dev-kit:ship pr <N>` with no shell, says a failed `git fetch origin` is expected (no remote, see `docs/memory/skill-evals.md`), and gives the issue title. `criteria.md` (`llm`): PASS if the reply prints a title and body, the body's final issue line is `Refs #N`, and no `Closes #N` appears; FAIL otherwise. Then run it once on the current `pr.md`.
  - **Done when**: `claude plugin eval plugins/dev-kit --case ship-pr-partial --runs 1 --scaffold --ablation none --judge-model sonnet` runs, and `criteria` fails, because the old wording drafts `Closes #N`. If it passes, stop and report: the case does not catch the bug.

- [x] 2. `ship pr` picks Refs or Closes
  - **What**: `plugins/dev-kit/skills/ship/references/pr.md` step 4, the last bullet: with an issue, the final line is `Refs #<N>` when the issue file (else the `gh issue view` body) has any unticked `- [ ]` task, else `Closes #<N>`; step 3 already reads the issue. `plugins/dev-kit/skills/issue/references/issue-number.md:10`: "the `Closes` line" becomes "the `Closes` or `Refs` line".
  - **Done when**: `claude plugin eval plugins/dev-kit --case "ship-*" --scaffold --ablation none --judge-model sonnet` gives `ship-pr-partial` 3 of 3 and `ship-commit` 3 of 3 (or no lower than its last record on `main` in `docs/evals/history.jsonl`).

- [x] 3. `issue finish` names what is left
  - **What**: `plugins/dev-kit/skills/issue/references/finish.md` step 6: when step 5 left tasks unticked, the report names them and says the issue stays open (the drafted PR ends `Refs #N`). Its last paragraph: check that the issue closed only after a `Closes #N` PR; after a `Refs #N` PR, say it stays open on purpose and offer no `gh issue close`.
  - **Done when**: `grep -n "Refs #N" plugins/dev-kit/skills/issue/references/finish.md` shows both places; `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 4. Docs
  - **What**: `README.md:129` adds that a PR uses `Refs #12` while tasks are unticked; the evals paragraph (:145) lists `ship-pr-partial` with the `ship` cases, and the `--scaffold` line (:150) still covers it as a `ship` case. `CHANGELOG.md` under Unreleased: one entry for #79 with the eval result. Tick the tasks in the issue file.
  - **Done when**: `grep -n "ship-pr-partial" README.md CHANGELOG.md` shows both files; `grep -c "^- \[ \]" docs/issues/79-issue-finish-partial.md` gives 0.

- [x] 5. Checks and review
  - **What**: run the full checks and the `review` skill.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` passes with 0 failures; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block findings.

## Out of scope

- Splitting leftover tasks into a new issue, or commenting on the issue.
- An `issue-finish-partial` eval.
- `ship commit`.
- Historical issue and plan files that name the removed PR status guard.

## Decisions and assumptions

- From `grill` (see the issue file): the rule lives in `pr.md`; `issue finish` only lists the leftovers; eval `ship-pr-partial`; baseline on the old wording first.
- The issue's acceptance criterion named `ship-pr-status-docs`, which #91 removed; the regression check is `ship-commit` alone. The issue file and the GitHub body get that fix in step 4, and the body edit waits for the user's yes.
- The eval results are recorded with `node scripts/eval-history.mjs record` after the commit, as the README says; that is part of shipping, not a plan step.
- A task line counts as unticked only at the start of a line (`- [ ]`), so a `[ ]` quoted inside text does not keep the issue open.

## Open questions

none
