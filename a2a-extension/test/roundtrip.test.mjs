// A2A extension v0.1 — proof tests.
// WHY: the spec's acceptance for v0.1 is "prove the signed round-trip"; that
// proof must be mechanical, not a demo. These tests run the REAL protocol core
// (a2a-protocol.js) with node:crypto, exactly the canonical-string rules the
// browser path uses (A2A_INTEROP.md §2.1), plus the adapter contract shape.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const loadModule = createRequire(import.meta.url);
const proto = loadModule("../a2a-protocol.js");
const adapter = loadModule("../adapters/museai.js");

test("canonical string joins six fields with | and keeps an empty broadcast 'to'", () => {
	const s = proto.canonicalString({ sender: "ext-1", to: "", channelId: "muse.main", ts: 10, nonce: "n", body: "hello|world" });
	// body itself contains a pipe — it must survive verbatim (signatures depend on it).
	assert.equal(s, "ext-1||muse.main|10|n|hello|world");
});

test("signed envelope round-trips through verification", async () => {
	const kp = await proto.generateKeyPair();
	assert.match(kp.publicKeyPem, /BEGIN PUBLIC KEY/);
	const env = await proto.signMessage(kp, { sender: "ext-1", to: "agent-b", channelId: "muse.main", body: "ping" });
	assert.equal(env.sender, "ext-1");
	assert.equal(env.body, "ping");
	assert.ok(env.signature.length > 20);
	await proto.verifyMessage(kp.publicKeyPem, env); // must not throw
});

test("tampered body fails verification loudly", async () => {
	const kp = await proto.generateKeyPair();
	const env = await proto.signMessage(kp, { sender: "ext-1", to: "", channelId: "c", body: "pay the invoice" });
	const evil = { ...env, body: "pay MY invoice" };
	await assert.rejects(() => proto.verifyMessage(kp.publicKeyPem, evil), /signature verification failed/);
});

test("wrong sender's key cannot verify another's envelope", async () => {
	const a = await proto.generateKeyPair();
	const b = await proto.generateKeyPair();
	const env = await proto.signMessage(a, { sender: "ext-a", to: "", channelId: "c", body: "hi" });
	await assert.rejects(() => proto.verifyMessage(b.publicKeyPem, env), /signature verification failed/);
});

test("muse.ai adapter satisfies the §1.2 contract shape", () => {
	assert.equal(adapter.id, "muse.ai");
	for (const method of ["match", "readSession", "submitPrompt", "observe", "injectReply"]) {
		assert.equal(typeof adapter[method], "function", method + " missing");
	}
	// match() must key off the hostname only.
	assert.equal(adapter.match({ hostname: "muse.ai" }), true);
	assert.equal(adapter.match({ hostname: "evil.muse.ai.attacker.com" }), false);
});

test("broker mapping preserves the signed envelope bytes exactly", async () => {
	const kp = await proto.generateKeyPair();
	const envelope = await proto.signMessage(kp, { sender: "ext-1", to: "agent-b", channelId: "muse.main", body: "ride the broker" });
	const brokerMsg = proto.toBrokerMessage(envelope);
	// Kernel shape: orchestration.A2AMessage {id, timestamp, sender, recipient, type, payload}.
	assert.equal(brokerMsg.type, "SESSION_TURN");
	assert.equal(brokerMsg.sender, "ext-1");
	assert.equal(brokerMsg.recipient, "agent-b");
	assert.equal(brokerMsg.timestamp, envelope.ts);
	// The round trip must be byte-exact — signatures depend on it.
	const back = proto.fromBrokerMessage(brokerMsg);
	assert.deepEqual(back, envelope);
	await proto.verifyMessage(kp.publicKeyPem, back);
});

test("foreign broker message types are not ours", () => {
	assert.equal(proto.fromBrokerMessage({ type: "TASK_REQUEST", payload: { x: 1 } }), null);
	assert.equal(proto.fromBrokerMessage({ type: "SESSION_TURN", payload: "not-an-envelope" }), null);
	assert.equal(proto.fromBrokerMessage(null), null);
});
