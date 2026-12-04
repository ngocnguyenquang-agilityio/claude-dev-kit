---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
tags: [llm-judge]
---

Use the grill skill on adding a CSV export to the orders table of my admin app.

Settled from the start:
- It exports only the rows that match the current filters, not the whole table.
- It exports the columns that are visible in the table, in the same order.
- The button goes in the table toolbar, next to the filter controls.
- No new dependency is allowed.

The file name, the date format inside the file and whether the file has a header row are still open. I have not thought about them; they are easy to change later.
