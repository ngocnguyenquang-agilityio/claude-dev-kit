# Audit backlog quick wins: A14, A18, A20 and A21

## Goal

Clear the open items of `docs/audit-backlog.md` that are small and settled: A14, A18, A20 and A21. Each is a false block, a wrong doc line or a failure in a common setup.

## Tasks

- [x] A14: `plugins/dev-kit/hooks/package-manager-guard.mjs` lets read-only `npm view`, `npm ls`, `npm outdated` and `npm explain` through in a pnpm or yarn project; hook tests
- [x] A18: `README.md` names the Node version CI tests (20+), or CI adds the version the README names
- [x] A20: the `wipNote` name no longer collides for `feat/a-b` and `feat-a/b`; one helper computes it for `session-start`, `context-nudge`, `kit-config`, `session-state` (#84) and `handoff`; hook tests
- [x] A21: `plugins/dev-kit/agents/reviewer.md` diffs against the local base branch when there is no `origin` remote, and says so in its report
- [x] Remove the four items from `docs/audit-backlog.md`; `CHANGELOG.md` under Unreleased

## Acceptance criteria

- `npm view react version` passes the guard in a pnpm fixture; `npm install` is still blocked there.
- Branches `feat/a-b` and `feat-a/b` get different note paths.
- Manual check: the reviewer, run in a repository with no remote, diffs against the local base branch and says so in its report. The `review-*` evals cannot show this: they grant no `Bash`, so the reviewer never fetches.
- `node --test tests/hooks.test.mjs tests/inventory.test.mjs` passes.
- `claude plugin validate --strict plugins/dev-kit` and `claude plugin validate --strict .` pass.

## Out of scope

- A19 (version pins in CI) and the gotchas A25 and A26.
- Migrating notes already written under the old names.

## Plan

[docs/plans/2026-11-30-audit-quick-wins.md](../plans/2026-11-30-audit-quick-wins.md)

## Depends on

#84. A20 makes one helper compute the `wipNote` name, which #84's session-state hook also computes, so it starts after #84 is merged.

## Decisions

Settled with `grill` on 2026-11-30.

- A20: the note path mirrors the branch as nested folders: `feat/a-b` gets `.claude/wip/feat/a-b.md`. Git forbids a branch `feat` next to `feat/x`, so two branches never share a path. `wipNoteName()` in `lib.mjs` is the only place that computes it; `kit-config.mjs` calls it instead of its own copy, and the `handoff` skill's sentence about replacing `/` with `-` is rewritten.
- A14: in a project that uses one package manager, the guard lets read-only commands from the others through: npm `view`/`info`/`show`, `ls`/`list`, `outdated`, `explain`/`why`; pnpm `view`/`info`, `ls`/`list`, `outdated`, `why`; yarn `info`, `why` (`list` and `outdated` dropped in review: on Yarn 2+ they are not built in, so yarn runs a `package.json` script of that name); bun `pm ls`, `outdated`; `--version` and `help` for any manager. `audit` and everything else stay blocked.
- A18: drop Node 18. `README.md` says Node 20+, CI stays on 20, and `session-start` adds one line to its context when Node is below 20 (for example "dev-kit needs Node 20+, found 18.x"); hook test. The other hooks keep running, because a guard that refuses with `onFailure: "block"` would lock every tool.
- A21: with no `origin` remote, both the `reviewer` agent and the `handoff` skill use the local base branch instead of `origin/<base>`, and say so. The reviewer skips the fetch. Both get a manual check, since no eval grants `Bash`.
- Old notes, in this repo only and once: delete `chore-drop-audit-quick-wins.md`, `feat-impact-mapper-agent.md`, `commit-msg-53.txt` and `pr-body-53.md` from `.claude/wip/` (merged branches, leftover #53 drafts); move `feat-issue-finish-partial.md` to `.claude/wip/feat/issue-finish-partial.md`, since #79 is open and the note holds its plan; keep `main.md`, whose path does not change. Do the move together with A20 so `session-start` keeps finding the note. The plugin does not migrate notes in other projects.

### Assumptions

- `npx`, `pnpx` and `bunx` stay blocked in a project that uses a different manager.
- The `handoff` fallback matches `baseRef()`: `origin/<base>` when it exists, else the local `<base>`.

### Open risks

- The yarn allowlist keeps only `info`, `why` and `help`, which Yarn 1 and Yarn 2+ both build in.
- The `handoff` fallback is prose in a skill; no test catches a regression.
