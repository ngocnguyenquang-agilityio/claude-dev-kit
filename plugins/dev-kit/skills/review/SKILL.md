---
name: review
description: Reviews all pending changes before work is reported done. Use after finishing any file changes, before handing over commit commands, and whenever the user asks to review, check or look over their changes or a diff, even one pasted into the chat from another branch, PR or repository.
allowed-tools: Bash(node "${CLAUDE_PLUGIN_ROOT}/hooks/kit-config.mjs")
---

# Review

Review everything pending, committed or not. Run it once at the end of a unit of work, not after every edit. It always runs when the work changed any file, docs and config included, so the spec (issue, plan or request) is still checked.

## Hand over to the reviewer

- **Config**: first run `node "${CLAUDE_PLUGIN_ROOT}/hooks/kit-config.mjs"`. It prints the config as JSON, so you never guess the base branch, issues folder or checks. A step, not a `!` injection: an injected command that cannot run stops the whole skill from loading, and plugin evals on Windows refuse every shell. It gives `baseBranch`, the `checks` commands, `issuesDir` and the branch's issue number. If it cannot run, say so, and name every config value you then use and where you took it from, so the user can correct it.
- **Issue**: the number comes from the caller (for example `issue finish`), else `branch.issue` in the config. Pass the issue file path `<issuesDir>/<NN>-*.md` too when `issuesDir` is set. If `branch.issues` lists more than one number and no caller gave one, name the conflict in the report. Do not block on asking.
- **No issue**: pass the file path of the plan the user approved instead (plans are saved under `docs/plans/`). With no plan either, pass the user's request verbatim. The reviewer cannot see this conversation, so paste the text rather than refer to it. Only with none of the three does the Spec axis get skipped.
- **Pasted diff**: pass it verbatim. The reviewer reviews the pasted text alone and needs no checkout of its repository, so spawn it for every pasted diff, whatever its size or where it came from, and never review inline in this session. If the diff is not the pending work on this branch (another branch, PR or repository), tell the reviewer to review the pasted text instead, and say so in the report. For such a diff, the spec is the task that came with it, not this branch's issue; and fixes, the check re-run and the pattern record in "After the review" do not apply: report every finding as "needs your decision" for its author. Run the config step anyway.
- **Pattern file**: tell the reviewer that changes to `docs/memory/review-patterns.md` and its index line in `docs/memory.md` come from this skill's own record step, so they are not Scope findings.

Spawn, for every review, the `reviewer` agent (`subagent_type: "dev-kit:reviewer"`) with the base branch and the spec (issue number and file path, plan, or request) in its prompt. It owns the diff handling, the six axes and the levels. Do not repeat its review here. It reports Block, Should fix and Nit items, a spec table and Follow-ups.

## After the review

Fix Block and Should fix items, except Scope items: the user may want that extra change, so report them as "needs your decision" and never revert them. When a Block fix changes more than a few lines, spawn the reviewer once more on the new diff; there is no third run, so report what is still open. Then re-run every command under `checks` from the config. This skill owns that re-run: callers such as `issue finish` and `/dev-kit:ship commit` don't repeat it. A check the config lists as `null` doesn't exist in this project: say "not verified" for it rather than skipping silently.

Record patterns. For each Block and Should fix finding, name its kind in a few plain words: a kind of mistake, not this instance (for example "off-by-one in a threshold or range bound"). Skip Scope findings, and skip this whole step when the reviewed diff was pasted from another branch, PR or repository. Do it whether or not the finding was then fixed. In `docs/memory/review-patterns.md`, if a line means the same kind, raise its count by one and set its date to today, editing that line in place; otherwise add `- <kind>: 1 (last seen YYYY-MM-DD)`. Bump a kind at most once per review run. Keep the file to 20 kind lines, heading not counted: when full, drop the count-1 line seen longest ago before adding, or the line seen longest ago when no line has count 1. When the file or its index line in `docs/memory.md` is missing, create it; the index line is a link and "read before planning or reviewing a change". Write plain words only: no code, no backticked paths, no secrets, because SessionStart checks backticked paths in topic files as repo paths.

Report:

1. One-line verdict: clean, or has Block items.
2. Findings under the headings Block, Should fix and Nit, named exactly so, each with `file:line`, the problem, the fix, and whether it is "fixed" or "needs your decision".
3. Patterns: each line added or bumped in `docs/memory/review-patterns.md` with its new count, or `none`.
4. Follow-ups: problems outside the diff, left alone.

No praise filler, no restating the diff. This skill never runs `git commit` or `git push`.
