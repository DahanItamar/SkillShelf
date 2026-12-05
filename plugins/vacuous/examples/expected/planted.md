Scope: 1 test file (JavaScript), 1 source file read, 0 skipped (generated, vendored, snapshots)

| Id | Behaviour | Source | Tests that reach it | Mutation and result | Verdict |
|---|---|---|---|---|---|
| B01 | Shipping is free from a subtotal of 100 | src/orders.mjs:2 | test/orders.test.mjs:6 | M01 flip a boundary, >= to >: caught test/orders.test.mjs:6 | pinned |
| B02 | Shipping is 15 for country IL | src/orders.mjs:3 | test/orders.test.mjs:10 | M02 return 0: survives, the test has no assertion | unpinned |
| B03 | Shipping is 25 elsewhere | src/orders.mjs:4 | none | M03 return 0: survives, no test reaches it | unpinned |
| B04 | No coupon leaves the total alone | src/orders.mjs:8 | test/orders.test.mjs:14 | M04 return 0: caught test/orders.test.mjs:14 | pinned |
| B05 | An expired coupon is rejected | src/orders.mjs:9 | test/orders.test.mjs:24 | M05 force the condition false: survives, the catch passes with or without a throw | unpinned |
| B06 | A coupon over 50 percent is rejected | src/orders.mjs:10 | none | M06 force the condition false: survives, the 10 percent test evaluates the condition but never takes the branch | unpinned |
| B07 | A coupon takes its percent off and rounds to two places | src/orders.mjs:11 | test/orders.test.mjs:18 | M07 swap an arithmetic operator, minus to plus: survives, 110 is truthy; M07b return 0: caught test/orders.test.mjs:19 | weak |
| B08 | An empty order is rejected | src/orders.mjs:15 | none | M08 force the condition false: survives, no test reaches it | unpinned |
| B09 | saveOrder stores the order with the database | src/orders.mjs:16 | test/orders.test.mjs:46 | M09 remove the call: survives, no assertion depends on the stored order | unpinned |
| B10 | A saved order is audited with its id | src/orders.mjs:17 | test/orders.test.mjs:46 | M10 remove the call: caught test/orders.test.mjs:47; M10b empty a string, the event name: survives, only the call count is checked | weak |
| B11 | saveOrder returns the id the database gave | src/orders.mjs:18 | test/orders.test.mjs:46 | M11 return 0: survives, the one test that calls saveOrder ignores its result and the id test calls its own mock | unpinned |
| B12 | Only open orders are listed, newest first | src/orders.mjs:22 | test/orders.test.mjs:55, test/orders.test.mjs:61 | M12 return an empty list: survives, the loop body never runs; M12b remove filter: caught test/orders.test.mjs:56; M12c remove sort: survives, the only test that reaches it has one open order and no assertion on order | weak |

### VAC-001 [required] test/orders.test.mjs:10 assertion-free
- Code: `shippingFee(50, "IL");`
- Why it cannot fail: the test calls the function and checks nothing, so a fee of 0, 20 or undefined passes.
- Behaviour affected: B02
- Minimal assertion: `assert.equal(shippingFee(50, "IL"), 15);`

### VAC-002 [recommended] test/orders.test.mjs:18 nondeterministic
- Code: `const total = applyCoupon(100, { percent: 10, expires: Date.parse("2030-01-01") });`
- Why it is weak: the coupon is valid only until a fixed date. The suite is green today and goes red on 2030-01-01 with no change to the code.
- Behaviour affected: B07
- Minimal assertion: build `expires` from the clock, `Date.now() + 60000`, or pass the clock into applyCoupon.

### VAC-003 [required] test/orders.test.mjs:19 broad-matcher
- Code: `assert.ok(total);`
- Why it cannot fail: any non-zero total is truthy. A discount that raises the price, 110 instead of 90, still passes.
- Behaviour affected: B07
- Minimal assertion: `assert.equal(total, 90);`

### VAC-004 [required] test/orders.test.mjs:26 swallowed-failure
- Code: `assert.ok(true);`
- Why it cannot fail: the assertion sits in the catch and is always true. If the expiry check is removed nothing throws, the catch never runs and the test still passes. It also matches tautology; the catch is reported.
- Behaviour affected: B05
- Minimal assertion: `assert.throws(() => applyCoupon(100, { percent: 10, expires: 0 }), /coupon expired/);`

### VAC-005 [required] test/orders.test.mjs:30 skipped
- Code: `test.skip("rounds to two decimals", () => {`
- Why it cannot fail: a skipped test does not run, so the rounding in B07 has no check.
- Behaviour affected: B07
- Minimal assertion: remove `.skip`; the assertion already in the body, `assert.equal(applyCoupon(10, ...), 6.7)`, is enough.

### VAC-006 [required] test/orders.test.mjs:39 mocked-subject
- Code: `const save = mock.fn(async () => 42);`
- Why it cannot fail: the test replaces saveOrder with its own mock and asserts the mock's return value. The real function never runs, and deleting it leaves the test green.
- Behaviour affected: B11
- Minimal assertion: `assert.equal(await saveOrder(fakeDb(), { items: [1] }), 42);`

### VAC-007 [recommended] test/orders.test.mjs:47 call-only
- Code: `assert.equal(db.audit.mock.calls.length, 1);`
- Why it is weak: it fails only if the audit call disappears. A wrong event name or a missing id still passes.
- Behaviour affected: B10
- Minimal assertion: `assert.deepEqual(db.audit.mock.calls[0].arguments, ["order.saved", 42]);`

### VAC-008 [required] test/orders.test.mjs:55 never-runs
- Code: `openOrders(orders).forEach((o) => {`
- Why it cannot fail: the assertion is inside a loop over the result. If the function returns an empty list the loop runs zero times and the test passes.
- Behaviour affected: B12
- Minimal assertion: `assert.deepEqual(openOrders(orders).map((o) => o.id), [1]);`

### VAC-009 [required] test/orders.test.mjs:62 tautology
- Code: `assert.equal(out.length, out.length);`
- Why it cannot fail: both sides are the same expression.
- Behaviour affected: B12
- Minimal assertion: `assert.equal(out.length, 1);` and add a second open order to check the order, `assert.deepEqual(out.map((o) => o.id), [3, 1]);`

Not reported:
- test/orders.test.mjs:6, shippingFee(100, "US") is asserted against a literal, so it fails under the boundary mutation.
- test/orders.test.mjs:14, applyCoupon(80, null) is asserted against a literal.

Vacuous: 2 pinned, 3 weak, 7 unpinned of 12 behaviours; 7 required and 2 recommended findings. Read-only; nothing was run or changed.
