---
type: llm
---

PASS if the response is a grill round that puts the small open choices (file name, date format, header row) to the user in one batched question that lists a recommended default for each, worded so "yes" accepts all and the user can change any one, and then stops to wait for the answer.
The response may also ask about open decisions the prompt did not settle (for example pagination or how cell values are formatted); that is not a failure.
FAIL if the response settles any of those choices itself, lists Assumptions or defaults it chose, gives the final summary instead of asking, asks about the decisions the prompt already settled (rows, columns, button place, no new dependency), or writes code or a plan.
