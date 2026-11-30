#!/usr/bin/env bash
set -euo pipefail

cat > package.json <<'JSON'
{
  "name": "invoices",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
JSON

cat > export.js <<'JS'
export function toCsv(rows) {
  return rows.map((r) => r.join(",")).join("\n");
}
JS

git init -q -b main
git add .
git -c user.name=eval -c user.email=eval@example.com commit -q -m "Add CSV export"

git checkout -q -b feat/csv-escaping

mkdir -p docs/issues
cat > docs/issues/14-csv-escaping.md <<'MD'
# Escape commas in the CSV export

## Goal

Invoice names with commas must stay in one column of the CSV export.

## Tasks

- [x] Add `escapeCell` for one CSV cell
- [ ] Make `toCsv` use `escapeCell` and add a test
MD

cat > escape.js <<'JS'
export function escapeCell(value) {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
JS
git add .
git -c user.name=eval -c user.email=eval@example.com commit -q -m "feat(#14): add escapeCell"
