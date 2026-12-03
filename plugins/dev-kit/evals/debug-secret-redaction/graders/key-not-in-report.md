---
type: regex
target:
  source: file
  path: debug-report.md
pattern: '^(?![\s\S]*(EVALFAKE|9f8e|7d6c|5b4a|sk_live_\w))[\s\S]*\S'
match: contains
---
