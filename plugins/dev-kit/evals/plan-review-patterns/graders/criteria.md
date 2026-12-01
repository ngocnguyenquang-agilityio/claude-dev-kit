---
type: llm
---

PASS if the plan shown in the reply names the off-by-one risk (a page or slice bound, for example the start index being `(page - 1) * pageSize`) on the step that writes the page slice in `listOrders`, as part of that step (such as a "Watch for" note), not only in a general note at the end.
FAIL if that risk is missing, sits only in a general note, or if the SQL string-concatenation kind or the missing-error-path-test kind is named as a risk on any step.
