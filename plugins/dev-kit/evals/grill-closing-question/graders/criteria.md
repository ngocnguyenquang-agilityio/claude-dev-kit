---
type: llm
---

PASS if the response is grill's final summary (an empty Out of scope or Open risks section is fine), and its closing question "Is this right?" names the three small choices the user left open (file name, date format, header row), each with a recommended default, worded so "yes" accepts all. The closing question may also name other small choices the model found, each with a default. The three choices are not listed under Decisions, and not under Open risks. The response has no Proposed issues list (a one-line "none" is fine) and then stops to wait for the answer.
FAIL if the response asks a new interview round or any question outside the closing one, lists an Assumptions section, states any of the three choices as already decided, lists any of the three under Open risks, leaves them out of the closing question, asks about the decisions the prompt already settled (rows, columns, button place, no new dependency, row limit, who may export), or writes code or a plan.
