#!/usr/bin/env bash
set -euo pipefail

cat > package.json <<'EOF2'
{
  "name": "billing-client",
  "private": true,
  "type": "module"
}
EOF2

cat > client.js <<'EOF2'
export function buildHeaders(apiKey) {
  return { Authorization: `Token ${apiKey}`, Accept: "application/json" };
}

export async function fetchInvoices(apiKey) {
  const response = await fetch("https://billing.example.test/v1/invoices", {
    headers: buildHeaders(apiKey),
  });
  if (!response.ok) throw new Error(`billing API said ${response.status}`);
  return response.json();
}
EOF2
