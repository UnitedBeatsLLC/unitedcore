// muse.ai surface adapter (spec §1.2) — thin, stateless, replaceable.
// Translates the muse.ai web-chat DOM to plain message objects and back.
// NO signing, NO routing, NO persistence happen here — ever. If muse.ai
// redesigns, this file changes and nothing else does.
//
// SELECTORS CAVEAT: muse.ai's DOM is a live target. Every selector is marked
// and centralized below; a broken adapter reports "adapter-broken" (spec §5)
// and other surfaces are unaffected.

((root) => {
	

	const SELECTORS = {
		// Chat turn blocks (user + assistant turns).
		turn: "[data-testid='message'], .message-bubble, article",
		// Composer: muse.ai uses a plain textarea (verified 2026-12-02 via CDP).
		composer: "textarea",
		// Send button by aria-label.
		sendButton: "button[aria-label*='send' i], button[title*='send' i]",
		// Where an injected A2A turn is appended (the composer's parent thread).
		threadRoot: "main, [role='main'], body",
	};

	function textOf(el) {
		return (el && el.textContent ? el.textContent : "").trim();
	}

	const museAdapter = {
		id: "muse.ai",

		match(loc) {
			return /(^|\.)muse\.ai$/.test(loc.hostname);
		},

		// Normalize the visible transcript into plain messages.
		readSession() {
			const turns = [];
			document.querySelectorAll(SELECTORS.turn).forEach((el, i) => {
				const body = textOf(el);
				if (!body) return;
				// muse.ai shows "You:" / "Bobbi" style labels; capture who we can,
				// mark unknown speakers honestly as "unknown" (never guess).
				const lower = body.toLowerCase();
				let sender = "unknown";
				if (lower.startsWith("you")) sender = "user";
				turns.push({ index: i, sender, body: body.slice(0, 4000) });
			});
			return turns;
		},

		// Type + send in the site's composer. Uses the native value setter +
		// input event (React-safe) then the site's own send button.
		async submitPrompt(text) {
			const composer = document.querySelector(SELECTORS.composer);
			if (!composer) throw new Error("adapter-broken: composer not found");
			composer.focus();
			const proto = composer.tagName === "TEXTAREA"
				? window.HTMLTextAreaElement.prototype
				: window.HTMLElement.prototype;
			const setter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
			if (setter) setter.call(composer, text);
			composer.dispatchEvent(new Event("input", { bubbles: true }));
			const btn = [...document.querySelectorAll(SELECTORS.sendButton)][0];
			if (btn) btn.click();
			else composer.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
		},

		// Stream new turns to the caller (spec §1.2 observe).
		observe(cb) {
			const seen = new WeakSet();
			const mo = new MutationObserver(() => {
				document.querySelectorAll(SELECTORS.turn).forEach((el) => {
					if (seen.has(el)) return;
					seen.add(el);
					const body = textOf(el);
					if (body) cb({ sender: "unknown", body: body.slice(0, 4000) });
				});
			});
			mo.observe(document.body, { childList: true, subtree: true });
			return () => mo.disconnect();
		},

		// Present an inbound A2A reply as a clean, clearly-marked turn.
		async injectReply(text) {
			const rootEl = document.querySelector(SELECTORS.threadRoot) || document.body;
			const div = document.createElement("div");
			div.className = "a2a-injected-turn";
			// Data-only rendering (never innerHTML): the body is untrusted text
			// scraped from the network (spec §4.4 prompt-injection posture).
			const label = document.createElement("b");
			label.textContent = "[A2A] ";
			div.appendChild(label);
			div.appendChild(document.createTextNode(text));
			div.style.cssText = "border-left:3px solid #4f46e5;padding:.4rem .75rem;margin:.35rem 0;border-radius:0 8px 8px 0;";
			rootEl.appendChild(div);
			div.scrollIntoView({ block: "nearest" });
		},
	};

	root.A2A_ADAPTERS = root.A2A_ADAPTERS || [];
	root.A2A_ADAPTERS.push(museAdapter);

	// Node-test hook: expose the contract for shape assertions.
	if (typeof module !== "undefined" && module.exports) module.exports = museAdapter;
})(typeof self !== "undefined" ? self : globalThis);
