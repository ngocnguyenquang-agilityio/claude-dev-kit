# Plan: case tags drive eval run flags (#115)

Goal: every eval case declares the run flags it needs as `tags:` in its `prompt.md` frontmatter, and `node scripts/eval-history.mjs flags <case...>` turns them into `claude plugin eval` flags, so `eval-runner` and the `eval` skill stop deriving flags from the prose in `docs/memory/skill-evals.md`.

Issue: [docs/issues/115-eval-case-tags.md](../issues/115-eval-case-tags.md)

## Steps

- [x] 1. Add the `flags` subcommand to `scripts/eval-history.mjs`
  - **What**: `flags <case...>` reads the `tags:` line of each `<root>/plugins/dev-kit/evals/<case>/prompt.md` frontmatter (minimal parser, no dependency; reuse `option`, `fail`, `usage`, `VALUE_FLAGS` and the positional parsing) and prints one line of flags for the union of tags: `scaffold` → `--scaffold`, `llm-judge` → `--judge-model sonnet`, `writes` and `bash` merged into one `--allow-tools` (`Edit Write`, plus `Bash` unless `process.platform` is `win32`). No case names, a case folder or `prompt.md` that does not exist, or an unknown tag exits 1 with a message. Update the header comment and `usage()`. Add a `flags` describe block to `tests/eval-history.test.mjs` that builds a throwaway case tree under `--root` and covers: each tag's flag, the union over two cases with one merged `--allow-tools`, `bash` with the expectation keyed on `process.platform`, a case with no tags printing an empty line, and each of the three exit-1 cases.
  - **Done when**: `node --test tests/eval-history.test.mjs` reports the 11 existing tests and at least 7 new ones passing, 0 failing.
- [x] 2. Tag all 43 cases
  - **What**: add a `tags: [...]` line to the frontmatter of every `plugins/dev-kit/evals/*/prompt.md`, from what the case already has: `scaffold` when `fixture.sh` exists (36), `writes` when `allowed_tools` has `Write` or `Edit` (21), `bash` when it has `Bash` (8), `llm-judge` when a grader has `type: llm` (38). A case with none of these gets `tags: []`. No other line changes.
  - **Done when**: a one-off check prints 0 mismatches. It recomputes the four tag sets from `fixture.sh`, `allowed_tools` and the graders for each case and compares them with `node scripts/eval-history.mjs flags <case>`. `git diff --stat -- plugins/dev-kit/evals` shows 43 files, each with 1 insertion and 0 deletions.
- [x] 3. Point the eval runner, skill and rule at `flags`
  - **What**: `.claude/agents/eval-runner.md` builds the flags for a run with `node scripts/eval-history.mjs flags <cases>` instead of reading them from `docs/memory/skill-evals.md`. It still reads that file for how to read a failure, and still adds any flags its prompt gives. `.claude/skills/eval/SKILL.md` step 3 adds a `tags:` line to the `prompt.md` frontmatter with the four tags and when each applies, and step 4 takes flags from `flags` instead of listing them per case. `.claude/rules/evals.md` step 2 takes the flags from `flags`.
  - **Done when**: `grep -n "eval-history.mjs flags" .claude/agents/eval-runner.md .claude/skills/eval/SKILL.md .claude/rules/evals.md` finds at least one line in each file. `grep -n "flags each case needs\|which cases need" .claude/agents/eval-runner.md .claude/skills/eval/SKILL.md .claude/rules/evals.md` finds no line that sends the reader to the memory file for flags.
- [x] 4. Docs: memory, README, changelog, issue file
  - **What**: in `docs/memory/skill-evals.md`, remove line 5 (`grill-vague-request` and `grill-repo-fact` need `--scaffold`) and add one line saying that `tags:` in `prompt.md` frontmatter is read by `--tag` and accepted by `validate --strict` (#115). In `README.md`, replace the per-case lists of which cases need `--scaffold` and which list `Bash` with one sentence pointing at the tags and `flags`, and add `flags` to the `eval-history.mjs` paragraph. Add a `Changed:` line under Unreleased in `CHANGELOG.md`. In `docs/issues/115-eval-case-tags.md`, change "44" to "43".
  - **Done when**: `grep -n "grill-repo-fact" docs/memory/skill-evals.md` finds no flag line. `grep -c "flags" README.md` is at least 1 more than on `main`. `grep -n "#115" CHANGELOG.md` finds 1 line. `grep -n "44" docs/issues/115-eval-case-tags.md` finds nothing.
- [x] 5. Checks, eval smoke and review
  - **What**: run the project checks. For the eval check, the user settled on a selection check plus one smoke run instead of every edited case 3 times. First, `claude plugin eval plugins/dev-kit --ablation none --tag nosuch` must say no cases were found, which proves `--tag` filters. Then spawn `eval-runner` with `grill-vague-request`, 1 run, and the flags from `flags grill-vague-request`. Finally run the `review` skill. Tick every step here and every task in the issue file.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs tests/eval-history.test.mjs` shows 0 failures. `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass. The smoke run is 1 of 1. The review has no open Block. `grep -c "\- \[ \]" docs/plans/2026-12-04-eval-case-tags.md docs/issues/115-eval-case-tags.md` prints 0 for both files.
  - **Watch for**: plan step boxes left unticked after the step is done (count 2). Tick each step here as soon as its check passes, and tick the issue file's tasks before reporting done.

## Out of scope

- The case generator (#118), the failure summary (#116) and smoke-first runs (#117).
- Any change to a case's prompt text or graders.
- `.github/workflows/evals.yml`: it passes every flag to the whole suite, so tags do not change it.
- Running every edited case 3 times (see Decisions).

## Decisions

- Tags and their flags: `scaffold` → `--scaffold`, `writes` → `--allow-tools Edit Write`, `bash` → `--allow-tools Bash`, `llm-judge` → `--judge-model sonnet` (from grill).
- Every existing case gets its tags, and the memory lines that say which case needs which flag are removed (from grill).
- Tags go in `prompt.md` frontmatter. This was checked on a copy of the plugin: `--tag` selected the case and `validate --strict` passed.
- On `win32`, `flags` leaves `Bash` out of `--allow-tools`, because Windows refuses that grant.
- Verification: a `--tag` selection check plus one 1-run smoke of a tagged case, instead of every edited case 3 times. The full suite stays in the weekly CI, and the finish report states this exception to `.claude/rules/evals.md`.
- `flags` takes the union over the cases given and prints one merged `--allow-tools`. No case names, an unknown case or an unknown tag makes it exit 1.
- The README's per-case flag lists are replaced with a pointer to the tags, and there is one CHANGELOG line. The issue's case count is corrected to 43.

## Open questions

none
