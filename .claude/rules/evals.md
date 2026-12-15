# Evals for plugin changes

This rule is for work in this repo only. It does not ship with the plugin.

"Changed" means the diff against the merge-base with `origin/<baseBranch>`, uncommitted and untracked files included. A change that touches only other paths (`docs/`, `.claude/`, `scripts/`, `CHANGELOG.md`) needs no eval step.

## When planning

When the branch changes anything under `plugins/dev-kit/skills/`, `plugins/dev-kit/agents/` or `plugins/dev-kit/hooks/`, the plan or the task list gets a step that uses the `eval` skill for the changed behavior. This holds for a plan file from the `plan` skill and for the task-list steps of a small change.

## At `issue finish`

Run the affected cases after the checks and before the review, so the reviewer sees any fix an eval led to.

1. Find the affected cases in `plugins/dev-kit/evals/`:
   - A changed skill `plugins/dev-kit/skills/<name>/` maps to the cases named `<name>-*`.
   - A changed agent or hook maps to the cases whose `prompt.md`, `graders/` or `fixture.sh` mention its file name or its name. When none do, ask the user which cases cover it.
   - A case added or edited on the branch runs too.
2. Spawn the `eval-runner` agent with those cases as a smoke run, 1 run. Then spawn it again with 3 runs for the cases whose smoke run passed. It builds the flags from the cases' tags. Do not run the full suite: it only runs by hand from the Evals workflow.
3. A case passes at 3 of 3 runs. A failed smoke run or a lower score is diagnosed (skill, grader or judge miss) and run again as 1 run first once fixed, never reported as passed.
4. Report each case's score in the finish report. If the agent skipped `record` because the tree is dirty, print its `record` command next to the commit commands.
