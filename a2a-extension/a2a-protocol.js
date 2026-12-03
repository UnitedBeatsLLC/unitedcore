// A2A protocol core — pure envelope functions shared by the extension worker
// and Node tests. Derived from AngelAgent/docs/A2A_INTEROP.md §2 (wire format v1):
//
//   canonical = sender | to | channelId | ts | nonce | body
//   signature = Ed25519_sign(privateKey, UTF8(canonical))  -> base64
//   message   = { id, sender, to, channelId, ts, nonce, body, signature, ... }
//
// WHY pure: the worker must never leak key handling into content scripts, and
// the only way to prove the round-trip without a live bus is to keep the math
// importable by both browser and Node (tests/ run it with node:crypto).
// Keys never leave the caller: every function takes key objects, never stores.
//
// Dual-environment: browser (WebCrypto) and Node (node:crypto). Ed25519 in
// WebCrypto is Chrome 137+; older browsers must FAIL LOUDLY (badge + disable),
// never degrade to an unsigned "works on my machine" mode.

((root, factory) => {
	if (typeof module !== "undefined" && module.exports) module.exports = factory();
	else root.A2AProtocol = factory();
})(typeof self !== "undefined" ? self : globalThis, () => {
	

	// §2.1 canonical string: six fields joined by ASCII "|", verbatim values.
	// `to` is "" for channel broadcasts — an empty field between pipes is legal
	// and MUST NOT be trimmed or omitted (that would change the signed bytes).
	function canonicalString(msg) {
		return [
			String(msg.sender),
			String(msg.to || ""),
			String(msg.channelId || ""),
			String(msg.ts),
			String(msg.nonce),
			String(msg.body),
		].join("|");
	}

	function b64(bytes) {
		let s = "";
		for (const b of bytes) s += String.fromCharCode(b);
		return (typeof btoa !== "undefined" ? btoa : (x) => Buffer.from(x, "binary").toString("base64"))(s);
	}

	function unb64(str) {
		const bin = (typeof atob !== "undefined" ? atob : (x) => Buffer.from(x, "base64").toString("binary"))(str);
		const out = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
		return out;
	}

	// Backend crypto adapters. Node is used by tests; browsers use WebCrypto.
	function nodeCrypto() {
		return typeof require !== "undefined" ? require("node:crypto") : null;
	}

	// Generate an Ed25519 keypair. Returns opaque handles + SPKI PEM public key
	// (registry encoding per §1). Private key material stays in the handle.
	async function generateKeyPair() {
		const nc = nodeCrypto();
		if (nc) {
			const { publicKey, privateKey } = nc.generateKeyPairSync("ed25519");
			return {
				privateKey,
				publicKey,
				publicKeyPem: publicKey.export({ type: "spki", format: "pem" }),
			};
		}
		if (!crypto.subtle) throw new Error("no WebCrypto available");
		let pair;
		try {
			pair = await crypto.subtle.generateKey({ name: "Ed25519" }, true, ["sign", "verify"]);
		} catch (e) {
			// LOUD failure per fleet doctrine: unsupported browser, not a fallback.
			throw new Error(
				"Ed25519 WebCrypto unsupported in this browser (need Chrome 137+): " + e.message,
			);
		}
		const spki = await crypto.subtle.exportKey("spki", pair.publicKey);
		return {
			privateKey: pair.privateKey,
			publicKey: pair.publicKey,
			publicKeyPem:
				"-----BEGIN PUBLIC KEY-----\n" +
				b64(new Uint8Array(spki)).replace(/(.{64})/g, "$1\n") +
				"-----END PUBLIC KEY-----\n",
		};
	}

	// Sign a message's canonical form; returns the full envelope (§2).
	async function signMessage(keypair, fields) {
		const ts = fields.ts || Date.now();
		const nonce = fields.nonce || b64(crypto.getRandomValues(new Uint8Array(12)));
		const msg = { ...fields, ts, nonce };
		const canon = canonicalString(msg);
		const nc = nodeCrypto();
		let sigBytes;
		if (nc) {
			sigBytes = nc.sign(null, Buffer.from(canon, "utf8"), keypair.privateKey);
		} else {
			sigBytes = new Uint8Array(
				await crypto.subtle.sign({ name: "Ed25519" }, keypair.privateKey, new TextEncoder().encode(canon)),
			);
		}
		return {
			id: msg.id || nonce + "-" + ts,
			sender: msg.sender,
			to: msg.to || "",
			channelId: msg.channelId || "",
			ts,
			nonce,
			body: msg.body,
			signature: b64(sigBytes),
		};
	}

	// Verify an envelope against the sender's SPKI PEM public key (§1).
	// Throws on ANY mismatch — callers drop + audit, never "deliver anyway".
	async function verifyMessage(publicKeyPem, envelope) {
		const canon = canonicalString(envelope);
		const nc = nodeCrypto();
		let ok;
		if (nc) {
			const key = nc.createPublicKey(publicKeyPem);
			ok = nc.verify(null, Buffer.from(canon, "utf8"), key, unb64(envelope.signature));
		} else {
			const spki = unb64(
				publicKeyPem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, ""),
			);
			const key = await crypto.subtle.importKey(
				"spki",
				spki,
				{ name: "Ed25519" },
				false,
				["verify"],
			);
			ok = await crypto.subtle.verify(
				{ name: "Ed25519" },
				key,
				unb64(envelope.signature),
				new TextEncoder().encode(canon),
			);
		}
		if (!ok) throw new Error("signature verification failed for " + envelope.sender);
		return true;
	}

	// Kernel-broker mapping (HyperNexus go/internal/orchestration.A2AMessage).
	// The kernel's broker predates the signed envelope format (A2A_INTEROP was
	// written to bridge exactly this gap), so the signed envelope rides opaquely
	// in `payload` with type "SESSION_TURN" — the kernel transports it without
	// needing to understand the canonical string. Pure so tests can prove the
	// mapping preserves the signature bytes exactly.
	function toBrokerMessage(envelope) {
		return {
			id: envelope.id,
			timestamp: envelope.ts,
			sender: envelope.sender,
			recipient: envelope.to || undefined,
			type: "SESSION_TURN",
			payload: envelope,
		};
	}

	function fromBrokerMessage(msg) {
		if (!msg || msg.type !== "SESSION_TURN") return null; // foreign types are not ours
		if (!msg.payload || typeof msg.payload !== "object") return null;
		return msg.payload;
	}

	return { canonicalString, generateKeyPair, signMessage, verifyMessage, toBrokerMessage, fromBrokerMessage };
});
