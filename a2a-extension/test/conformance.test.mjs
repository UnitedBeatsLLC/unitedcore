// TWO-IMPLEMENTATION CONFORMANCE (A2A_EXTENSION_SPEC) — the permanent
// form of Muse's rule: a second implementation passing the same suite is
// what makes a contract real. Both extension implementations live in-tree:
//   ours  = ../manifest.json + ../a2a-protocol.js   (K1 transport core)
//   theirs= ../../../AngelAgent/connectors/extension/ (surface-pair core)
// Shared contract tested: (1) canonical-string determinism, (2) signed
// envelope round-trip + tamper rejection, (3) spec §2 least-privilege
// manifest bounds on BOTH manifests. Skips cleanly without the submodule.
//
// API facts these tests pin down (learned the hard way):
//  - ours: signMessage(kp, fields) signs canonical({...fields,ts,nonce});
//    the returned envelope carries a FIXED field set - extra keys in
//    `fields` are signed but dropped, so verifyMessage would fail. And
//    verifyMessage RETURNS true or THROWS (never false).
//  - theirs: draftEnvelope requires `body` as a non-empty STRING.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
// classic node:crypto: generateKeyPairSync/sign/verify accept KeyObjects and
// PEM strings directly (webcrypto has no synchronous keygen).
import { generateKeyPairSync, sign as nodeSign, verify as nodeVerify } from "node:crypto";

const require = createRequire(import.meta.url);
const OURS = require("../a2a-protocol.js");
const THEIRS_URL = new URL("../../../AngelAgent/connectors/extension/envelope.js", import.meta.url);
const THEIRS_MANIFEST = new URL("../../../AngelAgent/connectors/extension/manifest.json", import.meta.url);
const OURS_MANIFEST = new URL("../manifest.json", import.meta.url);
const hasTheirs = existsSync(THEIRS_URL) && existsSync(THEIRS_MANIFEST);

const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const sign = async (str) => nodeSign(null, Buffer.from(str), privateKey).toString("base64");
const verify = async (str, sig, pubPem) => nodeVerify(null, Buffer.from(str), pubPem, Buffer.from(sig, "base64"));
const PUBLIC_PEM = publicKey.export({ type: "spki", format: "pem" }).toString();

// ---- 1. canonical determinism -------------------------------------------
test("conformance: canonical strings are deterministic across key order (both cores)", async () => {
	const a = { sender: "u@x", to: "c", ts: 1, nonce: "n1", body: "aGk=" };
	const b = { body: "aGk=", nonce: "n1", ts: 1, to: "c", sender: "u@x" };
	assert.equal(OURS.canonicalString(a), OURS.canonicalString(b), "ours: key order must not change the canonical string");
	if (hasTheirs) {
		const T = await import(THEIRS_URL.href);
		const d1 = T.draftEnvelope({ sender: "u@x", to: "c", body: "hello", ts: 1, nonce: "n1" });
		const d2 = T.draftEnvelope({ sender: "u@x", to: "c", body: "hello", ts: 1, nonce: "n1" });
		assert.equal(T.canonical(d1), T.canonical(d2), "theirs: same logical envelope must canonicalize identically");
	}
});

// ---- 2. signed round-trip + tamper rejection -----------------------------
test("conformance: sign -> verify round-trip and tamper rejection (both cores)", async () => {
	const kp = await OURS.generateKeyPair();
	const env = await OURS.signMessage(kp, { sender: "u@x", to: "c", ts: 1, nonce: "n2", body: "aGk=" });
	assert.equal(await OURS.verifyMessage(kp.publicKeyPem, env), true, "ours: signed envelope verifies");
	const tampered = { ...env, body: "ZW1pbA==" };
	await assert.rejects(
		() => OURS.verifyMessage(kp.publicKeyPem, tampered),
		/signature verification failed/,
		"ours: tampered envelope is refused (verify throws by design)",
	);

	if (hasTheirs) {
		const T = await import(THEIRS_URL.href);
		const draft = T.draftEnvelope({ sender: "u@x", to: "c", body: "hello", ts: 1, nonce: "n3" });
		const signed = await T.signEnvelope(draft, sign);
		assert.equal(await T.verifyEnvelope(signed, verify, PUBLIC_PEM), true, "theirs: signed envelope verifies");
		const bad = { ...signed, body: "tampered" };
		assert.equal(await T.verifyEnvelope(bad, verify, PUBLIC_PEM), false, "theirs: tampered envelope is refused");
	}
});

// ---- 3. spec §2 least-privilege manifests (both) -------------------------
const DENIED = ["<all_urls>", "*://*/*", "http://*/*", "https://*/*"];
const DENIED_PERMS = ["webRequest", "webRequestBlocking", "debugger", "proxy", "nativeMessaging"];

function checkManifest(name, raw) {
	const m = JSON.parse(raw);
	assert.equal(m.manifest_version, 3, `${name}: MV3 required (spec §2)`);
	assert.ok(m.background && m.background.service_worker, `${name}: background.service_worker required`);
	for (const hp of m.host_permissions || []) {
		assert.ok(!DENIED.includes(hp), `${name}: host_permissions must not contain ${hp}`);
	}
	for (const p of m.permissions || []) {
		assert.ok(!DENIED_PERMS.includes(p), `${name}: permission ${p} is denied by least-privilege`);
	}
	assert.ok((m.host_permissions || []).length <= 4, `${name}: host_permissions stay narrow (<=4)`);
}

test("conformance: spec §2 least-privilege holds on OUR manifest", () => {
	checkManifest("ours", readFileSync(OURS_MANIFEST, "utf8"));
});

test(
	"conformance: spec §2 least-privilege holds on THEIR manifest",
	{ skip: hasTheirs ? false : "AngelAgent submodule not checked out" },
	() => {
		checkManifest("theirs", readFileSync(THEIRS_MANIFEST, "utf8"));
	},
);
