# Case tags drive eval run flags

## Goal

Each eval case declares the run flags it needs as tags. The `eval-runner` then builds the `claude plugin eval` flags from those tags instead of working them out from the prose in `docs/memory/skill-evals.md`. This saves session context on every run and stops cases failing because a flag was forgotten.

Plan: [2026-12-04-eval-case-tags.md](../plans/2026-12-04-eval-case-tags.md)

## Decisions

- Tags are `scaffold` (→ `--scaffold`), `writes` (→ `--allow-tools Edit Write`), `bash` (→ `--allow-tools Bash`) and `llm-judge` (→ `--judge-model sonnet`).
- Every existing case gets its tags.
- Once the tags carry this information, the lines in `skill-evals.md` that say which case needs which flag are removed.

## Tasks

- [x] Find out whether `prompt.md` frontmatter accepts `tags:` or whether only `case.yaml` does. Record the answer in `docs/memory/skill-evals.md`.
- [x] Add a `flags <case...>` subcommand to `scripts/eval-history.mjs` that prints the flags for the given cases' tags. Unit-test it in `tests/eval-history.test.mjs`.
- [x] Tag all 43 cases under `plugins/dev-kit/evals/`.
- [x] `.claude/agents/eval-runner.md`: take the flags from the `flags` subcommand instead of from the memory prose.
- [x] `docs/memory/skill-evals.md`: remove the lines that say which case needs which flag.

## Acceptance criteria

- `claude plugin eval plugins/dev-kit --tag scaffold` selects exactly the cases that have a `fixture.sh`.
- `node scripts/eval-history.mjs flags grill-vague-request` prints `--scaffold` (with `--judge-model sonnet`, since the case has an `llm` grader).
- `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- Changing any case's prompt or graders.

## Depends on

none
