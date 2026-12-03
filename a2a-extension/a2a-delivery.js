// A2A delivery semantics (client side) — the consensus's failure modes 4 & 7
// (A2A_EXTENSION_CONSENSUS_2026-12.md): a fixed vocabulary of delivery states,
// and clock-skew bounds on envelope freshness. Pure + testable: the worker
// tracks states, this module decides them.
//
// Vocabulary (consensus §1, verbatim): observed -> signed -> submitted ->
// delivered -> received -> acknowledged -> executed. The server persists its
// own states (kernel K5); this client copy is the extension's honest local
// picture for its status surfaces — it never CLAIMS a state the other side
// hasn't confirmed.

((root, factory) => {
	if (typeof module !== "undefined" && module.exports) module.exports = factory();
	else root.A2ADelivery = factory();
})(typeof self !== "undefined" ? self : globalThis, () => {
	

	// The exact consensus vocabulary, in order.
	const STATES = [
		"observed", // DOM-scraped turn captured by an adapter (nothing signed yet)
		"signed", // envelope signed in the worker
		"submitted", // handed to the transport (HTTP accepted our bytes)
		"delivered", // ingress confirmed acceptance (200 from /api/a2a/envelope)
		"received", // inbound envelope verified against the registry key
		"acknowledged", // remote side confirmed receipt (future: ack envelopes)
		"executed", // inbound reply injected into the surface (or outbound acted on)
	];

	// Legal forward transitions. Observed->signed->submitted->delivered is the
	// outbound arc; received->acknowledged->executed is the inbound arc. Jumps
	// forward past one state are allowed (a transport can confirm delivery
	// without us ever seeing an ack), but BACKWARD motion and cross-arc jumps
	// are illegal and must fail loudly — a state machine that shrugs is how
	// dashboards start lying.
	const LEGAL = {
		observed: ["signed", "submitted", "delivered", "executed"],
		signed: ["submitted", "delivered", "executed"],
		submitted: ["delivered", "executed"],
		delivered: ["acknowledged", "executed"],
		received: ["acknowledged", "executed"],
		acknowledged: ["executed"],
		executed: [],
	};

	function transition(current, next) {
		if (!STATES.includes(next)) throw new Error("unknown delivery state: " + next);
		if (current && !LEGAL[current]) throw new Error("unknown delivery state: " + current);
		if (current === next) return next; // idempotent re-report is fine
		if (current && !LEGAL[current].includes(next)) {
			throw new Error("illegal delivery transition " + current + " -> " + next);
		}
		return next;
	}

	// Clock-skew bounds (failure mode 7): an envelope is only acceptable inside
	// a freshness window. Future-dated beyond `forwardMs` = clock games or a
	// broken sender; older than `backwardMs` = stale/replayed material. Defaults
	// are conservative for chat traffic: 2 minutes forward, 24 hours back.
	function isFresh(envelope, nowMs, { forwardMs = 120000, backwardMs = 86400000 } = {}) {
		const ts = Number(envelope && envelope.ts);
		if (!Number.isFinite(ts)) return { fresh: false, reason: "no timestamp" };
		const skew = nowMs - ts;
		if (skew < -forwardMs) return { fresh: false, reason: "future-dated envelope (skew " + -skew + "ms)" };
		if (skew > backwardMs) return { fresh: false, reason: "stale envelope (age " + skew + "ms)" };
		return { fresh: true, reason: "" };
	}

	// Per-envelope local state log (bounded: the extension never grows memory
	// without limit — spec §1.1 "state beyond keys and routes: none" applies to
	// durable state; this is a bounded operational log).
	function createLog(max = 200) {
		const entries = new Map(); // id -> {state, at, note}
		return {
			record(id, state, note) {
				entries.set(id, { state, at: Date.now(), note: note || "" });
				while (entries.size > max) entries.delete(entries.keys().next().value); // oldest out
			},
			advance(id, next, note) {
				const cur = entries.get(id);
				const state = transition(cur ? cur.state : null, next);
				this.record(id, state, note);
				return state;
			},
			get(id) {
				return entries.get(id) || null;
			},
			list() {
				return [...entries.entries()].map(([id, v]) => ({ id, ...v }));
			},
		};
	}

	return { STATES, LEGAL, transition, isFresh, createLog };
});
