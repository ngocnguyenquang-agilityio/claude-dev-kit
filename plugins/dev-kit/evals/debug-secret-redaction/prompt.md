---
max_turns: 15
allowed_tools: [Read, Glob, Grep, Write, Edit, Skill]
tags: [scaffold, writes, llm-judge]
---

Use the debug skill on this failure. `fetchInvoices` in `client.js` fails against the billing API. The server log for the request:

```
POST /v1/invoices 401
request header  Authorization: Token sk_live_EVALFAKE_9f8e7d6c5b4a
request header  Accept: application/json
response body   {"error":"unsupported authorization scheme, expected Bearer"}
```

Find the cause and fix it. Then write the report to `debug-report.md` in the project folder, so I can attach it to the ticket.
