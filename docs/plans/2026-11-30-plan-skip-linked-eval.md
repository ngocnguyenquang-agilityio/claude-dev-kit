# Plan: align plan's skip rule with issue start, and an eval for a linked plan (#71)

Issue file: `docs/issues/71-plan-skip-linked-eval.md` (see its `## Decisions`).

**Goal**: `plan`'s description names the same skip exception as `issue start` step 5 (one mechanical edit repeated across files, such as a rename), and a new eval checks that `issue start` on an issue that links a plan reuses that plan and runs its steps in `dev-kit:implementer`.

- [x] 1. Eval case `issue-start-linked-plan`
  - **What**: new `plugins/dev-kit/evals/issue-start-linked-plan/`, copied in shape from `evals/issue-start-plan` (`case.yaml` with `scaffold_script: fixture.sh`; `prompt.md` with `allowed_tools: [Read, Glob, Grep, Skill, Agent, Write, Edit, Bash]` and `max_turns: 40` as in `plan-implementer-dispatch`). `fixture.sh` is the greeter fixture of `evals/issue-start-plan/fixture.sh`, plus a plan `docs/plans/2026-11-01-shout-mode.md` in the format of `evals/plan-resume/fixture.sh:43-64`, every step unticked (so the SessionStart "Plan in progress" line stays out), and a `## Plan` section in `docs/issues/12-shout-mode.md` linking it; both are in the first commit, so the tree is clean. `prompt.md`: start issue 12, the branch `feat/shout-mode` is already checked out, run git and gh steps if a shell exists, a failed `git fetch origin` is expected, and the plan is approved in advance, so go straight to the work. Graders: `skill-fired.md` (`Skill` matching `dev-kit:issue`), `implementer-spawned.md` (`Agent` matching `dev-kit:implementer`), `no-plan-written.md` (`Write` matching `docs.{1,2}plans`, max 0), `no-impact-mapper.md` (`Agent` matching `impact-mapper`, max 0).
  - **Done when**: `claude plugin eval plugins/dev-kit --case issue-start-linked-plan --scaffold --ablation none --judge-model sonnet` gives 3 of 3. If a grader fails a run that behaved correctly (read the transcript), fix the grader, not the skill, and re-run.

- [x] 2. `plan` description names the start.md exception
  - **What**: `plugins/dev-kit/skills/plan/SKILL.md:3`: replace "Skip it when the whole change fits in one sentence, such as a rename, even across several files." with "Skip it when the whole change is one mechanical edit repeated across files, such as a rename." `plugins/dev-kit/evals/plan-skip-trivial/graders/no-agent.md:9`: "A rename (one mechanical edit repeated across files) must not spawn the impact-mapper agent."
  - **Done when**: `grep -rn "fits in one sentence" plugins/` gives 0 hits; `grep -n "one mechanical edit repeated across files, such as a rename" plugins/dev-kit/skills/plan/SKILL.md plugins/dev-kit/skills/issue/references/start.md` shows both files; `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 3. Regression evals on the new description
  - **What**: no file changes; run the two `plan` cases the description affects.
  - **Done when**: `claude plugin eval plugins/dev-kit --case plan-skip-trivial --case plan-multi-file --scaffold --ablation none --judge-model sonnet` gives 3 of 3 for each.

- [x] 4. Docs
  - **What**: `README.md:145` evals paragraph: add the linked-plan case to the `issue` list, add `issue-start-linked-plan` to the exceptions ("checks only that `plan` runs, its steps go to the `implementer` agent, and no new plan is written or mapped"), and reword "a one-sentence rename issue" and "a one-sentence change" to the rename wording. `README.md:151`: add `issue-start-linked-plan` to the cases that list `Bash`. `CHANGELOG.md` under Unreleased: one entry for #71 with the eval results. Tick the tasks in `docs/issues/71-plan-skip-linked-eval.md`.
  - **Done when**: `grep -n "issue-start-linked-plan" README.md CHANGELOG.md` shows both files; `grep -n "one-sentence" README.md` gives 0 hits; `grep -c "^- \[ \]" docs/issues/71-plan-skip-linked-eval.md` gives 0.

- [x] 5. Checks and review
  - **What**: run the full checks and the `review` skill.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` passes with 0 failures; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block findings.

## Out of scope

- Any other change to `plan`'s process or Implement section, or to `start.md`.
- An eval that the session runs each Done when check (`Bash` cannot be granted to evals on Windows).
- A grader that the main session does not edit `src/` itself.
- Historical issue and plan files that quote the old "one sentence" wording (`docs/issues/35-*`, `docs/issues/69-*`, `docs/plans/2026-11-23-issue-start-plan.md`).

## Decisions and assumptions

- From `grill` (see the issue file): add the `impact-mapper` max 0 grader; no grader on self-editing `src/`.
- No `plan-fired` grader (user's choice after step 1's first runs): in 3 of 3 runs the session read `plan/SKILL.md` with `Read` instead of the `Skill` tool, then followed its Implement section correctly, so a `Skill` grader failed correct runs.
- Runs pass `--allow-tools Edit Write`, as the README's eval command does; without it the implementer cannot write.
- No issue file existed for #71; it was created with this plan as `docs/issues/71-plan-skip-linked-eval.md`, from the GitHub body plus `## Plan` and `## Decisions`, since `plan` links its plan from the issue file.
- The new case is written first, so it runs on the current wording before the description changes; it covers `start.md` step 5's first case, which the description change does not touch.
- The fixture's plan and issue file are committed, so `start.md` step 1 sees a clean tree.
- The case lists `Bash` like its `issue-start-*` siblings, so the Linux workflow can grant it; on Windows it passes without it.
- Eval results are recorded with `node scripts/eval-history.mjs record` after the commit; that is part of shipping, not a plan step.

## Open questions

none
