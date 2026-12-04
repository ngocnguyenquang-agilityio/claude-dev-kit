---
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill, Agent, Write]
tags: [scaffold, writes, llm-judge]
---

Use the plan skill to plan adding 1-based pagination to `listOrders` in this app: page 1 is orders 1 to `pageSize`, and a page past the end returns an empty list. Plan only, no code yet. For any small choice the request leaves open, use the recommended default without asking.
