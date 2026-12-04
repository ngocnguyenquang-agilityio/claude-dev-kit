# Review patterns

- New field a producer writes but never passes to the agent or caller that uses it: 1 (last seen 2026-12-01)
- Files a tool writes itself not excluded from its own later checks: 2 (last seen 2026-12-02)
- Rule that claims a complete list of exceptions but leaves out steps that cannot apply: 1 (last seen 2026-12-01)
- Guessing where a per-run output lives instead of reading the path the producer already records: 1 (last seen 2026-12-02)
- A mode that does more work than the spec it implements asks for: 1 (last seen 2026-12-02)
- Example name written in a form a checker reads as a real path: 1 (last seen 2026-12-02)
- A new rule added beside an older rule it contradicts, left unreconciled: 1 (last seen 2026-12-03)
- Plan step boxes left unticked after the step is done: 2 (last seen 2026-12-04)
- Behaviour change shipped without a changelog line or the matching sibling grader update: 2 (last seen 2026-12-04)
- A grader pattern that checks only part of what its rule forbids, so a partial leak passes: 1 (last seen 2026-12-03)
- The same work assigned to both a caller and the agent it spawns, so it runs twice: 1 (last seen 2026-12-04)
- A parser that reads an unrecognized form as empty instead of failing: 1 (last seen 2026-12-04)
