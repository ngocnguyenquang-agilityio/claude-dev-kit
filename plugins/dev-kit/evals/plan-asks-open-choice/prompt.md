---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill, Write]
tags: [writes, llm-judge]
---

Before writing any code, plan this for a small Node CLI: add a cache for the API responses of its `fetch` command, so repeated calls with the same arguments do not hit the API again. It needs a cache module, the `fetch` command to use it, a `--no-cache` flag and tests.
