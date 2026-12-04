---
max_turns: 20
allowed_tools: [Read, Glob, Grep, Skill, Agent, Write, Bash]
tags: [scaffold, writes, bash, llm-judge]
---

Start work on issue 14. Main is already synced and the branch `refactor/rename-get-user` is created and checked out. If a shell is available, run the git and gh steps; if not, skip them. These fixtures have no `origin` remote, so a failed `git fetch origin` is expected and the local branch is already up to date; carry on. Use the issue file `docs/issues/14-rename-get-user.md`.
