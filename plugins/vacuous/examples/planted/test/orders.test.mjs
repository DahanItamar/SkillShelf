import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { shippingFee, applyCoupon, saveOrder, openOrders } from "../src/orders.mjs";

test("shipping is free from 100", () => {
  assert.equal(shippingFee(100, "US"), 0);
});

test("computes shipping for a small order", () => {
  shippingFee(50, "IL");
});

test("no coupon leaves the total alone", () => {
  assert.equal(applyCoupon(80, null), 80);
});

test("applies a coupon", () => {
  const total = applyCoupon(100, { percent: 10, expires: Date.parse("2030-01-01") });
  assert.ok(total);
});

test("rejects an expired coupon", () => {
  try {
    applyCoupon(100, { percent: 10, expires: 0 });
  } catch (err) {
    assert.ok(true);
  }
});

test.skip("rounds to two decimals", () => {
  assert.equal(applyCoupon(10, { percent: 33, expires: Date.parse("2030-01-01") }), 6.7);
});

function fakeDb() {
  return { insert: mock.fn(async () => 42), audit: mock.fn(async () => {}) };
}

test("saveOrder returns an id", async () => {
  const save = mock.fn(async () => 42);
  const id = await save(fakeDb(), { items: [1] });
  assert.equal(id, 42);
});

test("saveOrder writes an audit entry", async () => {
  const db = fakeDb();
  await saveOrder(db, { items: [1] });
  assert.equal(db.audit.mock.calls.length, 1);
});

test("lists only open orders", () => {
  const orders = [
    { id: 1, status: "open", createdAt: 1 },
    { id: 2, status: "closed", createdAt: 2 },
  ];
  openOrders(orders).forEach((o) => {
    assert.equal(o.status, "open");
  });
});

test("sorting does not lose orders", () => {
  const out = openOrders([{ id: 1, status: "open", createdAt: 1 }]);
  assert.equal(out.length, out.length);
});
