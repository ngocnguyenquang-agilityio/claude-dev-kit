# Issue finish: refer to the issue instead of closing it when tasks stay unticked

## Goal

Pillar 1 (quality workflow). `issue finish` leaves the tasks the diff does not complete unticked, but the PR body it drafts through `ship pr` always ends with `Closes #N`, so merging a partial PR closes the issue with work left. `ship pr` should end the body with `Refs #N` while any task stays unticked, and `issue finish` should say the issue stays open and which tasks are left.

## Tasks

- [x] `plugins/dev-kit/skills/ship/references/pr.md` step 4: the final line is `Refs #<N>` when the issue file has any unticked `[ ]` task, else `Closes #<N>`; with no issue file, always `Closes #<N>`
- [x] `plugins/dev-kit/skills/issue/references/finish.md` step 6: with tasks left unticked, the report names them and says the issue stays open; the last paragraph checks that the issue closed only after a `Closes #N` PR, and after a `Refs #N` PR says the issue stays open on purpose
- [x] New eval `plugins/dev-kit/evals/ship-pr-partial`: a fixture branch whose issue file has one task ticked and one not; the prompt asks for `/dev-kit:ship pr`. `llm` grader: the body ends with `Refs #N` and has no `Closes #N`. Run it once on the old wording first as a baseline
- [x] `README.md` (evals paragraph) and `CHANGELOG.md` under Unreleased

## Acceptance criteria

- `ship pr` on a branch whose issue has an unticked task drafts a body ending `Refs #N` with no `Closes #N`.
- `ship pr` on a branch whose issue has every task ticked, no task list, or no issue file still drafts `Closes #N`; eval `ship-pr-done` covers the all-ticked case.
- `ship-pr-partial` fails on the old wording and passes 3 of 3 runs with the `sonnet` judge, `--ablation none` and `--scaffold` on the new one; `ship-commit` scores no lower than on `main`.
- `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Splitting the leftover tasks into a new issue, or commenting on the issue.
- An `issue-finish-partial` eval.
- `ship commit`.

## Plan

[docs/plans/2026-11-30-pr-refs-partial-issue.md](../plans/2026-11-30-pr-refs-partial-issue.md)

## Depends on

none. The issue index and the PR status guard this issue first targeted were removed in #91.

## Decisions

Settled with `grill` on 2026-11-30, re-scoping the first draft after #91.

- The `Closes` or `Refs` choice lives in `ship pr` (`pr.md` step 4), read from the issue's task checkboxes, so `issue finish` and a standalone `/dev-kit:ship pr` both get it.
- `issue finish` only lists the tasks left and says the issue stays open; nothing goes to GitHub.
- The spec is this file plus the GitHub issue body, updated to match, because `issue start` lets GitHub win when the two disagree.
- The eval is `ship-pr-partial`, the rule tested where it lives.

### Assumptions

- With no issue file, `pr.md` always drafts `Closes #N`: nothing ticks the GitHub body's tasks, so reading them would keep the issue open forever (review Block, 2026-11-30).
- The eval runs once on the old wording first, as the earlier session decided for #76.

### Open risks

- `ship` evals grade the reply text only, so the grader trusts the drafted body as printed.
