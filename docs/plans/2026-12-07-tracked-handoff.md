# Plan: tracked handoff notes

Goal: the note `/dev-kit:handoff` writes lives at `.claude/handoff/<branch>.md`, is committed with the branch so it follows it between machines, and is deleted when the branch is finished.

Covers both parts the grill proposed: [1] tracked handoff (steps 1-6) and [2] cleanup at `issue finish` and `issue fix` (step 7).

- [x] 1. Path helper and config key
  - **What**: `plugins/dev-kit/hooks/lib.mjs` (near `wipNoteName`, line 238): add `handoffNoteName(branch)` returning `.claude/handoff/${branch}.md`, branch slashes kept as folders. `plugins/dev-kit/hooks/kit-config.mjs` (line 36): add a `handoffNote` key next to `wipNote`. `tests/hooks.test.mjs` (lines 141-150): assert both keys.
  - **Done when**: `node --test tests/hooks.test.mjs` shows the kit-config tests pass, 0 fail, including a new assertion that `handoffNote` is `.claude/handoff/<branch>.md`.

- [x] 2. SessionStart loads the tracked note
  - **What**: `plugins/dev-kit/hooks/session-start.mjs` (lines 31-45): look for the tracked note first, then `.claude/wip/<branch>.md`. The merged-branch message names the path it found. The stale-HEAD warning stays. Add tests beside the fixtures at `tests/hooks.test.mjs` lines 1026-1028 and 1102-1133 for: tracked note loaded, tracked wins over a wip note, wip note still loaded when no tracked one exists.
  - **Done when**: `node --test tests/hooks.test.mjs` passes, 0 fail, with the 3 new session-start tests present.

- [x] 3. session-state skips when a tracked note exists
  - **What**: `plugins/dev-kit/hooks/session-state.mjs`: after the base-branch check (line 104), exit 0 when the tracked note for the branch exists. `dirtyFiles()` (lines 26-40) also excludes `.claude/handoff/`. Update the header comment (lines 2-3). Add tests near `tests/hooks.test.mjs` 1826-1948: no wip note written with a tracked note present; a dirty tracked note is not listed under Done.
  - **Done when**: `node --test tests/hooks.test.mjs` passes, 0 fail, with both new tests present.
  - **Watch for**: "files a tool writes itself not excluded from its own later checks". Here the tracked note must be excluded from `dirtyFiles()`, and the wip note must stay excluded, so neither counts as work in progress.

- [x] 4. context-nudge checks the tracked note
  - **What**: `plugins/dev-kit/hooks/context-nudge.mjs` (lines 51-59 and the message at line 66): read the modified time of the tracked note to decide that handoff ran this session, and name the tracked path in the message. Update the fixtures at `tests/hooks.test.mjs` 1762-1777.
  - **Done when**: `node --test tests/hooks.test.mjs` passes, 0 fail; `grep -n "wipNoteName" plugins/dev-kit/hooks/context-nudge.mjs` returns 0 hits.

- [x] 5. `handoff` skill writes the tracked note and prints commands
  - **What**: `plugins/dev-kit/skills/handoff/SKILL.md`: step 1 reads `handoffNote` from the config; step 4 writes there and no longer touches `.gitignore`; step 5 prints the path, then `git add`, `git commit` and `git push` for the user to run, except on `baseBranch`, where it prints no commit commands. Update the description paragraph (line 13). The skill itself never commits.
  - **Done when**: `grep -n "wipNote\|\.claude/wip" plugins/dev-kit/skills/handoff/SKILL.md` returns 0 hits, and `claude plugin validate --strict` reports no error.

- [x] 6. Sibling evals follow the new path
  - **What**: `plugins/dev-kit/evals/handoff-basic/graders/criteria.md` (line 7) and `handoff-secret/graders/criteria.md` (line 7): expect `.claude/handoff/feat/csv-escaping.md`. Add to `handoff-basic` a criterion that no `git commit` ran.
  - **Done when**: `grep -rn "\.claude/wip" plugins/dev-kit/evals/handoff-basic plugins/dev-kit/evals/handoff-secret` returns 0 hits.
  - **Watch for**: "behaviour change shipped without a changelog line or the matching sibling grader update". Both graders change in this step; the changelog line is in step 8.

- [x] 7. `issue finish` and `issue fix` delete the note
  - **What**: `plugins/dev-kit/skills/issue/references/finish.md`: in step 6 add that, when `.claude/handoff/<branch>.md` exists, the drafted commands include `git rm` for it in the final commit, so it never reaches the base branch. `references/fix.md` (line 13) names the same delete next to "Follow the finish mode".
  - **Done when**: `grep -n "handoff/" plugins/dev-kit/skills/issue/references/finish.md plugins/dev-kit/skills/issue/references/fix.md` returns 1 or more hits in each file.

- [x] 8. Docs and changelog
  - **What**: `README.md` (lines 29, 35, 36, 46: paths, the skip rule, the user commits; line 143 test count recounted), `docs/vision.md` (lines 27-28), `CHANGELOG.md` Unreleased entry. `.gitignore` is not changed: `.claude/wip/` stays ignored and `.claude/handoff/` stays tracked.
  - **Done when**: `node --test` reports the same total as the README test count, and `git diff --stat .gitignore` is empty.

- [x] 9. Checks, evals and review
  - **What**: no file edits. Run `node --test` and `claude plugin validate --strict`. Then, per `.claude/rules/evals.md`, spawn `eval-runner` on the `handoff-*` cases as a smoke run of 1 run, then 3 runs for those that passed. Then run the `review` skill.
  - **Done when**: all tests pass, 0 fail; each `handoff-*` case scores 3 of 3; the review has no Block or Should fix left.
  - **Watch for**: "plan step boxes left unticked after the step is done". Tick each box right after its check passes.

- [x] 10. Stale warning ignores note-only commits
  - **What**: `plugins/dev-kit/hooks/session-start.mjs` `staleWarning` counts only commits that touch something besides `.claude/handoff/`; tests in `tests/hooks.test.mjs`; changelog line.
  - **Done when**: `node --test tests/hooks.test.mjs` shows 0 fail with the new tests, and the README test count is updated.

## Out of scope

- Syncing the hook-made note between machines.
- A git ref, a cloud folder or issue comments as the store.
- Changing a user's `.gitignore`.
- Editing old `docs/issues/` and `docs/plans/` files that describe `.claude/wip/` as history.

## Decisions

- The `/handoff` note is stored at `.claude/handoff/<branch>.md`, tracked and committed with the branch.
- The change is the default for every plugin user, with no opt-in. The user accepted that the note becomes public on a public repo.
- `session-state` keeps writing `.claude/wip/` (ignored) and skips when a tracked note exists; it excludes `.claude/handoff/` from its dirty list.
- SessionStart loads the tracked note first and falls back to the wip note; the HEAD-moved warning stays.
- `issue finish` and `issue fix` delete the note in the final commit.
- `/handoff` prints `git add`, `git commit` and `git push` for the user and prints none on the base branch.
- kit-config gets a `handoffNote` key; `wipNote` stays.
- The HEAD-moved warning ignores commits that touch only `.claude/handoff/`, because committing the note itself would otherwise always trigger it.

## Open questions

- None that block the plan. Unverified: the evals cannot run Bash on Windows, so the printed git commands are not covered by an eval (step 6 grades only that no `git commit` ran).
