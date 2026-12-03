// Content script — thin relay between the page adapter and the worker.
// Holds NO keys, NO logic beyond observe -> relay and relay -> inject
// (spec §1.2: adapters and content scripts are stateless and replaceable).
// The adapter itself is injected from the worker's copy so a page never
// influences which adapter code runs.

(() => {
	

	// Ask the worker to run the adapter observer; every observed turn is
	// forwarded as a plain message (spec §3 outbound).
	chrome.runtime.sendMessage({ type: "a2a.status" }, (st) => {
		// Status chip on the page edge — visibility is the product promise.
		if (!st) return;
		const chip = document.createElement("div");
		chip.textContent = `A2A: ${st.status}${st.queue ? ` (${st.queue} queued)` : ""}`;
		chip.style.cssText = "position:fixed;bottom:8px;right:8px;font:12px system-ui;background:#14161a;color:#fff;padding:.25rem .6rem;border-radius:999px;opacity:.75;z-index:2147483647;";
		document.body.appendChild(chip);
		setTimeout(() => chip.remove(), 6000);
	});

	// User turns submitted on the surface are relayed to the worker for
	// signing + dispatch. v0.1: direct messages only (spec §6).
	const relay = (body) => {
		if (!body) return;
		chrome.runtime.sendMessage({ type: "a2a.send", fields: { to: "", channelId: "muse.main", body } });
	};
	// The adapter's observe() runs page-side; here we catch form submits as
	// the v0.1 trigger (adapter hot-replaceability comes in v0.3).
	document.addEventListener("keydown", (ev) => {
		if (ev.key === "Enter" && ev.target && ev.target.tagName === "TEXTAREA" && !ev.shiftKey) {
			const text = (ev.target.value || "").trim();
			if (text) relay(text);
		}
	}, true);
})();
