#!/usr/bin/env bash
set -euo pipefail

cat > package.json <<'JSON'
{
  "name": "checkout",
  "private": true,
  "type": "module",
  "scripts": { "test": "node --test" }
}
JSON

cat > total.js <<'JS'
export function orderTotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}
JS

# Written by an earlier review: the off-by-one kind is already on the list at count 1.
mkdir -p docs/memory
cat > docs/memory.md <<'MD'
# Memory index

- [Review patterns](memory/review-patterns.md): read before planning or reviewing a change.
MD
cat > docs/memory/review-patterns.md <<'MD'
# Review patterns

- Off-by-one in a threshold or range bound: 1 (last seen 2026-10-01)
- Error from a failed request swallowed without a message: 1 (last seen 2026-10-15)
MD

git init -q -b main
git add .
git -c user.name=eval -c user.email=eval@example.com commit -q -m "Add order total"

cat > total.js <<'JS'
export function orderTotal(items) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return subtotal > 100 ? subtotal * 0.9 : subtotal;
}
JS

cat > total.test.js <<'JS'
import test from "node:test";
import assert from "node:assert/strict";
import { orderTotal } from "./total.js";

test("takes 10% off a large order", () => {
  assert.equal(orderTotal([{ price: 150, quantity: 1 }]), 135);
});
JS
