# Plan: audit backlog quick wins (#87)

Issue file: `docs/issues/87-audit-quick-wins.md` (see its `## Decisions`).

**Goal**: clear A14, A18, A20 and A21 from `docs/audit-backlog.md`: the package-manager guard stops blocking read-only commands, the kit says and checks Node 20+, branch note paths can no longer collide, and the reviewer and `handoff` work in a repository with no `origin`.

- [x] 1. A20: note paths as nested folders
  - **What**: `wipNoteName()` in `plugins/dev-kit/hooks/lib.mjs:233` keeps the branch's `/` as folders (`.claude/wip/feat/a-b.md`). `kit-config.mjs:36` calls `wipNoteName()` instead of its own copy. Check that `session-start.mjs`, `context-nudge.mjs` and `session-state.mjs` need no change beyond the helper (`session-state.mjs:124` already creates folders recursively). `skills/handoff/SKILL.md:24` describes the nested path. Update the expected paths and fixtures in `tests/hooks.test.mjs` (:142, :988, :1066, :1089, :1162, :1200-1202, :1722-1733, `noteOf`) and in `evals/handoff-basic/graders/criteria.md:7` and `evals/handoff-secret/graders/criteria.md:7`. New kit-config test: `feat/a-b` and `feat-a/b` get different `wipNote` paths.
  - **Done when**: `node --test tests/hooks.test.mjs` passes with 0 failures, including the new collision test; `grep -rn 'replaceAll("/", "-")' plugins tests` gives 0 hits.

- [x] 2. Move this repo's old notes
  - **What**: in `.claude/wip/` (gitignored, local only), delete `chore-drop-audit-quick-wins.md`, `feat-impact-mapper-agent.md`, `commit-msg-53.txt` and `pr-body-53.md`; move `feat-issue-finish-partial.md` to `feat/issue-finish-partial.md`; keep `main.md`.
  - **Done when**: `ls -R .claude/wip` shows only `main.md` and `feat/issue-finish-partial.md`; `git status --porcelain` shows no change from this step.

- [x] 3. A14: read-only commands of other managers pass the guard
  - **What**: `plugins/dev-kit/hooks/package-manager-guard.mjs:23-33` allows these when the binary is a manager other than the project's: npm `view`/`info`/`show`, `ls`/`list`, `outdated`, `explain`/`why`; pnpm `view`/`info`, `ls`/`list`, `outdated`, `why`; yarn `info`, `list`, `outdated`, `why`; bun `pm ls`, `outdated`; `--version` and `help` for any manager. Use `commandSegments`, `commandIndex` and `binaryName` from `lib.mjs`. `npx`, `pnpx` and `bunx` stay blocked. Tests in the guard's `describe` (`tests/hooks.test.mjs:192-225`), with an npm fixture next to `pnpmProject()` (:65).
  - **Done when**: `node --test tests/hooks.test.mjs` passes with 0 failures, and the new tests show that in a pnpm project `npm view react version`, `npm ls`, `yarn why x`, `bun pm ls` and `npm --version` pass, while `npm install`, `npm audit` and `npx x` are blocked, and in an npm project `pnpm why x` passes and `pnpm add x` is blocked.

- [x] 4. A18: Node 20+
  - **What**: `README.md:21` says Node 20+. `lib.mjs` exports a function that takes a Node version string and returns the warning line for a version below 20 (for example "dev-kit needs Node 20+, found 18.19.0"), or nothing; `session-start.mjs` adds it to `sections` before its output at :152, always, not gated by `sessionStart.context`. Tests import that function from `lib.mjs` (CI runs only Node 20, so the hook can't be run on 18), plus one test that runs session-start on the current Node and sees no warning.
  - **Done when**: `node --test tests/hooks.test.mjs` passes with 0 failures, including the tests for 18.19.0 (warning), 19.9.0 (warning), 20.0.0 and 22.1.0 (none); `grep -n "Node 18" README.md` gives 0 hits.

- [x] 5. A21: no-origin fallback in the reviewer and handoff
  - **What**: `plugins/dev-kit/agents/reviewer.md:11-13`: when `git remote` lists no `origin`, skip the fetch, take the merge-base with the local `<base>`, and say in the report that it diffed against the local base. `skills/handoff/SKILL.md:17`: use `origin/<baseBranch>` when it exists, else the local `<baseBranch>`, and say so in the note.
  - **Done when**: manual check in a scratch repo with a `main` branch, a feature branch with one commit and no remote: the `dev-kit:reviewer` agent diffs against local `main` and says so in its report; following `handoff` step 1 there, `git log` shows the feature commit. `claude plugin validate --strict plugins/dev-kit` passes.

- [x] 6. Docs
  - **What**: remove A14, A18, A20 and A21 from `docs/audit-backlog.md` and add them to its "Done since the audit" line; `CHANGELOG.md` under Unreleased: one entry per item, and fix the Unreleased #84 line if it names the old `<branch>.md` scheme; tick the tasks in `docs/issues/87-audit-quick-wins.md`.
  - **Done when**: `grep -nE "^- A(14|18|20|21)\." docs/audit-backlog.md` gives 0 hits; CHANGELOG has the four entries under Unreleased.

- [x] 7. Checks and review
  - **What**: run the full checks and the `review` skill.
  - **Done when**: `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes with 0 failures; `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass; `review` reports no Block findings.

## Out of scope

- A19 (CI version pins), A25 and A26.
- Migrating notes in other projects; the plugin leaves old flat notes in place.
- The other `origin/` uses in `issue start`, `ship` commit/pr and `issue finish`.
- Historical plans in `docs/plans/` that name the old note path.

## Decisions and assumptions

- From `grill` (see the issue file): nested note folders; the allowlist above; README 20+ plus a session-start warning, not a hard stop; the reviewer and handoff fallback; this repo's notes cleaned once.
- Step 2 runs right after step 1, so `session-start` keeps finding the #79 note.
- The Node check is a `lib.mjs` function tested directly, because a test cannot run the hook on Node 18 and an environment override would be config added only for tests.
- The `handoff-basic` and `handoff-secret` evals are not rerun: only their expected path text changes. Risk: a grader typo would show up only on their next run.

## Open questions

none
