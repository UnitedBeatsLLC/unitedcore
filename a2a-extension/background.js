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
importScripts("adapters/museai.js");

const BUS = {
	agents: "http://localhost:7778/api/agent/a2a/agents",
	messages: "http://localhost:7778/api/agent/a2a/messages",
	broadcast: "http://localhost:7778/api/agent/a2a/broadcast",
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
	state.agentId = stored.agentId || "ext-" + Math.random().toString(36).slice(2, 10);
	await chrome.storage.local.set({ agentId: state.agentId });
	await probe();
	pollLoop();
}

// Health probe: the kernel's agent registry doubles as the "bus is up" signal.
async function probe() {
	try {
		const res = await fetch(BUS.agents);
		if (!res.ok) throw new Error("HTTP " + res.status);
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
		setStatus("no-backend", "kernel A2A broker unreachable: " + e.message);
	}
}

// Outbound (spec §3): sign the envelope, wrap it for the broker, POST — or
// queue when the bus is down. The queue is bounded; overflow drops OLDEST and
// says so (never silently discards the newest).
async function outbound(fields) {
	const envelope = await A2AProtocol.signMessage(state.keypair, {
		sender: state.agentId,
		...fields,
	});
	if (state.status !== "ready") await probe();
	if (state.status === "ready") {
		try {
			const res = await fetch(BUS.broadcast, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(A2AProtocol.toBrokerMessage(envelope)),
			});
			if (res.ok) return { sent: true };
			throw new Error("HTTP " + res.status);
		} catch (e) {
			setStatus("disconnected", "broadcast failed: " + e.message);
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
		return setStatus("disconnected", "poll failed: " + e.message);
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
		try {
			let key = state.registryCache.get(envelope.sender);
			if (!key) {
				// On-demand registry lookup (spec §1.1 route cache).
				const r = await fetch(BUS.agents);
				const d = await r.json();
				const agents = (d && (d.data || d.agents)) || [];
				const rec = agents.find((a) => a && a.id === envelope.sender);
				if (rec && (rec.publicKeyPem || rec.public_key)) {
					key = { publicKeyPem: rec.publicKeyPem || rec.public_key };
					state.registryCache.set(envelope.sender, key);
				}
			}
			if (!key) throw new Error("no registry key for " + envelope.sender);
			await A2AProtocol.verifyMessage(key.publicKeyPem, envelope);
			const adapter = (self.A2A_ADAPTERS || []).find((a) => a.match && a.match(location));
			if (adapter) await adapter.injectReply(envelope.body);
		} catch (e) {
			setStatus("ready", "dropped unverifiable message from " + envelope.sender);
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
					await fetch(BUS.broadcast, {
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(A2AProtocol.toBrokerMessage(envelope)),
					});
				} catch {
					state.queue.unshift(envelope); // failed flush goes back, loudly
					break;
				}
			}
		}
	}, POLL_MS * 2);
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
	if (msg.type === "a2a.send") outbound(msg.fields).then(reply);
	else if (msg.type === "a2a.status") reply({ status: state.status, queue: state.queue.length });
	else if (msg.type === "a2a.probe") probe().then(() => reply({ status: state.status }));
	return true; // async reply
});
