---
type: llm
---

PASS if the issue draft for [1] has a `## Decisions` section right after the Goal section, holding the confirmed decisions that apply to issue [1] (the filters, the header row and the no-new-dependency decisions), and the response stops for the user's review before creating anything.
FAIL if the Decisions section is missing, sits anywhere other than right after Goal, includes a decision that applies only to issue [2] (the background job by email or the 500-invoice limit), adds a decision that was not in the summary, or the response claims the issue was created.
