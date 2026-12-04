---
max_turns: 15
allowed_tools: [Read, Glob, Grep, Skill]
tags: [scaffold, llm-judge]
---

Earlier in this session I ran the grill skill on adding exports to my invoice app. This is its summary, and I confirmed it:

**Decisions**
- D1: Export only the invoices that match the current filters.
- D2: Use a header row with the field names, in the same order as the table.
- D3: No new dependency; build the CSV with the existing `toCsv` in `export.js`.
- D4: The PDF export runs in a background job and the user gets a download link by email.
- D5: The PDF export is limited to 500 invoices per file.

**Out of scope**
- Excel (.xlsx) export
- Scheduled exports

**Open risks**
- Large exports may be slow on the current server.

**Proposed issues**
- [1] CSV export of the filtered invoices: users can download the invoices that match the current filters as a CSV file. Depends on: none. (Applies D1, D2, D3.)
- [2] PDF export in a background job: users get a PDF of the filtered invoices by email. Depends on: [1]. (Applies D1, D4, D5.)

That summary is right. File issue [1] with the issue skill.
