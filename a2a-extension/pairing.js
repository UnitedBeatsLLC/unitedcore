/**
 * a2a-extension/src/pairing.js — K4 pairing client payload mapping (pure).
 *
 * Pairing contract (AngelAgent backend, A2A_EXTENSION_SPEC §4.2):
 *   1. An operator POSTs /api/connector/pair (gateway auth) and carries the
 *      returned one-time CODE to the extension BY HAND - the code never
 *      travels over the network (backend enforces the claim is loopback-only).
 *   2. The extension POSTs /api/connector/claim from this machine with
 *      { code, agentId, publicKeyPem } and receives a tenant-pinned
 *      connector token + transportId.
 *   3. /api/connector/unpair (own token) revokes.
 *
 * This module owns ONLY the payload mapping and response validation -
 * no fetch, no keys - so it is exhaustively unit-testable. The worker's
 * pairWithCode() does the WebCrypto keygen (private key NON-extractable -
 * "key custody: no private-key export", same as the platform's connector)
 * and the single fetch.
 */
(function (root) {
	"use strict";

	/**
	 * Build the claim request body. Code: non-empty string (the backend
	 * validates the real one-time code). AgentId: our K1/agent identity
	 * string. publicKeyPem: PEM the worker exports from a generated keypair
	 * (PUBLIC only - the private key never leaves the worker's keystore).
	 */
	function buildClaimRequest(code, agentId, publicKeyPem) {
		if (typeof code !== "string" || code.trim().length < 8)
			throw new Error("pairing code must be a non-empty string (>=8 chars)");
		if (typeof agentId !== "string" || agentId.trim().length < 1)
			throw new Error("agentId required");
		if (typeof publicKeyPem !== "string" || !publicKeyPem.includes("BEGIN PUBLIC KEY"))
			throw new Error("publicKeyPem must be a PEM-encoded public key");
		return {
			code: code.trim(),
			agentId: agentId.trim(),
			publicKeyPem,
		};
	}

	/**
	 * Validate the claim response fail-closed. The token IS the connector
	 * credential (bearer) - a malformed response must never be stored.
	 * Returns { token, agentId, transportId, tenantId } or throws.
	 */
	function parseClaimResponse(res) {
		if (!res || typeof res !== "object")
			throw new Error("claim response must be an object");
		const { token, agentId, transportId, tenantId } = res;
		if (typeof token !== "string" || token.length < 16)
			throw new Error("claim response missing connector token");
		if (typeof agentId !== "string" || agentId.length < 1)
			throw new Error("claim response missing agentId");
		if (typeof transportId !== "string" || transportId.length < 1)
			throw new Error("claim response missing transportId");
		if (typeof tenantId !== "string" || tenantId.length < 1)
			throw new Error("claim response missing tenantId (GAP-1 pin model)");
		return { token, agentId, transportId, tenantId };
	}

	/** Build the unpair request (own-token revocation, spec §4.2). */
	function buildUnpairRequest(token) {
		if (typeof token !== "string" || token.length < 16)
			throw new Error("connector token required to unpair");
		return { token };
	}

	root.A2APairing = { buildClaimRequest, parseClaimResponse, buildUnpairRequest };
	if (typeof module !== "undefined" && module.exports)
		module.exports = { buildClaimRequest, parseClaimResponse, buildUnpairRequest };
})(typeof globalThis !== "undefined" ? globalThis : this);
