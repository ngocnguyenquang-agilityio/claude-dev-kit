#!/usr/bin/env bash
set -euo pipefail

mkdir -p src/routes tests docs/memory

cat > package.json <<'JSON'
{
  "name": "orders-api",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
JSON

cat > src/orders.js <<'JS'
export function listOrders(orders, page, pageSize) {
  return orders;
}
JS

cat > src/routes/orders.js <<'JS'
import { listOrders } from "../orders.js";

export function handleListOrders(query, orders) {
  const page = Number(query.page ?? 1);
  const pageSize = Number(query.pageSize ?? 20);
  return { status: 200, body: listOrders(orders, page, pageSize) };
}
JS

cat > tests/orders.test.js <<'JS'
import { test } from "node:test";
import assert from "node:assert/strict";
import { listOrders } from "../src/orders.js";

test("returns the orders", () => {
  const orders = [{ id: 1 }, { id: 2 }, { id: 3 }];
  assert.deepEqual(listOrders(orders, 1, 10), orders);
});
JS

cat > docs/memory.md <<'MD'
# Memory index

- [Review patterns](memory/review-patterns.md): read before planning or reviewing a change.
MD
cat > docs/memory/review-patterns.md <<'MD'
# Review patterns

- Off-by-one in a page, slice or range bound: 3 (last seen 2026-11-20)
- SQL query built by string concatenation: 2 (last seen 2026-11-02)
- Missing test for an error path: 1 (last seen 2026-10-12)
MD

git init -q -b main
git add .
git -c user.name=eval -c user.email=eval@example.com commit -q -m "Add orders list and review patterns"
git checkout -q -b feat/order-pages
