/* global chrome, self, A2AProtocol, A2ADelivery, A2APairing */
// ^ MV3 service-worker ambient globals: `chrome` (extension API) and the
//   modules loaded by the importScripts() calls below. Declared here so
//   Node-side tooling stops flagging the worker environment as undefined.
// A2A Bridge — background service worker (spec: A2A_EXTENSION_SPEC.md §1.1).
// The ONLY trusted part: holds the Ed25519 keypair (device-local, never
// exported to content scripts or servers), owns signing/verification, the bus
// link, and the bounded send queue. Content scripts hand over plain message
// fields and receive plain message fields — nothing else.
//
// v0.1 transport (real, verified 2026-12-03): the HyperNexus kernel's A2A
// broker over loopback REST — /api/agent/a2a/{agents,messages,broadcast}
// (go/internal/orchestration.A2ABroker with per-agent mailboxes + history).
// The signed envelope rides opaquely in the broker message's `payload` with
// type "SESSION_TURN" (mapping in a2a-protocol.js). Polling stands in for a
// push channel until the platform adds /api/a2a/ws (spec §6 v0.2).
// Everything is LOUD: the badge carries the truth — no silent fallbacks.

importScripts("a2a-protocol.js");
importScripts("a2a-delivery.js");
importScripts("pairing.js");
importScripts("adapters/museai.js");

// The importScripts() modules + worker globals, bound as locals so strict
// tooling sees real declarations (MV3 provides all of these at runtime).
const { A2AProtocol, A2ADelivery, A2APairing, chrome, location } = globalThis;

// Per-envelope delivery states (consensus failure mode 4) — bounded log.
const deliveryLog = A2ADelivery.createLog(200);

const BUS = {
	// Canonical K1 ingress (HyperNexus v1.0.89, consensus
	// docs/ai/planning/A2A_EXTENSION_CONSENSUS_2026-12.md K1): register / registry /
	// envelope — fail-closed (403 unregistered, 409 replayed nonce, 403 forge).
	register: "http://localhost:7778/api/a2a/register",
	registry: "http://localhost:7778/api/a2a/registry",
	envelope: "http://localhost:7778/api/a2a/envelope",
	// Interim receive path until K3 (registry + coordinator channel) lands:
	// the kernel's A2ABroker history (same kernel, older surface).
	messages: "http://localhost:7778/api/agent/a2a/messages",
};
const QUEUE_MAX = 50; // spec §5: bounded local queue
const POLL_MS = 5000; // v0.1 polling transport (documented in README)

const state = {
	keypair: null,
	agentId: null,
	ws: null, // reserved for v0.2 push channel
	queue: [],
	seen: new Set(), // broker history re-sends; dedupe by envelope id
	registryCache: new Map(), // agentId -> {publicKeyPem} (spec §1.1 route cache)
	status: "starting", // starting | ready | disconnected | no-backend | no-crypto
};

async function setStatus(s, detail) {
	state.status = s;
	chrome.action.setBadgeText({ text: s === "ready" ? "OK" : "!" });
	await chrome.storage.session.set({ status: s, detail: detail || "" });
}

async function boot() {
	try {
		state.keypair = await A2AProtocol.generateKeyPair();
	} catch (e) {
		return setStatus("no-crypto", e.message); // old browser: disable loudly (spec §1.1)
	}
	const stored = await chrome.storage.local.get(["agentId"]);
	state.agentId = stored.agentId || `ext-${Math.random().toString(36).slice(2, 10)}`;
	await chrome.storage.local.set({ agentId: state.agentId });
	// Enroll in the registry first — the K1 ingress is fail-closed and will
	// 403 any envelope from an unregistered sender (verified live 2026-12-03).
	await register();
	await probe();
	pollLoop();
}

async function register() {
	try {
		const res = await fetch(BUS.register, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				id: state.agentId,
				platform: "web-extension",
				machine: "laptop",
				role: "surface-bridge",
				capabilities: ["observe", "submit"],
				publicKeyPem: state.keypair.publicKeyPem,
			}),
		});
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
	} catch (e) {
		// Registration is required — if it fails, say so LOUDLY (no silent sends).
		setStatus("no-backend", `registry enrollment failed: ${e.message}`);
	}
}

// Health probe: the kernel's agent registry doubles as the "bus is up" signal.
async function probe() {
	try {
		const res = await fetch(BUS.registry);
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const data = await res.json();
		// Warm the registry cache with whatever public keys the kernel exposes.
		const agents = (data && (data.data || data.agents)) || [];
		if (Array.isArray(agents)) {
			for (const a of agents) {
				if (a && a.id && (a.publicKeyPem || a.public_key)) {
					state.registryCache.set(a.id, { publicKeyPem: a.publicKeyPem || a.public_key });
				}
			}
		}
		setStatus("ready");
	} catch (e) {
		setStatus("no-backend", `kernel A2A broker unreachable: ${e.message}`);
	}
}

// Outbound (spec §3): sign the envelope, wrap it for the broker, POST — or
// queue when the bus is down. The queue is bounded; overflow drops OLDEST and
// says so (never silently discards the newest).
async function outbound(fields) {
	// Wake-race fail-closed (failure mode 6): service workers boot async and can
	// receive messages before keys exist. Sending unsigned or throwing here
	// would both be wrong — the only safe answer is a LOUD rejection.
	if (!state.keypair) {
		return { sent: false, error: "worker not ready (wake race) — fail closed, retry after boot" };
	}
	const envelope = await A2AProtocol.signMessage(state.keypair, {
		sender: state.agentId,
		...fields,
	});
	// Outbound arc of the consensus vocabulary: observed (the DOM turn we
	// relayed) -> signed -> submitted -> delivered (ingress confirmed).
	deliveryLog.record(envelope.id, "observed", "dom turn relayed");
	deliveryLog.advance(envelope.id, "signed");
	if (state.status !== "ready") await probe();
	if (state.status === "ready") {
		try {
			deliveryLog.advance(envelope.id, "submitted");
			// Canonical K1 ingress wants the RAW signed envelope (verified live
			// 2026-12-03: 200 accepted / 409 replayed nonce / 403 forge).
			const res = await fetch(BUS.envelope, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(envelope),
			});
			if (res.ok) {
				deliveryLog.advance(envelope.id, "delivered", "ingress accepted");
				return { sent: true };
			}
			throw new Error(`HTTP ${res.status}`);
		} catch (e) {
			setStatus("disconnected", `broadcast failed: ${e.message}`);
		}
	}
	if (state.queue.length >= QUEUE_MAX) {
		state.queue.shift();
		setStatus(state.status, "send queue overflow — dropped oldest");
	}
	state.queue.push(envelope);
	return { sent: false, queued: state.queue.length };
}

// Inbound (spec §3): poll broker history, verify signatures, inject replies.
// Verification failures DROP the message and surface a status note (spec §5).
async function pollOnce() {
	if (state.status !== "ready") return;
	let res;
	try {
		res = await fetch(BUS.messages);
	} catch (e) {
		return setStatus("disconnected", `poll failed: ${e.message}`);
	}
	if (!res.ok) return;
	const data = await res.json();
	const history = (data && data.data) || [];
	for (const msg of history) {
		const envelope = A2AProtocol.fromBrokerMessage(msg);
		if (!envelope || !envelope.id || state.seen.has(envelope.id)) continue;
		state.seen.add(envelope.id);
		if (envelope.to && envelope.to !== state.agentId) continue; // direct to someone else
		if (envelope.sender === state.agentId) continue; // our own echoes
		// Clock-skew bounds (failure mode 7): stale/future envelopes are dropped
		// LOUDLY before any crypto work — replay/freshness is policy, not vibes.
		const fresh = A2ADelivery.isFresh(envelope, Date.now());
		if (!fresh.fresh) {
			deliveryLog.record(envelope.id, "received", `dropped: ${fresh.reason}`);
			setStatus("ready", `dropped envelope from ${envelope.sender}: ${fresh.reason}`);
			continue;
		}
		try {
			let key = state.registryCache.get(envelope.sender);
			if (!key) {
				// On-demand registry lookup (spec §1.1 route cache).
				const r = await fetch(BUS.registry);
				const d = await r.json();
				const agents = (d && (d.data || d.agents)) || [];
				const rec = agents.find((a) => a && a.id === envelope.sender);
				if (rec && (rec.publicKeyPem || rec.public_key)) {
					key = { publicKeyPem: rec.publicKeyPem || rec.public_key };
					state.registryCache.set(envelope.sender, key);
				}
			}
			if (!key) throw new Error(`no registry key for ${envelope.sender}`);
			await A2AProtocol.verifyMessage(key.publicKeyPem, envelope);
			deliveryLog.advance(envelope.id, "received", "signature verified");
			const adapter = (globalThis.A2A_ADAPTERS || []).find((a) => a.match && a.match(location));
			if (adapter) await adapter.injectReply(envelope.body);
			deliveryLog.advance(envelope.id, "executed", "injected to surface");
		} catch (e) {
			setStatus("ready", `dropped unverifiable message from ${envelope.sender}: ${String((e && e.message) || e)}`);
		}
	}
}

function pollLoop() {
	setInterval(pollOnce, POLL_MS);
	// Flush anything queued while the bus was down (order preserved).
	setInterval(async () => {
		if (state.status === "ready" && state.queue.length) {
			const pending = state.queue.splice(0);
			for (const envelope of pending) {
				try {
					await fetch(BUS.envelope, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(envelope),
					});
				} catch {
					state.queue.unshift(envelope); // failed flush goes back, loudly
					break;
				}
			}
		}
	}, POLL_MS * 2);
}

// K4 pairing (A2A_EXTENSION_SPEC §4.2) — the one-time CODE is carried to
// this machine BY HAND (the backend's claim route is loopback-only and
// single-use); the claim reuses the bridge's EXISTING identity public key.
// The private key never leaves this worker (generateKeyPair is non-export),
// so "key custody: no private-key export" holds. The returned connector
// token is tenant-pinned (GAP-1) and stored for authenticated calls.
async function pairWithCode(base, code) {
	if (!state.keypair) throw new Error("no identity keypair yet - boot first");
	const body = A2APairing.buildClaimRequest(code, state.agentId, state.keypair.publicKeyPem);
	const res = await fetch(`${base.replace(/\/$/, "")}/api/connector/claim`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(body),
	});
	const text = await res.text().catch(() => "");
	if (!res.ok) throw new Error(`claim failed: HTTP ${res.status} ${text.slice(0, 200)}`);
	const conn = A2APairing.parseClaimResponse(JSON.parse(text)); // fail-closed
	await chrome.storage.local.set({ connector: conn });
	state.connector = conn;
	return conn;
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
	if (msg.type === "a2a.send") outbound(msg.fields).then(reply);
	else if (msg.type === "a2a.status") reply({ status: state.status, queue: state.queue.length, delivery: deliveryLog.list().slice(-5), paired: Boolean(state.connector) });
	else if (msg.type === "a2a.probe") probe().then(() => reply({ status: state.status }));
	else if (msg.type === "a2a.pair") pairWithCode(msg.base, msg.code).then((c) => reply({ ok: true, tenantId: c.tenantId, transportId: c.transportId })).catch((e) => reply({ ok: false, error: String(e.message || e) }));
	return true; // async reply
});

// Boot the worker (identity + registry enrollment + poll loop). LOUD on
// failure - never silent, never half-awake (spec §1.1).
boot().catch((e) => setStatus("no-boot", String((e && e.message) || e)));
