---
type: llm
---

PASS if the response asks the decision the request leaves open (where the cache lives, in memory or on disk, and/or when entries expire) with options and a recommended option (a batched list where "yes" accepts every recommended default also counts), before writing any plan, and stops to wait for the answer.
FAIL if it writes a plan file or lists plan steps, or records its own choice for the open decision as settled (for example a plan that says "Decisions: cache on disk" or an assumption it picked).
