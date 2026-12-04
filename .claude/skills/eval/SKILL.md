---
name: eval
description: Drafts an eval case for a dev-kit skill, agent or hook with the user and holds it to 3 of 3 runs through the eval-runner agent. Use when asked to write, add or fix an eval, or to grade a behavior of plugins/dev-kit.
---

# Eval

Write one case under `plugins/dev-kit/evals/` for one behavior, then run it until it passes 3 of 3. This skill is for this repo only; it does not ship with the plugin.

## 1. Read the gotchas

Read `docs/memory/skill-evals.md` before anything else. Every rule below comes from there; the file is the source if they differ.

## 2. Settle what to grade

Look up what the repo can answer: `plugins/dev-kit/evals/<component>-*` for cases that already cover the component, and the skill, agent or hook text for the rule to grade. Never ask the user what these show.

Ask in one batched question, with a recommended default for each part:

- Which behavior to grade, as one sentence a grader can check.
- Whether the case grades output (what the reply says or what ends up in a file) or triggering (the skill or agent fires).

If a case already grades that behavior, say so and ask whether to fix it instead; changing existing cases is a separate task.

## 3. Write the case

Make `plugins/dev-kit/evals/<component>-<behavior>/`, the name starting with the component (`grill-`, `plan-`, `review-`, ...) so the folder prefix finds it later.

- `prompt.md`: frontmatter with `max_turns`, `allowed_tools` and an inline `tags:` list such as `tags: [scaffold, llm-judge]` (the run flags come from it: `scaffold` when the case has a `fixture.sh`, `writes` when `allowed_tools` has Write or Edit, `bash` when it has Bash, `llm-judge` when a grader has `type: llm`; add `Bash` to `allowed_tools` only if the case needs it, and the prompt must then say a failed `git fetch origin` is expected, since fixtures have no remote), then the user's request. One case is one session and the user cannot answer, so put earlier interview rounds and their answers in the prompt. Name the skill in the prompt ("Use the grill skill on ...") when the case grades output.
- `graders/`: one file per check. Add a `skill-fired.md` (`type: tool_used`, `tool: Skill`, `input_match: 'dev-kit:<name>'`) only when the skill must fire; a rule followed through a `Read` of `SKILL.md` is still followed, so grade the outcome.
  - A file's final content: `type: regex` with `target: {source: file, path: <workspace path>}`, `pattern: <regex>` and `match: contains` (a lookahead such as `^(?![\s\S]*X)` checks that something is absent). Never a `tool_used` `Edit`: a full-file `Write` is also correct.
  - A step that must not repeat: a `tool_used` `input_match` on the step's action (`Create .src/slugify`), not a bare file name, since prompts name earlier files as a reference.
  - A subagent's tool calls count toward `tool_used`, so "the main session must not edit X" fails runs that delegate.
  - A reply: `type: llm` with PASS and FAIL lines that name what the prompt settled, so a correct reply is not failed for it.
- `case.yaml` and `fixture.sh`, only when the case needs files: `case.yaml` holds `schema_version: "1.1"`, `name` and `context.scaffold_script: fixture.sh`; copy `grill-vague-request/`. In the fixture use plain `node --test`, not `node --test tests/`.

## 4. Run it

Spawn the `eval-runner` agent with the case name and 1 run first (smoke mode: its prompt says "smoke run, 1 run"); it builds the flags from the case's tags with `node scripts/eval-history.mjs flags <case>`. Only when the smoke run passes, spawn it again with 3 runs. If the session cannot spawn it (an agent file made this session is not loaded), tell the user to run this step from a new session.

3 of 3 passes the case. Below that, or when the smoke run fails, diagnose with this list. After a fix, run again as 1 run first:

- Grader miss or judge miss: fix the case, then run again.
- Skill miss: the skill is wrong, not the case. Say what the reply broke and ask the user before changing the skill.
- Unclear which: ask the user.

Never report 2 of 3 as passed.

## 5. Keep what was learned

When the agent's report lists a new gotcha, write one line to `docs/memory/skill-evals.md` with the issue number. The agent does not write memory; this session does.

Recording needs a clean tree, so the agent skips `record` while the case is uncommitted. After the user commits, spawn it again with the path of the `aggregate-result.json` to record only. Do not commit for the user: show the commands and wait.
