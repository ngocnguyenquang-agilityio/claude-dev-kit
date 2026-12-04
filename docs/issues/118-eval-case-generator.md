# Generator for new eval cases

## Goal

`scripts/new-eval.mjs` writes the boilerplate for a new case, so the `eval` skill only writes the prompt text and the behavior's own graders. That removes most of the repeated work in writing a case and the tokens spent typing it.

## Decisions

- The command is `node scripts/new-eval.mjs <component>-<behavior> --preset read|write|agent|bash [--fixture]`.
- Each preset maps to an `allowed_tools` set already in use today:
  - `read`: `[Read, Glob, Grep, Skill]`
  - `write`: adds `Write, Edit`
  - `agent`: adds `Agent`
  - `bash`: adds `Bash`
- The script writes `prompt.md` with its frontmatter, `graders/skill-fired.md`, the case's tags and, with `--fixture`, a `case.yaml` and a `fixture.sh` stub that uses plain `node --test`.
- The 30 existing `skill-fired.md` copies stay as they are.

Plan: `docs/plans/2026-12-04-eval-case-generator.md`.

## Tasks

- [x] Add `scripts/new-eval.mjs`. It refuses a name that does not start with a known component, or a folder that already exists.
- [x] Unit-test it in `tests/new-eval.test.mjs` against a temp folder.
- [x] `.claude/skills/eval/SKILL.md` step 3: call the script first, then write only the prompt and the behavior's graders.

## Acceptance criteria

- `node scripts/new-eval.mjs grill-demo --preset read` writes a case that `claude plugin validate --strict plugins/dev-kit` accepts. Delete the case afterwards.
- `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs tests/new-eval.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Rewriting existing cases.
- Using `claude plugin eval init`.

## Depends on

- #115: the generator writes the tags that #115 defines.
