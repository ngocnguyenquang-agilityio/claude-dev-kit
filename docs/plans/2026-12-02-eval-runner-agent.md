# Plan: eval-runner agent (#103)

Goal: add a repo-local `eval-runner` agent that runs given eval cases N times, works out why failed runs failed from their kept traces, records the results with `scripts/eval-history.mjs`, and returns a short report, so the main session's context stays clean.

Issue: [docs/issues/103-eval-runner-agent.md](../issues/103-eval-runner-agent.md)

## Steps

- [x] 1. Write the agent
  - What: new `.claude/agents/eval-runner.md`, frontmatter like `plugins/dev-kit/agents/implementer.md:1-6` (`name: eval-runner`, `tools: Read, Grep, Glob, Bash`, `model: sonnet`). Input: case names or a `--case` glob, runs (default 3), extra flags (`--scaffold`, `--allow-tools ...`, `--judge-model ...`), or instead the path of an existing `aggregate-result.json` to record only. Work: run `claude plugin eval plugins/dev-kit --ablation none --keep-temp --runs N --case <glob>` plus the given flags (flag names as in `claude plugin eval --help`); runs take minutes, so it runs the command in the background or with the longest timeout. For each failed run, read the grader votes from `aggregate-result.json` and the reply (the last `result` line of `<temp>/out/trace.jsonl`), reading only `out/` and never running git inside the kept folder (`docs/memory/skill-evals.md:16`), and classify it as a skill miss (the reply breaks the skill), a grader miss (the reply is right, the grader is too strict or tied to a tool) or a judge miss (an `llm` vote against a reply that meets its criteria). Then check `git status --porcelain`: clean → `node scripts/eval-history.mjs record <report>` and `compare --base main`; dirty → skip `record`, list the dirty paths and print the exact `record` command for later. It never passes `--commit` to get past the check, never commits and never writes memory. Report under 25 lines: per case `passes/N`, one line per failure with its class and evidence, record status, the `compare` lines for the cases that ran, and new gotchas for the main session to add to `docs/memory/skill-evals.md`.
  - Done when: `claude plugin validate --strict .` passes, and `grep -c` on the file finds each of `--keep-temp`, `out/trace.jsonl`, `eval-history.mjs record`, `compare --base main`, `skill miss`, `grader miss`, `judge miss` and `--commit` at least once.
- [x] 2. Document it
  - What: `README.md`, in the eval section after the `record`/`compare` paragraph (around line 153): one short paragraph naming `.claude/agents/eval-runner.md` (repo-local, not part of the plugin), what it takes and what it returns. `CHANGELOG.md` under `## Unreleased`: one `- Added: ... (#103)` bullet in the style of the lines around it. The agent list at `README.md:54` and `docs/vision.md:22` stays as is, since it lists plugin agents only.
  - Done when: `grep -c eval-runner README.md` prints 1 or more, `grep -n "(#103)" CHANGELOG.md` shows one line under `## Unreleased`, and `grep -n eval-runner README.md` shows no hit on line 54.
- [x] 3. Run the checks
  - What: no file changes; runs in this session.
  - Done when: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` reports 478 pass, 0 fail, and `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` both pass.
- [x] 4. Acceptance run on the uncommitted branch
  - What: no file changes. Spawn `eval-runner` with cases `review-pattern-record` and `grill-pushback`, 3 runs, `--scaffold --allow-tools Edit Write --judge-model sonnet`. If this session cannot spawn the new agent type (agents load at session start), say so and run this step in a new session.
  - Done when: the report gives a `passes/3` line for each of the two cases, names a class and evidence from the kept trace for each failed run (or there are none), and says `record` was skipped because of uncommitted changes, listing them.
- [x] 5. Record after the commit
  - What: no file changes by hand. After the user approves the commit, the untracked `docs/issues/104-eval-skill.md` and `docs/issues/105-eval-rule.md` still make the tree dirty: with the user's yes, stash them (`git stash push -u -- <both paths>`). Spawn `eval-runner` with the step 4 `aggregate-result.json` path to record only, then `git stash pop`.
  - Done when: `docs/evals/history.jsonl` gains one line per case for HEAD, the report prints the `compare --base main` lines for both cases, and both stashed files are back (`git status --porcelain` lists them).

## Out of scope

- Writing cases (#104) and the issue-work rule (#105).
- The weekly CI workflow and #93.
- Any file under `plugins/dev-kit/`.
- `scripts/inventory.mjs`, which counts plugin agents only and will not list `eval-runner`.

## Decisions and assumptions

- From `grill` (see the issue file's Decisions): repo-local, Sonnet, the agent runs and diagnoses while the main session writes memory, pass bar 3 of 3.
- `--ablation none` always, as every documented run uses it, so `skill-fired` stays in the score.
- The agent never passes `--commit REF`: it would get past the clean-tree check that keeps a result from being stamped on a commit it did not run on.
- An existing report can be recorded without a new run, so step 5 does not pay for six more sessions.
- No tests: the agent is a prompt with no code; steps 4 and 5 are its check.

## Open questions

none
