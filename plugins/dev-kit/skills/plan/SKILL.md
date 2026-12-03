---
name: plan
description: Breaks non-trivial work into small, verifiable steps, saves the plan to a file and waits for the user's yes. Use before implementing anything that changes 3 or more files or needs several dependent steps. Skip it when the whole change is one mechanical edit repeated across files, such as a rename.
---

# Plan

Turn the request into an ordered list of small steps. Each step must be independently verifiable.

## Process

1. Restate the goal in one sentence. Start from the decisions already settled: the `grill` skill's Decisions if it just ran in this session, and the `## Decisions` section of a given issue file. Never ask them again. If the work splits into independent parts, suggest one plan per part.
2. Find what the change touches and what it can reuse:
   - Spawn the `impact-mapper` agent (`subagent_type: "dev-kit:impact-mapper"`) with the change in plain words, and build the steps from its report. Reuse the functions and patterns it lists; name them by path.
   - Before deciding what changes in a Confirmed file, read the lines the report cites. Treat Likely and Possible items and its Blind spots as things to check, not facts.
   - If it fails, finds nothing or the project has no code yet, plan from what you can read yourself, mark the paths you guessed and list them under Open questions; do not stop to ask first (paths only, decisions are still asked in step 3).
   - When `docs/memory/review-patterns.md` exists, read it too. It lists kinds of mistakes past reviews caught, each with a count.
3. Ask every decision the request and the settled Decisions leave open, before writing the steps. Ask only when the answer changes what gets built; if every answer leads to the same work, do not ask. Small or easily reversed choices never take a silent default: put them in one batched question that lists each choice with its recommended default, worded so "yes" accepts all and the user can change any one. Then wait for the answers before writing the plan file.
4. Write the steps. Each step, including a final checks or review step, is a top-level line `- [ ] N. <title>`, unindented so SessionStart can count it, with two indented bullets under it (three with a Watch for):
   - **What** changes (files or areas).
   - **Done when**: a runnable check (test command, typecheck, or a specific manual check) and the result that means it passed, such as "3 new tests pass, 0 fail". A step that renames or removes a symbol also greps for the old name and expects 0 hits.
   A third bullet, **Watch for**, comes only from `docs/memory/review-patterns.md`: on a step that a kind with count 2 or more applies to, name that kind and how it could show up in this step, such as which bound. Never use it for other risks or edge cases; those go in What, Done when or Open questions. With no such file, or no kind with count 2 or more that fits the step, the step has no Watch for.
   No "TBD", "handle edge cases" or "works correctly", and no finished code: the plan says what to change, not the change itself.
5. Order steps so each leaves the project in a working state.
6. Check that every requirement and acceptance criterion maps to at least one step.
7. End with:
   - **Out of scope**: what this work leaves alone, or `none`.
   - **Decisions**: only what the user settled, including any carried over from `grill` or the issue file.
   - **Open questions**: only what blocks the plan.

## Output

Write the plan to `docs/plans/YYYY-MM-DD-<slug>.md` and give its path, so `handoff` and a later session can pick it up. When the work has an issue, link the plan from the issue file. The plan file is committed with the work, like the issue file.

Show the whole plan in chat as the file has it, goal and every Done when included, not a summary: the user approves what they read. Then wait for their yes before implementing.

## Implement

After the yes, take the steps in order. Do not edit a step's files yourself: the steps run on Sonnet so this session's model is spent on decisions and checks. A step that changes no files, such as the final checks or review step, runs in this session.

1. Spawn the `implementer` agent (`subagent_type: "dev-kit:implementer"`) with the step's What, Done when and Watch for (if any), and the plan file path.
2. Read its report. If it is a question, answer it from the plan and spawn the agent again with the answer, or ask the user when the plan does not settle it; this is not the retry. Otherwise run the step's Done when check yourself. Move on only when it gives the expected result.
3. When the check gives the expected result, tick the step in the plan file (`- [ ]` to `- [x]`) before the next step. Never tick before the check passes or when it failed.
4. If the check fails, spawn the agent once more with the same step and the failing output. If it fails again, stop: report the step, the output and what both attempts tried, and wait for the user.

When asked to continue or resume a plan, read the plan file and start at its first unticked step. Do not re-run or re-spawn the agent for ticked steps.

If the agent cannot be spawned, say so and ask the user before doing the steps in this session.
