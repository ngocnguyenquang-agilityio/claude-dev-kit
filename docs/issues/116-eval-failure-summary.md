# Failure summary for the eval runner

## Goal

`node scripts/eval-history.mjs failures <report>` prints compact evidence for each failed run, so the `eval-runner` no longer reads the full `aggregate-result.json` and the raw traces.

## Decisions

- For each failed run, the output shows the case, the run number, each grader's vote and explanation, and the reply's last `result` line, capped at about 40 lines.
- It lives as a subcommand of `eval-history.mjs`, not as a new script.

## Tasks

- [x] Add the `failures` subcommand to `scripts/eval-history.mjs` and unit-test it in `tests/eval-history.test.mjs` with a fixture report and trace.
- [x] `.claude/agents/eval-runner.md`: classify failures from the subcommand's output, and open a trace only when that output is not enough.

## Acceptance criteria

- On a report that has no failed runs, `failures` prints nothing and exits 0.
- `node --test tests/hooks.test.mjs tests/eval-history.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- How failures are classified (skill miss, grader miss or judge miss).

## Depends on

none
