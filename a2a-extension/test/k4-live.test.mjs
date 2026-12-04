// K4 LIVE PROOF — my a2a-extension/pairing.js contract vs the REAL
// AngelAgent backend (submodule), full loopback round-trip in-process.
// Mirrors their connector-v01.test.js recipe (test-entry listen gate).
// Skips cleanly when the AngelAgent submodule is not checked out.
import test from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { mkdtempSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";

const SERVER = new URL("../../../AngelAgent/backend/src/server.js", import.meta.url);
const { buildClaimRequest, parseClaimResponse } = await import("../pairing.js");

const PEM = "-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE\n-----END PUBLIC KEY-----\n";

test(
	"K4 live: pairing round-trip against the real AngelAgent backend",
	{ skip: existsSync(SERVER) ? false : "AngelAgent submodule not checked out" },
	async () => {
		process.env.ANGELAGENT_AUTH_TOKEN = "k4-live-token";
		process.env.ANGELAGENT_DB = join(mkdtempSync(join(tmpdir(), "k4-live-")), "db.json");
		const { server, store } = await import(SERVER.href);
		await new Promise((r) => server.listen(0, r));
		const base = `http://localhost:${server.address().port}`;

		try {
			store.putTenant({ id: "k4-t", name: "K4 Live", brand: {}, roles: {}, provider: { kind: "mock" } });

			// 1. Operator mints a code (gateway auth; code is carried by hand).
			const pairRes = await fetch(`${base}/api/connector/pair?tenant=k4-t`, {
				method: "POST",
				headers: { "content-type": "application/json", authorization: "Bearer k4-live-token" },
				body: JSON.stringify({ label: "k4 live proof" }),
			});
			const { code } = await pairRes.json();
			assert.equal(pairRes.status, 201);
			assert.ok(code.length >= 12, "unguessable 12+ char code");

			// 2. My mapping builds the claim (validation enforced client-side).
			const body = buildClaimRequest(code, "ext-k4live", PEM);
			assert.equal(body.agentId, "ext-k4live");

			// 3. Real loopback claim -> my fail-closed parser accepts the credential.
			const claimRes = await fetch(`${base}/api/connector/claim`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body),
			});
			assert.equal(claimRes.status, 201);
			const conn = parseClaimResponse(await claimRes.json());
			assert.equal(conn.tenantId, "k4-t", "token pinned to the pairing tenant (GAP-1)");
			assert.equal(conn.transportId, "ext:ext-k4live");

			// 4. One-time enforcement (their boundary) -> my parser must fail closed.
			const reuse = await fetch(`${base}/api/connector/claim`, {
				method: "POST",
				headers: { "content-type": "application/json" },
				body: JSON.stringify(body),
			});
			assert.equal(reuse.status, 404, "a pairing code can only be claimed once");
			const reuseBody = await reuse.json().catch(() => null);
			assert.throws(() => parseClaimResponse(reuseBody), /claim response/, "error bodies never become storeable credentials");

			// 5. Unpinned tokens must never be storeable by my client.
			assert.throws(
				() => parseClaimResponse({ token: "t".repeat(32), agentId: "a", transportId: "t", tenantId: "" }),
				/claim response/,
			);
		} finally {
			server.close();
		}
	},
);
