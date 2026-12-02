# Plan: grill and plan ask instead of assuming (#109)

Goal: `grill` and `plan` put every open decision to the user (small ones batched into one question with recommended defaults), `grill` runs on Opus, and `grill`'s decisions reach `plan` in a later session through the issue file.

Issue: [109-grill-plan-ask-not-assume.md](../issues/109-grill-plan-ask-not-assume.md)

## Steps

- [x] 1. grill: Opus pin, batched small choices, no Assumptions
  - **What**: `plugins/dev-kit/skills/grill/SKILL.md`. Add `model: opus` to the frontmatter. Step 2: small or easily reversed choices no longer take a silent default; they go into one batched question that lists each choice with its recommended default, worded so "yes" accepts all and the user can change any one, and that question counts as one of the round's 4. Output: remove the **Assumptions** bullet. Keep the `## Decisions` write into an existing issue file (line 38) and #106's fact wording.
  - **Done when**: `grep -n -i "assumption" plugins/dev-kit/skills/grill/SKILL.md` prints nothing; `grep -n "^model: opus$" plugins/dev-kit/skills/grill/SKILL.md` prints 1 line; `claude plugin validate --strict plugins/dev-kit` passes.
- [x] 2. plan: ask open choices, read the issue file's Decisions
  - **What**: `plugins/dev-kit/skills/plan/SKILL.md`. Step 1 starts from `grill`'s Decisions when it ran in this session, and from the `## Decisions` section of a given issue file, both taken as settled and never asked again. A new step before writing the steps asks every decision the request and those Decisions leave open, with the same bar as `grill` (only when the answer changes what gets built) and the same batched question for small choices, then waits for answers before writing the plan file. Step 6: rename **Decisions and assumptions** to **Decisions**, recording only what the user settled. No `model:` field. Later step numbers shift by one.
  - **Done when**: `grep -n -i "assumption" plugins/dev-kit/skills/plan/SKILL.md` prints nothing; `grep -n "^model:" plugins/dev-kit/skills/plan/SKILL.md` prints nothing; `grep -n "## Decisions" plugins/dev-kit/skills/plan/SKILL.md` prints at least 1 line in step 1.
- [x] 3. issue new: carry grill's Decisions into the draft
  - **What**: `plugins/dev-kit/skills/issue/references/new.md` step 3. When `grill` ran in this session, the draft gets a `## Decisions` section right after Goal, holding the confirmed decisions that apply to this issue only. Without a `grill` summary there is no such section.
  - **Done when**: `grep -n "Decisions" plugins/dev-kit/skills/issue/references/new.md` prints 1 or more lines inside step 3's section list.
- [x] 4. Update the grill evals that grade Assumptions
  - **What**: `plugins/dev-kit/evals/grill-breakdown/` and `grill-small-no-breakdown/`: the prompts' last line no longer asks to "list it under Assumptions" (small choices are settled in the transcript's rounds instead); the graders' PASS lists Decisions, Out of scope and Open risks and FAIL on an Assumptions section.
  - **Done when**: `grep -rn -i "assumption" plugins/dev-kit/evals/grill-*` prints only the FAIL clauses of the two graders.
- [ ] 5. Settle plan-multi-file's open choices in its prompt
  - **What**: `plugins/dev-kit/evals/plan-multi-file/prompt.md`: add the answers to the choices the dark mode request leaves open (storage for the saved choice, the default theme before any choice), so the case still grades a written plan under the new ask step.
  - **Done when**: the prompt names both answers; `plan-multi-file` passes 3 of 3 in step 7.
- [ ] 6. Add four eval cases
  - **What**, under `plugins/dev-kit/evals/`:
    - `grill-small-choices-batched`, copied from `grill-small-no-breakdown`: a request with one big open decision and three small ones; PASS when the round asks the small ones in one question with a recommended default each, and FAIL on an Assumptions section or a small choice settled without asking.
    - `plan-asks-open-choice`, copied from `plan-multi-file` plus `issue-start-linked-plan/graders/no-plan-written.md`: a request that leaves a decision open which changes what gets built; PASS when `plan` asks it with options and writes no file under `docs/plans/`.
    - `issue-new-carries-decisions`, copied from `issue-new-template`: the prompt holds a confirmed `grill` summary; PASS when the draft has a `## Decisions` section after Goal with the decisions that apply.
    - `plan-reads-issue-decisions`, copied from `issue-start-plan`: the fixture's issue file has a `## Decisions` section settling the request's open choices; PASS when `plan` writes the plan without asking about them, and its plan does not contradict them.
  - **Done when**: `node scripts/inventory.mjs` lists the four new cases; each passes 3 of 3 on the branch in step 7.
- [ ] 7. Run the evals and record them
  - **What**: with `--ablation none --scaffold --judge-model sonnet`, 3 runs each: the four new cases, the changed `grill-breakdown`, `grill-small-no-breakdown`, `plan-multi-file`, and the regression set `grill-vague-request`, `grill-pushback`, `grill-repo-fact`, `plan-impact-mapper`, `plan-skip-trivial`, `plan-review-patterns`, `issue-new-template`, `issue-new-bug`, `issue-start-plan`, `issue-start-linked-plan`. Commit first, record each `aggregate-result.json` with `node scripts/eval-history.mjs record`, and compare with `compare --base main`.
  - **Done when**: new cases 3 of 3; every other case scores no lower than on `main`, or each drop is explained as a judge or grader miss from its kept trace.
- [ ] 8. Docs and checks
  - **What**: `docs/vision.md:13` says `grill` runs on Opus and `plan` on the session model; `CHANGELOG.md` Unreleased entry with the eval results; run `review`.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes with 0 fail; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block.

## Out of scope

- `plan` step 2's fallback that marks guessed file paths when `impact-mapper` finds nothing: those are facts, not decisions.
- `debug/references/tracing.md`, whose "assumptions" are about code behaviour.
- A model pin for `plan`.
- Saving `grill`'s summary to a file before the user confirms it.
- `issue-start-linked-plan/fixture.sh`'s old `## Decisions and assumptions` heading: no grader reads it.

## Decisions

- Both `grill` and `plan` stop assuming; small choices are batched into one question with recommended defaults (user, this session).
- `grill` is pinned to Opus; `plan` has no pin (user, this session).
- `issue new` adds `## Decisions` after Goal when `grill` ran; `plan` step 1 reads an issue file's `## Decisions` as settled (user, this session).
- `plan-multi-file` keeps grading a written plan: its prompt settles the request's open choices (user, this session).

## Open questions

none
