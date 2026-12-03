// Popup renderer — read-only view over the worker's a2a.status message.
// No keys, no sends, no state of its own (spec §1.1: the popup is chrome).
// Data rendering is textContent-only: delivery notes are operational strings
// and must never become markup.

// Pure formatter (exported for tests) — maps a status payload to display rows.
function formatStatus(payload) {
	const cls = { ready: "ok", starting: "warn", disconnected: "warn", "no-backend": "bad", "no-crypto": "bad" };
	const delivery = payload?.delivery || [];
	return {
		status: payload?.status || "unknown",
		statusClass: cls[payload?.status] || "warn",
		queue: payload?.queue || 0,
		delivery: delivery.map((d) => ({
			id: String(d.id || "?").slice(0, 12),
			state: String(d.state || "?"),
			note: String(d.note || ""),
		})),
	};
}

// Guarded for BOTH browser-without-extension and Node contexts: in a plain tab
// `globalThis.chrome` exists but `chrome.runtime` is undefined — calling it
// throws. Property access via globalThis keeps this lint-clean and safe for
// undeclared globals; fail soft to an honest render instead of a blank popup.
const ext = typeof globalThis === "undefined" ? undefined : globalThis.chrome;
if (typeof document !== "undefined" && ext && ext.runtime) {
	ext.runtime.sendMessage({ type: "a2a.status" }, (payload) => {
		const view = formatStatus(payload || {});
		const statusEl = document.getElementById("status");
		statusEl.textContent = view.status;
		statusEl.className = `v ${view.statusClass}`;
		document.getElementById("queue").textContent = String(view.queue);
		const list = document.getElementById("delivery");
		for (const d of view.delivery) {
			const li = document.createElement("li");
			li.textContent = `${d.id} · ${d.state}${d.note ? ` · ${d.note}` : ""}`;
			list.appendChild(li);
		}
		if (!view.delivery.length) {
			const li = document.createElement("li");
			li.textContent = "(no envelopes yet)";
			list.appendChild(li);
		}
	});
}

// Export for tests via globalThis ONLY — dual-context file (extension popup +
// Node tests) and the bare CJS `module` identifier is undeclared in browsers.
// globalThis assignment touches no undeclared identifiers in any context.
globalThis.A2AFormat = { formatStatus };
