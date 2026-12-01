# Plan: the reviewer agent runs for a short pasted diff too (#101)

Issue file: `docs/issues/101-reviewer-skip-pasted-diff.md`.

**Goal**: every `review` run spawns `dev-kit:reviewer`, a short diff pasted from another repository included, so `review-pasted-diff` passes 3 of 3 with its `agent-spawned` grader.

- [x] 1. Reproduce and find the cause
  - **What**: no file changes. Run `claude plugin eval plugins/dev-kit --case review-pasted-diff --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write --keep-temp` on the current `review` skill. For each run that fails `agent-spawned`, read only `<temp>/out/trace.jsonl` of the kept folder: what the session did after the skill loaded, and any reason it gave for reviewing inline. If all 3 runs pass, run the command once more (6 runs in all). Write the cause, or "not reproduced in 6 runs", under Decisions and assumptions in this plan.
  - **Done when**: this plan names the cause with the trace evidence (the tool calls and the text before the missing `Agent` call), or records 0 failures in 6 runs.

- [x] 2. Fix the cause in the `review` skill
  - **What**: `plugins/dev-kit/skills/review/SKILL.md`, the wording step 1 points to. Starting point: the spawn line (line 19) and the "Pasted diff" bullet (line 16) say the agent runs for every review, whatever the diff's size or where it came from, and that the session never reviews inline. Keep the bullet's "review the pasted text instead" phrase, which `plugins/dev-kit/agents/reviewer.md:18` keys on, and the pasted-diff exemption in the pattern-record step (line 25). If step 1 found 0 failures, make only this wording change and say so in Decisions.
  - **Done when**: `claude plugin eval plugins/dev-kit --case review-pasted-diff --scaffold --ablation none --judge-model sonnet --allow-tools Edit Write` gives 3 of 3 with `agent-spawned` passing in every run; `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 3. Regression of the other `review-*` cases
  - **What**: no file changes. Run `review-boundary-bug`, `review-clean-diff`, `review-pre-existing-bug`, `review-scope-change` and `review-pattern-record`, one case per command, with `--scaffold --ablation none --judge-model sonnet --allow-tools Edit Write`.
  - **Done when**: each case scores no lower than its latest `main` entry in `docs/evals/history.jsonl` (a 2 of 3 that step 1's style of trace read shows is a judge miss on a reply that met its grader counts as no lower, and is named in the changelog).

- [x] 4. Docs
  - **What**: `CHANGELOG.md` under Unreleased: one `- Fixed:` entry for #101 with the cause and the eval results of steps 2 and 3. `README.md` lines 45 and 145 only if step 2 changed the wording they quote. Tick the tasks in `docs/issues/101-reviewer-skip-pasted-diff.md` that are done (the history task stays open until `record` runs after the commit).
  - **Done when**: `grep -n "#101" CHANGELOG.md` shows the entry; `grep -n "^- \[ \]" docs/issues/101-reviewer-skip-pasted-diff.md` shows only the history task.

- [x] 5. Checks and review
  - **What**: run the full checks and the `review` skill.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` passes with 0 failures; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block findings.

## Out of scope

- The `review-boundary-bug` judge miss from #86.
- `plugins/dev-kit/agents/reviewer.md`, its axes, levels and pasted-diff handling.
- The pattern-record step and its pasted-diff exemption (#86).
- New eval cases: `review-pasted-diff` already grades the spawn.

## Decisions and assumptions

- Cause (step 1, 1 of 3 runs failed `agent-spawned` on the current skill, kept trace `claude-eval-azo0iB`): the session called `Skill` `dev-kit:review`, then made no other tool call (no kit-config run, no `Agent`) and wrote the review itself. Its reply opens: "I reviewed it myself rather than using the reviewer agent. That agent and the config/check steps work on this repo, and the diff belongs to `auth-service`". So it read the agent as tied to this checkout, the same as the config and checks. Nothing in the skill says the agent works without the repo: the "Pasted diff" bullet says to pass the text, but the skill opens with "Review everything pending" and never says which steps a foreign diff skips. Step 2 says it in the bullet: the reviewer reviews the pasted text alone and needs no checkout, so it always runs; only the checks re-run and the pattern record are skipped for a diff from elsewhere.
- Step 1 runs in this session, not in the implementer: it changes no files and its output decides step 2's wording.
- Step 2's change goes in the skill text, not the skill description: the description already triggers (`skill-fired` passed), so the miss is after the skill loaded. Step 1 may overturn this.
- Runs pass `--allow-tools Edit Write`, one case per command, as in #86, so results compare with the `main` entries.
- Eval results are recorded with `node scripts/eval-history.mjs record` after the commit, since it refuses a dirty tree; that is part of shipping, not a plan step.
- No Watch for: `docs/memory/review-patterns.md` has no kind with count 2 or more.

## Open questions

none
