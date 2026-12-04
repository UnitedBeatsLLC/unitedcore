// Pairing payload mapping tests (K4 client, pure - no fetch/keys here).
// Run: node --test test/
import test from "node:test";
import assert from "node:assert/strict";

const { buildClaimRequest, parseClaimResponse, buildUnpairRequest } =
	await import("../pairing.js");

const PEM = "-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE\n-----END PUBLIC KEY-----\n";

test("buildClaimRequest maps the spec §4.2 claim body", () => {
	const b = buildClaimRequest("  ABCDEFGH1234  ", "user@x.com", PEM);
	assert.equal(b.code, "ABCDEFGH1234"); // trimmed
	assert.equal(b.agentId, "user@x.com");
	assert.equal(b.publicKeyPem, PEM);
});

test("buildClaimRequest fails closed on junk", () => {
	assert.throws(() => buildClaimRequest("", "user@x.com", PEM), /code/);
	assert.throws(() => buildClaimRequest("short", "user@x.com", PEM), /code/);
	assert.throws(() => buildClaimRequest("ABCDEFGH1234", " ", PEM), /agentId/);
	assert.throws(() => buildClaimRequest("ABCDEFGH1234", "user@x.com", "not-a-pem"), /PEM/);
});

test("parseClaimResponse accepts a well-formed pairing (GAP-1 pin model)", () => {
	const r = parseClaimResponse({
		token: "t".repeat(32),
		agentId: "user@x.com",
		transportId: "ext:user@x.com",
		tenantId: "unitedbeats",
		scope: "session input/output only",
	});
	assert.equal(r.tenantId, "unitedbeats");
	assert.equal(r.transportId, "ext:user@x.com");
});

test("parseClaimResponse rejects unstoreable credentials fail-closed", () => {
	for (const bad of [
		null,
		{},
		{ token: "short", agentId: "a", transportId: "t", tenantId: "x" },
		{ token: "t".repeat(32), agentId: "", transportId: "t", tenantId: "x" },
		{ token: "t".repeat(32), agentId: "a", transportId: "", tenantId: "x" },
		{ token: "t".repeat(32), agentId: "a", transportId: "t", tenantId: "" }, // unpinned -> reject
	]) {
		assert.throws(() => parseClaimResponse(bad), /claim response/);
	}
});

test("buildUnpairRequest requires the connector token", () => {
	assert.deepEqual(buildUnpairRequest("t".repeat(32)), { token: "t".repeat(32) });
	assert.throws(() => buildUnpairRequest("x"), /connector token/);
});
