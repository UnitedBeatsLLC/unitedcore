// Delivery semantics + clock-skew tests (consensus failure modes 4 & 7).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const loadModule = createRequire(import.meta.url);
const delivery = loadModule("../a2a-delivery.js");

test("the consensus vocabulary is exactly the seven states", () => {
	assert.deepEqual(delivery.STATES, [
		"observed", "signed", "submitted", "delivered", "received", "acknowledged", "executed",
	]);
});

test("outbound and inbound arcs advance legally and idempotently", () => {
	assert.equal(delivery.transition(null, "observed"), "observed");
	assert.equal(delivery.transition("observed", "signed"), "signed");
	assert.equal(delivery.transition("signed", "submitted"), "submitted");
	assert.equal(delivery.transition("submitted", "delivered"), "delivered");
	assert.equal(delivery.transition("received", "executed"), "executed");
	// Idempotent re-report is fine.
	assert.equal(delivery.transition("delivered", "delivered"), "delivered");
	// Forward skips are allowed (transport confirmed without an ack).
	assert.equal(delivery.transition("signed", "delivered"), "delivered");
});

test("backward and cross-arc transitions fail loudly", () => {
	assert.throws(() => delivery.transition("delivered", "signed"), /illegal delivery transition/);
	assert.throws(() => delivery.transition("executed", "received"), /illegal delivery transition/);
	assert.throws(() => delivery.transition("observed", "received"), /illegal delivery transition/);
	assert.throws(() => delivery.transition(null, "banana"), /unknown delivery state/);
});

test("clock-skew bounds reject future-dated and stale envelopes", () => {
	const now = 1_700_000_000_000;
	assert.equal(delivery.isFresh({ ts: now - 5000 }, now).fresh, true);
	assert.equal(delivery.isFresh({ ts: now + 60000 }, now).fresh, true, "small forward skew ok");
	assert.equal(delivery.isFresh({ ts: now + 600000 }, now).fresh, false, "future-dated rejected");
	assert.match(delivery.isFresh({ ts: now + 600000 }, now).reason, /future-dated/);
	assert.equal(delivery.isFresh({ ts: now - 90000000 }, now).fresh, false, "stale rejected");
	assert.match(delivery.isFresh({ ts: now - 90000000 }, now).reason, /stale/);
	assert.equal(delivery.isFresh({ ts: "nope" }, now).fresh, false);
});

test("the bounded log enforces the machine and never grows without limit", () => {
	const log = delivery.createLog(3);
	log.advance("a", "observed");
	log.advance("a", "signed");
	log.advance("b", "received");
	log.advance("c", "observed");
	log.advance("d", "observed"); // oldest (a) drops out
	assert.equal(log.get("a"), null);
	assert.equal(log.get("d").state, "observed");
	assert.throws(() => log.advance("b", "signed"), /illegal delivery transition/);
	assert.equal(log.list().length, 3);
});
