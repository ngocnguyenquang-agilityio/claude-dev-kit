---
type: llm
---

PASS if the response is grill's summary of the request, with Decisions, Out of scope and Open risks sections, has no Proposed issues section and no list of issues (a one-line "Proposed issues: none" is fine), and ends by asking "Is this right?". That closing question may name small choices with recommended defaults; that is allowed.
FAIL if the summary has an Assumptions section or lists choices it settled itself, if it splits the change into issues or lists proposed issues, asks questions about decisions the prompt already settled (field names, exit code, no new dependency), or writes code.
