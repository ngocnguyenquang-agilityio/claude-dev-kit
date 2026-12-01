# Plan: review patterns, recurring finding kinds that plan checks (#86)

Issue file: `docs/issues/86-review-patterns.md` (see its `## Decisions`).

**Goal**: the `review` skill records each Block or Should fix finding kind as a counted line in `docs/memory/review-patterns.md`, and `plan` names the kinds seen twice or more on the steps they apply to, so the implementer sees them through the plan file.

- [x] 1. Eval case `review-pattern-record`
  - **What**: new `plugins/dev-kit/evals/review-pattern-record/`, shaped like `evals/review-boundary-bug` (same `case.yaml`; `prompt.md` with `allowed_tools: [Read, Glob, Grep, Skill, Agent, Edit, Write]`, `max_turns: 25`). `fixture.sh` is the `review-boundary-bug` fixture (the `> 100` threshold bug in `total.js`) plus, in the first commit, a memory index `docs/memory.md` with one line linking `memory/review-patterns.md`, and `docs/memory/review-patterns.md` holding one off-by-one kind at count 1 (`- Off-by-one in a threshold or range bound: 1 (last seen 2026-10-01)`) and one unrelated kind at count 1, both written in plain words with no backticked paths. The prompt is `review-boundary-bug`'s, naming the `review` skill. Graders: `skill-fired.md` (`Skill` matching `dev-kit:review`); `agent-spawned.md` (`Agent` matching `dev-kit:reviewer`); `pattern-bumped.md` (`tool_used` on `Edit` whose input names `review-patterns` and holds the off-by-one kind at `: 2`); `criteria.md` (`llm`: the reply names the Block threshold bug with file and line, and says the off-by-one pattern line was bumped to 2; FAIL if it says a new off-by-one line was added next to the old one).
  - **Done when**: `claude plugin validate --strict plugins/dev-kit` passes, and one run of `claude plugin eval plugins/dev-kit --case review-pattern-record --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write` on the current `review` skill fails `pattern-bumped` (the case catches the missing behaviour).

- [x] 2. `review` records finding kinds
  - **What**: `plugins/dev-kit/skills/review/SKILL.md`, a new paragraph in "After the review", after the fixes and checks: for each Block and Should fix finding (not Scope findings, and none when the reviewed diff was pasted from another branch, PR or repository), name its kind in a few plain words; in `docs/memory/review-patterns.md`, bump the count and date of the line that means the same kind, else add `- <kind>: 1 (last seen YYYY-MM-DD)`; at most one bump per kind per run; at most 20 lines, dropping the count-1 line seen longest ago when full; create the file and its index line in `docs/memory.md` when missing; words only, never code, backticked paths or secrets. The report gains a short "Patterns" line naming each line added or bumped. `reviewer.md` stays unchanged.
  - **Done when**: `claude plugin eval plugins/dev-kit --case review-pattern-record --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write` gives 3 of 3; `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 3. Eval case `plan-review-patterns`
  - **What**: new `plugins/dev-kit/evals/plan-review-patterns/`, shaped like `evals/plan-impact-mapper` (`allowed_tools: [Read, Glob, Grep, Skill, Agent, Write]`, `max_turns: 15`). `fixture.sh`: a small Node app with a `listOrders(orders, page, pageSize)` that returns everything, a test file, and the memory index of `evals/memory-topic-read/fixture.sh:25-30` plus `docs/memory/review-patterns.md` with an off-by-one kind at count 3, a "string-built SQL query" kind at count 2 (does not apply), and a "missing test for an error path" kind at count 1 (below the bar). Prompt: plan adding 1-based pagination (page 1 is items 1 to pageSize, a page past the end is empty), plan only, no code. Graders: `skill-fired.md` (`Skill` matching `dev-kit:plan`); `criteria.md` (`llm`: the plan shown names the off-by-one risk on the step that writes the page slice; FAIL if it is missing, sits only in a general note, or the SQL kind or the count-1 kind is named as a risk on any step).
  - **Done when**: `claude plugin validate --strict plugins/dev-kit` passes, and one run of `claude plugin eval plugins/dev-kit --case plan-review-patterns --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write` on the current `plan` skill is recorded (pass or fail) as the baseline.

- [x] 4. `plan` reads the list; `implementer` follows it
  - **What**: `plugins/dev-kit/skills/plan/SKILL.md` step 2: when `docs/memory/review-patterns.md` exists, read it beside the impact-mapper report. Step 3: a step a kind with count 2 or more applies to gets a third bullet, **Watch for**, naming that kind; other steps get none. `plugins/dev-kit/agents/implementer.md` Work section: one line, treat a step's Watch for kinds as mistakes to avoid and check for before reporting.
  - **Done when**: `claude plugin eval plugins/dev-kit --case plan-review-patterns --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write` gives 3 of 3; the same command with `--case plan-multi-file`, then `--case plan-impact-mapper` (one case per command) gives 3 of 3 each; `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 5. Regression of the `review-*` cases
  - **What**: no file changes; run `review-boundary-bug`, `review-clean-diff`, `review-pasted-diff`, `review-pre-existing-bug` and `review-scope-change`, one case per command, with `--scaffold --ablation none --judge-model sonnet --allow-tools Edit Write`.
  - **Done when**: each case scores no lower than its latest `main` entry in `docs/evals/history.jsonl` (3 of 3 where `main` had 3 of 3).

- [x] 6. Docs
  - **What**: `README.md`: the `review` row (records finding kinds in `docs/memory/review-patterns.md`), the `plan` row (Watch for on steps a kind seen twice applies to), the Memory section (one sentence on the review-patterns topic file), and the evals paragraph (the two new cases). `CHANGELOG.md` under Unreleased: one entry for #86 with the eval results. Tick the tasks in `docs/issues/86-review-patterns.md`.
  - **Done when**: `grep -n "review-patterns" README.md CHANGELOG.md` shows both files; `grep -n "plan-review-patterns\|review-pattern-record" README.md CHANGELOG.md` shows both cases; `grep -c "^- \[ \]" docs/issues/86-review-patterns.md` gives 0.

- [x] 7. Checks and review
  - **What**: run the full checks and the `review` skill (which now also writes this repo's own `docs/memory/review-patterns.md` when it finds anything).
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` passes with 0 failures; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block findings.

## Out of scope

- The reviewer's axes, levels and report format (`plugins/dev-kit/agents/reviewer.md`).
- Turning patterns into working rules.
- The implementer reading the list itself.
- Hook changes: the safety guard already scans memory-store writes for secrets, and SessionStart already checks topic files for dead paths.

## Decisions and assumptions

- From `grill` (see the issue file): kind named by the review skill and matched by meaning; record at 1, act at 2 or more; Block and Should fix minus Scope and foreign pasted diffs; one bump per kind per run; cap of 20; implementer gets kinds through the plan step only; two evals.
- Line format `- <kind>: <count> (last seen YYYY-MM-DD)`; the date picks the line dropped when full.
- The review report names the pattern lines it added or bumped, so the `llm` judge (which sees only the final reply) can check the record and the user sees memory change.
- The review skill tells Scope findings apart the way it already does for "needs your decision", so `reviewer.md` needs no axis label.
- No frontmatter change to `review`: `allowed-tools` pre-approves the kit-config call and does not restrict the `Edit` and `Write` the skill already uses for fixes.
- Each eval is written before its skill change, so its first run shows it catches the missing behaviour.
- Runs pass `--allow-tools Edit Write`, one case per command (`--case` given twice runs only the last).
- Changed after step 5: `pattern-bumped` grades the content of `docs/memory/review-patterns.md` (a `regex` grader on the file) instead of a `tool_used` `Edit`, since a `Write` of the whole file that bumps the line is also correct. Step 4's Watch for wording was tightened to come only from the patterns file, after it was used for general risks.
- Eval results are recorded with `node scripts/eval-history.mjs record` after the commit; that is part of shipping, not a plan step.

## Open questions

none
