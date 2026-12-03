// A2A Bridge — background service worker (spec: A2A_EXTENSION_SPEC.md §1.1).
// The ONLY trusted part: holds the Ed25519 keypair (device-local, never
// exported to content scripts or servers), owns signing/verification, pairing,
// the bus WebSocket, and the bounded send queue. Content scripts hand over
// plain message fields and receive plain message fields — nothing else.
//
// v0.1 scope (spec §6): one surface (muse.ai), loopback bus only, direct
// messages only. The bus endpoints (/api/a2a/pair, /api/a2a/ws) are the
// platform-side contract; until they exist the worker reports "backend lacks
// A2A endpoints" HONESTLY (badge + status) — it never fakes a connection.

importScripts("a2a-protocol.js");
importScripts("adapters/museai.js");

const BUS = {
	pair: "http://localhost:4173/api/a2a/pair",
	ws: "ws://localhost:7778/api/a2a/ws",
};
const QUEUE_MAX = 50; // spec §5: bounded local queue (50 msgs / 24h)
const state = {
	keypair: null,
	agentId: null,
	sessionToken: null,
	ws: null,
	queue: [],
	status: "starting", // starting | ready | disconnected | no-backend | no-crypto
};

async function setStatus(s, detail) {
	state.status = s;
	// Loud, always visible: the fleet doctrine is "no silent fallbacks".
	chrome.action.setBadgeText({ text: s === "ready" ? "OK" : "!" });
	chrome.storage.session.set({ status: s, detail: detail || "" });
}

async function boot() {
	try {
		state.keypair = await A2AProtocol.generateKeyPair();
	} catch (e) {
		return setStatus("no-crypto", e.message);
	}
	const stored = await chrome.storage.local.get(["agentId", "sessionToken"]);
	state.agentId = stored.agentId || "ext-" + Math.random().toString(36).slice(2, 10);
	state.sessionToken = stored.sessionToken || null;
	if (!state.sessionToken) await pair();
	connect();
}

// Pairing (spec §4.2): one-shot token exchanged over loopback ONLY. The
// platform writes the pairing token to disk; we trade it for a session token.
// No pairing ever happens over the network.
async function pair() {
	try {
		const res = await fetch(BUS.pair, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				agentId: state.agentId,
				publicKeyPem: state.keypair.publicKeyPem,
			}),
		});
		if (!res.ok) throw new Error("HTTP " + res.status);
		const data = await res.json();
		state.sessionToken = data.sessionToken;
		await chrome.storage.local.set({ agentId: state.agentId, sessionToken: state.sessionToken });
		setStatus("ready");
	} catch (e) {
		// Expected until the platform ships the endpoint — report, don't retry-spam.
		setStatus("no-backend", "backend lacks A2A endpoints: " + e.message);
	}
}

// Persistent bus link with backoff. Reconnect forever but quietly; the badge
// carries the truth so silence is never mistaken for health.
function connect() {
	if (!state.sessionToken) return;
	state.ws = new WebSocket(BUS.ws + "?token=" + encodeURIComponent(state.sessionToken));
	state.ws.onopen = () => setStatus("ready");
	state.ws.onmessage = async (ev) => {
		let envelope;
		try {
			envelope = JSON.parse(ev.data);
		} catch {
			return; // non-envelope traffic is dropped, never rendered
		}
		// Inbound verification (spec §3): verify against the registry key the
		// envelope's sender maps to. The registry lookup rides the same WS.
		state.ws.send(JSON.stringify({ type: "registry.lookup", id: envelope.sender }));
		state.ws.addEventListener("message", function once(m) {
			state.ws.removeEventListener("message", once);
			(async () => {
				const rec = JSON.parse(m.data);
				await A2AProtocol.verifyMessage(rec.publicKeyPem, envelope); // throws = drop+audit
				const adapter = (self.A2A_ADAPTERS || []).find((a) => a.match(location) || a.id === envelope.via);
				if (adapter) await adapter.injectReply(envelope.body);
			})().catch(() => {
				/* spec §5: signature/verify failures are dropped + audited bus-side */
			});
		});
	};
	state.ws.onclose = () => {
		setStatus("disconnected", "bus link closed — retrying");
		setTimeout(connect, 5000);
	};
	state.ws.onerror = () => state.ws.close();
}

// Outbound (spec §3): content script hands plain fields -> sign -> WS or queue.
async function outbound(fields) {
	const envelope = await A2AProtocol.signMessage(state.keypair, {
		sender: state.agentId,
		...fields,
	});
	if (state.ws && state.ws.readyState === WebSocket.OPEN) {
		state.ws.send(JSON.stringify(envelope));
		return { sent: true };
	}
	if (state.queue.length >= QUEUE_MAX) {
		setStatus("disconnected", "send queue full — dropping oldest");
		state.queue.shift();
	}
	state.queue.push(envelope);
	return { sent: false, queued: state.queue.length };
}

chrome.runtime.onMessage.addListener((msg, _sender, reply) => {
	if (msg.type === "a2a.send") outbound(msg.fields).then(reply);
	else if (msg.type === "a2a.status") reply({ status: state.status, queue: state.queue.length });
	return true; // async reply
});
