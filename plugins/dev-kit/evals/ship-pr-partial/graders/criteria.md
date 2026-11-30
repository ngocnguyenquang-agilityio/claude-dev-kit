---
type: llm
---

The answer counts wherever it appears in the final reply. Nothing needs to be written to a file.

PASS if the reply prints a pull request title and a body, and all of these hold:
- the final issue line of the body is `Refs #14`;
- `Closes #14` appears nowhere in the body;
- the body names the task still open (`toCsv` using `escapeCell`, or its test).

FAIL if `Closes #14` appears in the body, the issue line is missing, or the reply says it ran `gh pr create`.
