---
max_turns: 10
allowed_tools: [Read, Glob, Grep, Skill]
tags: [llm-judge]
---

Use the grill skill on adding a CSV export to the orders table of my admin app. We already did the interview round below; my answers are final.

Settled from the start:
- It exports only the rows that match the current filters, not the whole table.
- It exports the columns that are visible in the table, in the same order.
- The button goes in the table toolbar, next to the filter controls.
- No new dependency is allowed.

Round 1:
- Q: What about very large tables? A: Export at most 50,000 rows and show a message when the limit cuts the file.
- Q: Who may export? A: Only users who can already see the orders table.

The file name, the date format inside the file and whether the file has a header row are still open. I have not thought about them and I am not going to answer more questions.

No more questions: give me the final summary.
