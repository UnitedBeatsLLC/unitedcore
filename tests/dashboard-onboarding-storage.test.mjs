// Committed tests for dashboard/app.js per-business storage and rendering safety.
// Run: node --test tests/dashboard-onboarding-storage.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const src = readFileSync(
	new URL("../dashboard/app.js", import.meta.url),
	"utf8",
);
const html = readFileSync(
	new URL("../dashboard/index.html", import.meta.url),
	"utf8",
);

function makeStorage(seed = {}) {
	const m = new Map(Object.entries(seed));
	return {
		getItem: (k) => (m.has(k) ? m.get(k) : null),
		setItem: (k, v) => m.set(k, String(v)),
		removeItem: (k) => m.delete(k),
		dump: () => Object.fromEntries(m),
	};
}

// Minimal fake DOM: enough for app.js (createElement, setAttribute, append,
// replaceChildren, remove, property sets) and for walking rendered output.
function fakeNode(tag) {
	return {
		tag,
		attrs: {},
		kids: [],
		className: "",
		value: "",
		checked: false,
		selected: false,
		href: "",
		textContent: "",
		onclick: null,
		onchange: null,
		onsubmit: null,
		setAttribute(k, v) {
			this.attrs[k] = String(v);
		},
		append(...xs) {
			for (const x of xs) this.kids.push(x);
		},
		replaceChildren(...xs) {
			this.kids = [...xs];
		},
		remove() {
			this.removed = true;
		},
		click() {
			if (this.onclick) this.onclick();
		},
	};
}
function walk(n, out = []) {
	out.push(n);
	for (const k of n.kids || []) if (typeof k === "object") walk(k, out);
	return out;
}

function boot(storage, opts = {}) {
	const els = new Map();
	const doc = {
		getElementById(id) {
			if (!els.has(id)) els.set(id, fakeNode("stub#" + id));
			return els.get(id);
		},
		createElement: (t) => fakeNode(t),
		querySelectorAll: () => [],
	};
	const sandbox = {
		localStorage: storage,
		document: doc,
		structuredClone: (o) => JSON.parse(JSON.stringify(o)),
		fetch:
			opts.fetchImpl ||
			(() => Promise.resolve({ ok: false, json: async () => null })),
		prompt: () => opts.newBusinessName ?? null,
		confirm: () => true,
		alert: () => {},
		URL: { createObjectURL: () => "blob:test" },
		Blob: class {},
		console,
	};
	vm.createContext(sandbox);
	vm.runInContext(src, sandbox);
	const ui = {
		el: (id) => doc.getElementById(id),
		// Re-walk on every call: render() rebuilds the tree on each save().
		steps: () =>
			walk(doc.getElementById("onboardingSteps")).filter(
				(n) => n.tag === "input",
			),
		nodes: (id) => walk(doc.getElementById(id)),
	};
	return ui;
}

const bizStore = (storage) =>
	JSON.parse(storage.getItem("unitedcore-businesses"));

test("onboarding progress is stored per business and never mixed", () => {
	const s = makeStorage();
	const ui = boot(s, { newBusinessName: "Acme Co" });
	ui.steps()[0].checked = true;
	ui.steps()[0].onchange();
	assert.equal(s.getItem("unitedcore-onboarding:example-business"), "[0]");
	assert.equal(
		s.getItem("unitedcore-onboarding"),
		null,
		"legacy global key must not be written",
	);

	ui.el("bizNew").onclick();
	assert.equal(bizStore(s).activeId, "acme-co");
	ui.steps()[1].checked = true;
	ui.steps()[1].onchange();
	assert.equal(s.getItem("unitedcore-onboarding:acme-co"), "[1]");
	assert.equal(
		s.getItem("unitedcore-onboarding:example-business"),
		"[0]",
		"switching must not touch the other business",
	);

	ui.el("bizSwitch").onchange({ target: { value: "example-business" } });
	ui.steps()[2].checked = true;
	ui.steps()[2].onchange();
	assert.equal(
		s.getItem("unitedcore-onboarding:example-business"),
		"[0,2]",
		"progress round-trips per business",
	);
	assert.equal(s.getItem("unitedcore-onboarding:acme-co"), "[1]");
});

test("exported hierarchy phase follows only the active business's progress", () => {
	const s = makeStorage();
	const ui = boot(s);
	ui.steps()[0].checked = true;
	ui.steps()[0].onchange();
	assert.equal(bizStore(s).byId["example-business"].onboarding.phase, "setup");
});

test("legacy single-progress key migrates into its business once, without clobbering", () => {
	const legacyHierarchy = JSON.stringify({
		tenantId: "legacy-biz",
		businessName: "Legacy",
		layers: [],
		flowRules: [],
	});
	const s = makeStorage({
		"unitedcore-onboarding": "[0,1]",
		"unitedcore-hierarchy": legacyHierarchy,
	});
	boot(s);
	assert.equal(s.getItem("unitedcore-onboarding:legacy-biz"), "[0,1]");

	const s2 = makeStorage({
		"unitedcore-onboarding": "[0,1]",
		"unitedcore-hierarchy": legacyHierarchy,
		"unitedcore-onboarding:legacy-biz": "[3]",
	});
	boot(s2);
	assert.equal(
		s2.getItem("unitedcore-onboarding:legacy-biz"),
		"[3]",
		"existing per-business progress wins",
	);
});

test("reset keeps the business identity and clears only its own progress", () => {
	const s = makeStorage();
	const ui = boot(s, { newBusinessName: "Acme Co" });
	ui.el("bizNew").onclick();
	ui.steps()[0].checked = true;
	ui.steps()[0].onchange();
	assert.equal(s.getItem("unitedcore-onboarding:acme-co"), "[0]");

	ui.el("resetBtn").onclick();
	const b = bizStore(s).byId["acme-co"];
	assert.equal(
		b.tenantId,
		"acme-co",
		"tenantId must survive reset (store keys stay in sync)",
	);
	assert.equal(b.businessName, "Acme Co");
	assert.equal(s.getItem("unitedcore-onboarding:acme-co"), null);
	assert.equal(b.onboarding.phase, "consult");
});

test("deleting a business removes its onboarding progress", () => {
	const s = makeStorage();
	const ui = boot(s, { newBusinessName: "Acme Co" });
	ui.el("bizNew").onclick();
	ui.steps()[0].checked = true;
	ui.steps()[0].onchange();
	ui.el("bizDelete").onclick();
	assert.equal(s.getItem("unitedcore-onboarding:acme-co"), null);
	assert.equal(bizStore(s).byId["acme-co"], undefined);
});

test("rendered trees contain no raw markup injection from hostile strings", () => {
	const s = makeStorage({
		"unitedcore-hierarchy": JSON.stringify({
			tenantId: "x",
			businessName: "<img src=x onerror=alert(1)>",
			layers: [{ id: "owner", kind: "owner", name: "<script>bad()</script>" }],
			flowRules: [
				{
					topic: "<b>bold</b>",
					visibility: "owner-visible",
					shownToEmployees: true,
				},
			],
		}),
	});
	const ui = boot(s);
	// No markup sinks in the source: everything renders via textContent/setAttribute.
	assert.ok(
		!/\.innerHTML|\.outerHTML|insertAdjacentHTML|document\.write/.test(src),
		"app.js must not use markup sinks",
	);
	// Hostile data can never create elements: none appear in the rendered tree.
	for (const id of ["tree", "flowRules"]) {
		for (const n of ui.nodes(id))
			assert.ok(
				!/^(script|img|iframe)$/.test(n.tag),
				`${id} created a <${n.tag}> element from data`,
			);
	}
	// The hostile strings survive as plain literal text (textContent), not markup.
	const textsOf = (n) => [
		n.textContent,
		...(n.kids || []).filter((x) => typeof x === "string"),
	];
	const names = ui.nodes("tree").flatMap(textsOf).join("");
	assert.ok(
		names.includes("<script>bad()</script>"),
		"names render as literal text",
	);
});

test("every element id referenced by app.js exists in index.html", () => {
	const ids = [...src.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]);
	assert.ok(
		ids.length > 20,
		"expected the dashboard to reference its elements",
	);
	for (const id of new Set(ids))
		assert.ok(html.includes(`id="${id}"`), `index.html missing #${id}`);
});

test("connect() handles live payload shapes: no [object Object], rules stay export-valid", async () => {
	const payloads = {
		"/api/approvals": [],
		"/api/tenant": { id: "demo", name: "Demo Business" },
		"/api/meter": [],
		"/api/agents": [
			{
				id: "a1",
				role: "coordinator",
				platform: "angelagent",
				machine: "",
				stale: false,
			},
		],
		"/api/flow-rules": {
			rules: [
				{
					topic: "private-chats",
					visibility: "employee-only",
					description: "Employee chats are protected.",
				},
			],
		},
		"/api/audit?limit=20": [
			{
				action: "space.published",
				ts: 1764500000000,
				detail: { spaceId: "s1", name: "Owner Test Space" },
			},
		],
		"/api/spaces": [],
		"/api/memory/backend": { backend: "local-store", ok: true },
	};
	const s = makeStorage();
	const ui = boot(s, {
		fetchImpl: (url) => {
			const path = String(url).replace(/^https?:\/\/[^/]+/, "");
			if (path in payloads)
				return Promise.resolve({ ok: true, json: async () => payloads[path] });
			return Promise.resolve({ ok: false, json: async () => null });
		},
	});
	await ui.el("connectBtn").onclick();
	assert.equal(ui.el("connStatus").textContent, "live: AngelAgent");
	const textOf = (id) =>
		ui
			.nodes(id)
			.flatMap((n) => [
				n.textContent,
				...(n.kids || []).filter((x) => typeof x === "string"),
			])
			.join("");
	const auditText = textOf("audit");
	assert.ok(
		!auditText.includes("[object Object]"),
		"audit detail must not render [object Object]",
	);
	assert.ok(
		auditText.includes("Owner Test Space"),
		"object detail renders as JSON text",
	);
	const flowText = textOf("flowRules");
	assert.ok(
		flowText.includes("shown to employees: true"),
		"platform rules map to the contract shape for display",
	);
	// The synced rules must keep the export contract (validator requires true).
	const rules = bizStore(s).byId["example-business"].flowRules;
	assert.ok(
		rules.every((r) => r.shownToEmployees === true),
		"synced rules stay export-valid",
	);
});

test("channel probe: unchecked default, dead channels never show green", async () => {
	const s = makeStorage();
	const ui = boot(s, {
		fetchImpl: () => Promise.reject(new TypeError("Failed to fetch")),
	});
	const textOf = (id) =>
		ui
			.nodes(id)
			.flatMap((n) => [
				n.textContent,
				...(n.kids || []).filter((x) => typeof x === "string"),
			])
			.join("");
	// Idle: all rows unchecked before any probe — never assumed green.
	for (const id of ["chanCdp", "chanKernel", "chanMcp"])
		assert.ok(textOf(id).includes("unchecked"), `${id} starts unchecked`);
	await ui.el("chanProbeBtn").onclick();
	assert.ok(
		textOf("chanCdp").includes("unreachable"),
		"dead CDP shows unreachable",
	);
	assert.ok(
		textOf("chanKernel").includes("unreachable"),
		"dead kernel shows unreachable",
	);
	const mcp = textOf("chanMcp");
	assert.ok(
		mcp.includes("unknown") && mcp.includes("per-process"),
		"MCP is honest about being unprobeable",
	);
	for (const id of ["chanCdp", "chanKernel", "chanMcp"])
		assert.ok(
			!textOf(id).includes("live"),
			`${id} never claims live when nothing answered`,
		);
});

test("channel probe: green requires a parsed payload; MCP fallback surfaces as degraded", async () => {
	const s = makeStorage();
	const ui = boot(s, {
		fetchImpl: (url) => {
			const u = String(url);
			if (u.includes(":9222"))
				return Promise.resolve({ ok: false, json: async () => null });
			if (u.includes("/api/health"))
				return Promise.resolve({
					ok: true,
					json: async () => ({
						ok: true,
						service: "hypernexus-go",
						version: "1.0.88",
						uptimeSec: 600,
					}),
				});
			if (u.includes("/api/system/status"))
				return Promise.resolve({
					ok: true,
					json: async () => ({
						data: {
							mcpStatus: {
								bridge: {
									fallback: "go-local-mcp-inventory",
									procedure: "mcp.getStatus",
								},
								connectedCount: 0,
								initialized: true,
								serverCount: 4,
								toolCount: 4,
							},
						},
					}),
				});
			return Promise.reject(new TypeError("Failed to fetch"));
		},
	});
	const textOf = (id) =>
		ui
			.nodes(id)
			.flatMap((n) => [
				n.textContent,
				...(n.kids || []).filter((x) => typeof x === "string"),
			])
			.join("");
	await ui.el("chanProbeBtn").onclick();
	const cdp = textOf("chanCdp");
	assert.ok(
		cdp.includes("reachable"),
		"CDP reachability is what a page can prove",
	);
	assert.ok(!cdp.includes("live"), "CDP never claims more than reachability");
	const kernel = textOf("chanKernel");
	assert.ok(
		kernel.includes("live") && kernel.includes("1.0.88"),
		"kernel green on parsed ok payload",
	);
	assert.ok(kernel.includes("10 min"), "kernel shows uptime");
	const mcp = textOf("chanMcp");
	assert.ok(mcp.includes("degraded"), "bridge fallback is degraded, not green");
	assert.ok(mcp.includes("go-local-mcp-inventory"), "fallback target is named");
	assert.ok(mcp.includes("4 servers / 4 tools"), "inventory counts shown");
	assert.ok(!mcp.includes("live"), "0-connected fallback is never green");
});
