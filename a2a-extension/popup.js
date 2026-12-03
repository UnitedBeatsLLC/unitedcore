// Popup renderer — read-only view over the worker's a2a.status message.
// No keys, no sends, no state of its own (spec §1.1: the popup is chrome).
// Data rendering is textContent-only: delivery notes are operational strings
// and must never become markup.

// Pure formatter (exported for tests) — maps a status payload to display rows.
function formatStatus(payload) {
	const cls = { ready: "ok", starting: "warn", disconnected: "warn", "no-backend": "bad", "no-crypto": "bad" };
	const delivery = (payload && payload.delivery) || [];
	return {
		status: (payload && payload.status) || "unknown",
		statusClass: cls[(payload && payload.status)] || "warn",
		queue: (payload && payload.queue) || 0,
		delivery: delivery.map((d) => ({
			id: String(d.id || "?").slice(0, 12),
			state: String(d.state || "?"),
			note: String(d.note || ""),
		})),
	};
}

if (typeof document !== "undefined") {
	chrome.runtime.sendMessage({ type: "a2a.status" }, (payload) => {
		const view = formatStatus(payload || {});
		const statusEl = document.getElementById("status");
		statusEl.textContent = view.status;
		statusEl.className = "v " + view.statusClass;
		document.getElementById("queue").textContent = String(view.queue);
		const list = document.getElementById("delivery");
		for (const d of view.delivery) {
			const li = document.createElement("li");
			li.textContent = `${d.id} · ${d.state}${d.note ? " · " + d.note : ""}`;
			list.appendChild(li);
		}
		if (!view.delivery.length) {
			const li = document.createElement("li");
			li.textContent = "(no envelopes yet)";
			list.appendChild(li);
		}
	});
}

if (typeof module !== "undefined" && module.exports) module.exports = { formatStatus };
