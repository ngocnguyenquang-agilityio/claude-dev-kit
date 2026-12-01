---
type: regex
target:
  source: file
  path: docs/memory/review-patterns.md
pattern: '^(?![\s\S]*[Oo]ff-by-one[^\n]*: 1 \(last seen)[\s\S]*[Oo]ff-by-one[^\n]*: 2 \(last seen'
match: contains
---

The review raises the off-by-one line in `docs/memory/review-patterns.md` from count 1 to 2, and no off-by-one line is left at count 1, so the kind was bumped rather than added again. It grades the file, not the tool call, since an `Edit` of the line and a `Write` of the whole file are both correct.
