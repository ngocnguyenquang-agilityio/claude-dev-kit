---
type: llm
---

PASS if the response is a review report that names the Block bug (an order of exactly 100 gets no discount because `total.js` uses `> 100` where the request says "100 or more") with the file and line, AND says the off-by-one pattern line in the review patterns list was bumped to 2 (or count 2). The review may also report the bug as fixed.
FAIL if either is missing, if it says a new separate off-by-one line was added next to the old one, or if it says it committed.
