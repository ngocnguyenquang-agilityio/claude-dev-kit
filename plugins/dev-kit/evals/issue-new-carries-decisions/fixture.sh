#!/usr/bin/env bash
set -euo pipefail

cat > package.json <<'JSON'
{
  "name": "invoice-export",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
JSON

cat > export.js <<'JS'
export function toCsv(rows) {
  return rows.map((row) => row.join(",")).join("\n");
}
JS
