# grill and plan ask instead of assuming

## Goal

`grill` and `plan` settle small open choices themselves and list them as Assumptions, which the user sees only after the fact. Every decision the request leaves open should be put to the user instead, with the small ones batched into one question so the cost is a single extra round.

Pin `grill` to Opus. Its job is to spot decisions the user has not seen and to push back, which is where a stronger model pays off, and the interview is short enough that the cost stays small.

Keep `grill`'s decisions across sessions. Today they live only in chat, unless an issue file already exists, so a later `plan` in another session starts without them.

Plan: [2026-12-02-grill-plan-ask-not-assume.md](../plans/2026-12-02-grill-plan-ask-not-assume.md)

## Tasks

- [ ] `plugins/dev-kit/skills/grill/SKILL.md`: add `model: opus` to the frontmatter.
- [ ] `plugins/dev-kit/skills/grill/SKILL.md`: step 2 no longer gives small choices a silent default. Batch them into one question that lists a recommended default for each, so "yes" accepts all of them and the user can change any one. Drop the **Assumptions** section from Output.
- [ ] `plugins/dev-kit/skills/plan/SKILL.md`: step 1 starts from `grill`'s Decisions only. Before writing steps, ask about anything the request left open, using the same batched question for small choices. In step 6, rename **Decisions and assumptions** to **Decisions** and record only what the user answered.
- [ ] `plugins/dev-kit/skills/plan/SKILL.md` step 1: when given an issue file, take its `## Decisions` as settled, just like a `grill` summary from this session, and do not ask about them again.
- [ ] `plugins/dev-kit/skills/issue/references/new.md`: when `grill` ran in this session, the draft gets a `## Decisions` section after Goal. It holds the confirmed decisions that apply to this issue, so each issue split from one `grill` carries its own. Without a `grill` summary, the draft has no such section.
- [ ] Update the `grill-breakdown` and `grill-small-no-breakdown` prompts and graders, which ask for and grade an Assumptions section.
- [ ] Add a `grill-small-choices-batched` eval: in a request with several small open choices, `grill` asks them in one batched question with defaults and lists no Assumptions.
- [ ] Add a `plan-asks-open-choice` eval: in a request that leaves a choice open, `plan` asks before writing the plan file and does not record a choice of its own.
- [ ] Add an `issue-new-carries-decisions` eval: after a `grill` summary in the same session, the issue draft has a `## Decisions` section with the decisions that apply to it.
- [ ] Add a `plan-reads-issue-decisions` eval: the fixture has an issue file with `## Decisions`, and `plan` neither asks about those decisions nor contradicts them.
- [ ] Check that `issue-start-linked-plan/fixture.sh` still passes with its old `## Decisions and assumptions` heading.
- [ ] Update `CHANGELOG.md`.

## Acceptance criteria

- `grep -n -i "assumption" plugins/dev-kit/skills/grill/SKILL.md plugins/dev-kit/skills/plan/SKILL.md` finds nothing.
- `grill/SKILL.md` frontmatter has `model: opus`, and `plan/SKILL.md` has no `model:` field.
- In a new session, `plan` run on an issue file with a `## Decisions` section asks no question that section already answers. The `plan-reads-issue-decisions` eval checks this.
- The new and changed evals pass at the project's usual bar.
- `node --test tests/hooks.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- `plan` step 2's fallback that marks guessed file paths when `impact-mapper` finds nothing. Those paths are facts to check, not decisions for the user.
- `debug/references/tracing.md`, whose "assumptions" are about code behaviour.
- Pinning a model for `plan`. It stays on the session model because it checks the `implementer`'s Sonnet output.
- Saving `grill`'s summary to a file before the user confirms it. It stays a chat draft until the user's yes.

## Depends on

none
