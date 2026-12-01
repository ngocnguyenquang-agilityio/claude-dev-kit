# Review patterns: remember recurring finding kinds and check them in plan

## Goal

Pillar 1 (quality workflow). Each `reviewer` run starts from nothing, so a kind of mistake it catches twice is not prevented the third time. Keep a short list of recurring finding kinds in memory and have `plan` and `implementer` read it before writing code, so the kit learns from its own reviews.

## Tasks

- [x] Settle the design with `grill` first: what counts as the same kind of finding, the count that promotes it, and where the list lives (proposed: `docs/memory/review-patterns.md`, one line per kind with a count, linked from `docs/memory.md`)
- [x] `plugins/dev-kit/skills/review/SKILL.md`: after the review, add or bump one line per Block or Should fix kind; one line of words, never code or secrets
- [x] `plugins/dev-kit/skills/plan/SKILL.md` and `plugins/dev-kit/agents/implementer.md`: read the list when it exists and name, per step, any kind that applies
- [x] New eval `plan-review-patterns`: a fixture whose pattern list holds an off-by-one kind and a change that invites it; `llm` grader: the plan names that risk on the step it applies to
- [x] `README.md` and `CHANGELOG.md` under Unreleased

## Acceptance criteria

- `plan-review-patterns` passes 3 of 3 runs with the `sonnet` judge, `--ablation none`, `--scaffold`; the `review-*` cases score no lower than on `main`.
- `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Changing the reviewer's axes or levels.
- Turning patterns into working rules.

## Depends on

none

## Plan

[docs/plans/2026-11-30-review-patterns.md](../plans/2026-11-30-review-patterns.md)

## Decisions

Settled with `grill` on 2026-11-30.

### Decisions

- Same kind: the review skill names each recorded finding's kind in a few plain words (such as "off-by-one in a range bound"). It bumps a line that already means the same thing, otherwise it adds a new line.
- Label owner: the review skill names the kind from the reviewer's report. `plugins/dev-kit/agents/reviewer.md` does not change.
- Promotion: every kind is written with count 1. `plan` only acts on kinds with a count of 2 or more.
- Location: `docs/memory/review-patterns.md`, a topic file in the memory store, linked from `docs/memory.md`. Lines are plain words: no code, no backticked paths, no secrets.
- What counts: Block and Should fix findings, except Scope findings (they are "needs your decision", not mistakes) and findings on a pasted diff from another branch or repository. At most one bump per kind per review run.
- Implementer: `plan` names the kinds that apply on each step, and the implementer sees them through the plan file it already reads. `plugins/dev-kit/agents/implementer.md` gets one line telling it to follow them. It does not read the list itself.
- Evals: `plan-review-patterns` as in Tasks, plus a new `review-pattern-record`. Its fixture starts with a kind at count 1 and a diff that repeats it, and the grader checks that the line is bumped to 2, not duplicated.
- Size limit: 20 lines. When the list is full, the count-1 line seen longest ago is dropped before a new one is added.

### Assumptions

- Line format: `- <kind>: <count> (last seen YYYY-MM-DD)`. The date decides which line is dropped when the list is full.
- The list is updated after the reviewer reports, whether or not the finding is then fixed.
- When the topic file or its index line is missing, the review skill creates it at the first finding it records.
- `plan` reads the list in step 2, next to the impact-mapper report, and adds a "Watch for" note only to the steps a kind applies to.

### Out of scope

- The reviewer's axes, levels and report format.
- Turning patterns into working rules.
- The implementer reading the list itself.

### Open risks

- Matching by meaning is the model's call, so two runs may label the same mistake differently and split the count. `review-pattern-record` checks one case only.
- The review step now writes a file. Run the `review-*` evals early, since a fixture without `docs/memory/` may change their behaviour.
