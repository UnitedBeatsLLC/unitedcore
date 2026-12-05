const FALLBACK = {
	tenantId: "example-business",
	businessName: "Example Business (template)",
	layers: [
		{
			id: "owner",
			kind: "owner",
			name: "Business Owner",
			human: "{{OWNER}}",
			approvalRequiredFor: ["send", "purchase", "delete", "publish"],
		},
		{
			id: "coordinator",
			kind: "coordinator",
			name: "Coordinator",
			coordinatorId: "owner",
			tools: ["tasks", "approvals", "reporting"],
			approver: "{{OWNER}}",
		},
		{
			id: "intake",
			kind: "role-agent",
			name: "Intake Agent",
			coordinatorId: "coordinator",
			tools: ["crm.read", "calendar.read"],
			approver: "{{MANAGER}}",
			approvalRequiredFor: ["send", "delete"],
		},
		{
			id: "followup",
			kind: "role-agent",
			name: "Follow-up Agent",
			coordinatorId: "coordinator",
			tools: ["crm.read", "messaging.draft"],
			approver: "{{MANAGER}}",
			approvalRequiredFor: ["send"],
		},
		{
			id: "contractor-example",
			kind: "contractor-lane",
			name: "Contractor Lane",
			coordinatorId: "coordinator",
			tools: ["tasks.assigned"],
			approver: "{{MANAGER}}",
			expires: "2027-01-31",
		},
	],
	flowRules: [
		{
			topic: "private-chats",
			visibility: "employee-only",
			shownToEmployees: true,
		},
		{ topic: "approvals", visibility: "owner-visible", shownToEmployees: true },
		{
			topic: "usage-totals",
			visibility: "owner-aggregate",
			shownToEmployees: true,
		},
	],
	onboarding: { phase: "consult" },
};
// Per-business storage: every business owns its hierarchy. The legacy
// single-hierarchy key migrates in as the first business, untouched.
function loadBizStore() {
	try {
		const raw = JSON.parse(
			localStorage.getItem("unitedcore-businesses") || "null",
		);
		if (raw && raw.byId && raw.byId[raw.activeId]) return raw;
	} catch {}
	let legacy = null;
	try {
		legacy = JSON.parse(localStorage.getItem("unitedcore-hierarchy") || "null");
	} catch {}
	legacy = legacy || structuredClone(FALLBACK);
	const id = legacy.tenantId || "example-business";
	return { activeId: id, byId: { [id]: legacy } };
}
const BIZ = loadBizStore();
let H = BIZ.byId[BIZ.activeId];
// Onboarding progress is per business, like the hierarchy itself: switching
// never mixes phases. The legacy single-progress key migrates into the
// business it belonged to (matched via the legacy hierarchy mirror).
function onbKey() {
	return "unitedcore-onboarding:" + (H.tenantId || BIZ.activeId);
}
function onbGet() {
	try {
		return JSON.parse(localStorage.getItem(onbKey()) || "[]") || [];
	} catch {
		return [];
	}
}
function onbSave(a) {
	localStorage.setItem(onbKey(), JSON.stringify(a));
}
(function migrateLegacyOnboarding() {
	const legacy = localStorage.getItem("unitedcore-onboarding");
	if (legacy === null) return;
	let id = BIZ.activeId;
	try {
		const lh = JSON.parse(
			localStorage.getItem("unitedcore-hierarchy") || "null",
		);
		if (lh && lh.tenantId && BIZ.byId[lh.tenantId]) id = lh.tenantId;
	} catch {}
	const k = "unitedcore-onboarding:" + id;
	if (localStorage.getItem(k) === null) localStorage.setItem(k, legacy);
})();
const $ = (id) => document.getElementById(id);
// Everything renders through h() + textContent/replaceChildren — never
// innerHTML — so owner-, agent-, and API-supplied strings can't inject markup.
function h(tag, attrs, ...kids) {
	const n = document.createElement(tag);
	for (const [k, v] of Object.entries(attrs || {})) {
		if (v == null) continue;
		if (k === "class") n.className = v;
		else if (k === "value") n.value = v;
		else if (k === "checked") n.checked = v;
		else if (k === "selected") n.selected = v;
		else if (k.startsWith("on")) n[k] = v;
		else n.setAttribute(k, v);
	}
	n.append(...kids.flat().filter((x) => x != null));
	return n;
}
async function api(path) {
	const b = $("apiBase").value.replace(/\/$/, "");
	const h = {};
	const t = $("apiToken").value;
	if (t) h.Authorization = "Bearer " + t;
	const r = await fetch(b + path, { headers: h });
	if (!r.ok) throw new Error(r.status);
	return r.json();
}
function save() {
	BIZ.byId[BIZ.activeId] = H;
	localStorage.setItem("unitedcore-businesses", JSON.stringify(BIZ));
	localStorage.setItem("unitedcore-hierarchy", JSON.stringify(H));
	renderBizSwitch();
	render();
}
function renderBizSwitch() {
	const sel = $("bizSwitch");
	if (!sel) return;
	sel.replaceChildren(
		...Object.values(BIZ.byId).map((b) =>
			h(
				"option",
				{ value: b.tenantId, selected: b.tenantId === BIZ.activeId },
				b.businessName,
			),
		),
	);
}
function depth(l) {
	let d = 0,
		c = l;
	while (c && c.coordinatorId) {
		d++;
		c = H.layers.find((x) => x.id === c.coordinatorId);
	}
	return d;
}
function render() {
	$("bizName").textContent = H.businessName + " — Owner Dashboard";
	$("tree").replaceChildren(
		...H.layers.map((l, i) => {
			const approver = h("input", { value: l.approver || l.human || "" });
			approver.onchange = () => {
				l.approver = approver.value;
				save();
			};
			const tools = h("input", { value: (l.tools || []).join(", ") });
			tools.onchange = () => {
				l.tools = tools.value
					.split(",")
					.map((s) => s.trim())
					.filter(Boolean);
				save();
			};
			return h(
				"div",
				{ class: "layer", style: "--d:" + depth(l) },
				h("b", {}, l.name),
				" ",
				h("small", {}, l.kind + (l.expires ? " · expires " + l.expires : "")),
				h("br"),
				h(
					"small",
					{},
					"tools: " +
						((l.tools || []).join(", ") || "—") +
						" · memory: " +
						(l.memoryScope || "—") +
						" · approvals: " +
						((l.approvalRequiredFor || []).join(", ") || "—"),
				),
				h("br"),
				h("label", {}, "Approver ", approver),
				" ",
				h("label", {}, "Tools ", tools),
				...(l.kind !== "owner"
					? [
							h(
								"button",
								{
									onclick: () => {
										H.layers.splice(i, 1);
										save();
									},
								},
								"Remove",
							),
						]
					: []),
			);
		}),
	);
	$("cards").replaceChildren(
		...[
			["Layers", H.layers.length],
			["Role agents", H.layers.filter((l) => l.kind === "role-agent").length],
			[
				"Contractor lanes",
				H.layers.filter((l) => l.kind === "contractor-lane").length,
			],
			["Onboarding phase", H.onboarding?.phase || "consult"],
		].map(([k, v]) =>
			h("div", { class: "card" }, h("small", {}, k), h("h3", {}, String(v))),
		),
	);
	const steps = [
		[
			"Day 0 Consult",
			"Map org chart → hierarchy layers, named approvers, acceptance test",
		],
		[
			"Days 1–7 Setup",
			"Provision AngelAgent tenant per layer: scoped MCP tools, memory scope, prompt overlays",
		],
		[
			"Days 8–12 Shadow Week",
			"Every external action approved; tune gates per role daily",
		],
		[
			"Days 13–14 Live",
			"Narrow gates to irreversible actions; owner acceptance sign-off",
		],
	];
	const done = onbGet();
	$("onboardingSteps").replaceChildren(
		...steps.map(([t, d], i) => {
			const cb = h("input", {
				type: "checkbox",
				"data-step": String(i),
				checked: done.includes(i),
				title:
					"Mark this onboarding phase complete for this tenant; stored per business in your browser and reflected in the exported hierarchy phase",
			});
			cb.onchange = () => {
				const s = new Set(onbGet());
				cb.checked ? s.add(i) : s.delete(i);
				onbSave([...s]);
				H.onboarding = H.onboarding || {};
				H.onboarding.phase =
					["consult", "setup", "shadow", "live"][
						Math.min(Math.max(...s, -1) + 1, 3)
					] || "consult";
				save();
			};
			return h(
				"div",
				{ class: "card" },
				h("label", {}, cb, " ", h("b", {}, i + 1 + ". " + t)),
				h("p", {}, d),
			);
		}),
		h(
			"p",
			{ class: "note" },
			done.length +
				"/4 phases complete — progress is per-browser, per business; the authoritative record is the signed acceptance test in the runbook.",
		),
	);
	$("flowRules").replaceChildren(
		...(H.flowRules || []).map((r) =>
			h(
				"div",
				{ class: "layer", style: "--d:0" },
				h("b", {}, r.topic),
				" → " + r.visibility + " ",
				h(
					"small",
					{},
					r.shownToEmployees !== undefined
						? "shown to employees: " + r.shownToEmployees
						: r.description || "",
				),
			),
		),
	);
}
async function connect() {
	try {
		const [a, t, m, ag, fr, agg, aud, sp, mb] = await Promise.all([
			api("/api/approvals"),
			api("/api/tenant"),
			api("/api/meter"),
			api("/api/agents"),
			api("/api/flow-rules"),
			api("/api/aggregates").catch(() => null),
			api("/api/audit?limit=20").catch(() => null),
			api("/api/spaces").catch(() => null),
			api("/api/memory/backend").catch(() => null),
		]);
		$("connStatus").textContent = "live: AngelAgent";
		$("connStatus").className = "badge ok";
		$("approvals").replaceChildren(
			...(a && a.length
				? a.map((x) => {
						const status = h(
							"small",
							{},
							"status: " +
								(x.status || "pending") +
								" · role: " +
								(x.role || "-"),
						);
						const row = h(
							"div",
							{ class: "layer", style: "--d:0" },
							h("b", {}, x.kind || "action"),
							" " + String(x.summary || x.id) + " ",
							status,
						);
						if (x.status === "pending") {
							const decide = async (d) => {
								const base = $("apiBase").value.replace(/\/$/, "");
								const hd = { "content-type": "application/json" };
								const t = $("apiToken").value;
								if (t) hd.Authorization = "Bearer " + t;
								try {
									const r = await fetch(
										`${base}/api/approvals/${x.id}/decide`,
										{
											method: "POST",
											headers: hd,
											body: JSON.stringify({
												decision: d,
												by: "owner-dashboard",
											}),
										},
									);
									if (!r.ok) throw new Error(r.status);
									status.textContent = "status: " + d + " (by owner-dashboard)";
									appr.remove();
									den.remove();
								} catch (e) {
									alert("Decision failed: " + e.message);
								}
							};
							const appr = h(
								"button",
								{
									title:
										"Approve: the agent executes this exact action; tool-loop turns resume from their checkpoint",
									onclick: () => decide("approved"),
								},
								"Approve",
							);
							const den = h(
								"button",
								{
									title:
										"Deny: the refusal is fed back to the agent and the action never runs",
									onclick: () => decide("denied"),
								},
								"Deny",
							);
							row.append(" ", appr, " ", den);
						}
						return row;
					})
				: ["No pending approvals"]),
		);
		$("audit").replaceChildren(
			...(aud && aud.length
				? aud.map((x) =>
						h(
							"div",
							{ class: "layer", style: "--d:0" },
							h("b", {}, x.action),
							" ",
							h(
								"small",
								{},
								(x.role || "") +
									" " +
									(x.detail == null
										? ""
										: typeof x.detail === "string"
											? x.detail
											: JSON.stringify(x.detail)) +
									(x.ts ? " · " + new Date(x.ts).toLocaleString() : ""),
							),
						),
					)
				: ["No audit entries yet (actions appear here as agents work)."]),
		);
		$("meter").textContent =
			(mb
				? `Memory backend: ${mb.backend || mb.store || "unknown"}${mb.healthy != null ? " · healthy: " + mb.healthy : ""}${mb.facts != null ? " · facts: " + mb.facts : ""}\n\n`
				: "") +
			(agg
				? `Aggregates (AngelAgent /api/aggregates): sessions ${agg.sessions} (${agg.sideChats} side chats) · approvals ${agg.approvals.pending} pending/${agg.approvals.approved} approved/${agg.approvals.denied} denied · tasks ${agg.tasks.total} (${agg.tasks.objectives} objectives) · usage ${agg.usage.calls} calls, ${agg.usage.inputTokens} in/${agg.usage.outputTokens} out tokens, ${agg.usage.errors} errors · agents ${agg.agents} · push subs ${agg.pushSubscriptions}\n\n`
				: "") +
			JSON.stringify(m, null, 1).slice(0, 1500);
		const agentList = ag.agents || ag || [];
		$("agents").replaceChildren(
			...(agentList.length
				? agentList.map((x) =>
						h(
							"div",
							{ class: "layer", style: "--d:0" },
							h("b", {}, String(x.id)),
							" " +
								(x.role || "") +
								" · " +
								(x.platform || "") +
								"/" +
								(x.machine || "") +
								" · stale: " +
								!!x.stale,
						),
					)
				: ["—"]),
		);
		$("spaces").replaceChildren(
			...(sp && sp.length
				? sp.map((s) =>
						h(
							"div",
							{ class: "layer", style: "--d:0" },
							h(
								"a",
								{
									href:
										$("apiBase").value.replace(/\/$/, "") + "/spaces/" + s.id,
									target: "_blank",
									rel: "noopener",
								},
								s.name || s.id,
							),
							" ",
							h(
								"small",
								{},
								(s.bytes || 0) +
									" bytes · by " +
									(s.agentId || s.createdBy || "agent"),
							),
						),
					)
				: ["No Spaces published yet (agents publish via AngelAgent)."]),
		);
		// Platform-served rules carry `visibility`/`description` but not the
		// contract's `shownToEmployees`; its PUT enforces notifyEmployees=true,
		// so served rules were already shown — map to true to keep Export valid.
		if (fr.rules || fr.flowRules)
			H.flowRules = (fr.rules || fr.flowRules).map((r) =>
				r.shownToEmployees === undefined ? { ...r, shownToEmployees: true } : r,
			);
		if (t.name) H.businessName = t.name;
		save();
	} catch (e) {
		$("connStatus").textContent = "demo data (" + e.message + ")";
		$("approvals").textContent =
			"Connect AngelAgent (npm --prefix ../AngelAgent/backend start) to see the live approval queue. If this port answers 'not found', an unrelated listener holds it — start AngelAgent with PORT=4180 and set AngelAgent API to http://localhost:4180.";
		$("agents").textContent =
			"Offline: register agents via POST /api/agents/register when AngelAgent is running.";
	}
}
// Coordination channel probes: every row starts "unchecked" and only turns
// green on a parsed, expected payload — never on assumption (this card exists
// to kill the false-green status failure mode).
const CHANNELS = [
	["chanCdp", "Edge CDP 9222"],
	["chanKernel", "HyperNexus kernel REST :7778"],
	["chanMcp", "HyperNexus MCP stdio"],
];
function renderChannelsIdle() {
	for (const [id, label] of CHANNELS)
		$(id).replaceChildren(
			h("b", {}, label + " "),
			h("small", {}, "unchecked — press Probe channels"),
		);
}
async function probeChannels() {
	for (const [id, label] of CHANNELS)
		$(id).replaceChildren(h("b", {}, label + " "), h("small", {}, "probing…"));
	const set = (id, label, state, detail) =>
		$(id).replaceChildren(
			h("b", {}, label + " "),
			h("small", { class: state }, detail),
		);
	// Edge CDP serves /json/* with no CORS headers — reachability is all a web
	// page can honestly prove.
	try {
		await fetch("http://127.0.0.1:9222/json/version", { mode: "no-cors" });
		set(
			"chanCdp",
			"Edge CDP 9222",
			"ok",
			"reachable — a debugging endpoint answers on :9222 (version is same-origin only; CDP sends no CORS headers)",
		);
	} catch {
		set(
			"chanCdp",
			"Edge CDP 9222",
			"down",
			"unreachable — nothing answering on :9222 (start Edge with --remote-debugging-port=9222)",
		);
	}
	// HyperNexus kernel: full read when CORS allows (localhost origins), honest
	// downgrade to reachability from file:// (Origin: null is not echoed).
	let kernelReadable = false;
	try {
		const j = await (await fetch("http://127.0.0.1:7778/api/health")).json();
		if (j && j.ok === true && j.version) {
			kernelReadable = true;
			set(
				"chanKernel",
				"HyperNexus kernel REST :7778",
				"ok",
				`live — ${j.service} ${j.version}, up ${Math.round((j.uptimeSec || 0) / 60)} min`,
			);
		} else
			set(
				"chanKernel",
				"HyperNexus kernel REST :7778",
				"warn",
				"responding but unexpected payload — not counted as healthy",
			);
	} catch {
		try {
			await fetch("http://127.0.0.1:7778/api/health", { mode: "no-cors" });
			set(
				"chanKernel",
				"HyperNexus kernel REST :7778",
				"warn",
				"reachable but unreadable here — the kernel echoes CORS for localhost origins but not for file:// (Origin: null); open this dashboard via http://localhost for versions",
			);
		} catch {
			set(
				"chanKernel",
				"HyperNexus kernel REST :7778",
				"down",
				"unreachable — kernel not answering on :7778",
			);
		}
	}
	// MCP stdio is per-process, so the kernel's own report is the source of truth.
	try {
		const j = await (
			await fetch("http://127.0.0.1:7778/api/system/status")
		).json();
		const m = j && j.data && j.data.mcpStatus;
		if (!m)
			set(
				"chanMcp",
				"HyperNexus MCP stdio",
				"warn",
				kernelReadable
					? "kernel reachable but reports no mcpStatus — stdio must be verified in the harness that owns it"
					: "unknown — /api/system/status unreadable here (MCP stdio is per-process; failures look like 'pipe is being closed, os error 232')",
			);
		else if (m.bridge && m.bridge.fallback)
			set(
				"chanMcp",
				"HyperNexus MCP stdio",
				"warn",
				`degraded — ${m.serverCount || 0} servers / ${m.toolCount || 0} tools inventoried, ${m.connectedCount || 0} connected; bridge falling back to ${m.bridge.fallback} (${m.bridge.procedure}) — stdio upstream unavailable`,
			);
		else if ((m.connectedCount || 0) > 0)
			set(
				"chanMcp",
				"HyperNexus MCP stdio",
				"ok",
				`live — ${m.serverCount || 0} servers / ${m.toolCount || 0} tools, ${m.connectedCount} connected`,
			);
		else
			set(
				"chanMcp",
				"HyperNexus MCP stdio",
				"warn",
				`initialized but 0 connected — ${m.serverCount || 0} servers / ${m.toolCount || 0} tools inventoried`,
			);
	} catch {
		set(
			"chanMcp",
			"HyperNexus MCP stdio",
			"warn",
			"unknown — /api/system/status unreadable here (MCP stdio is per-process; failures look like 'pipe is being closed, os error 232')",
		);
	}
}
$("chanProbeBtn").onclick = probeChannels;
$("connectBtn").onclick = connect;
$("aicrmBase").onchange = () => {
	$("aicrmOpen").href = $("aicrmBase").value;
};
$("aicrmLoad").onclick = async () => {
	const b = $("aicrmBase").value.replace(/\/$/, "");
	$("aicrmOpen").href = b;
	try {
		const r = await fetch(b + "/api/pipelines/board");
		if (!r.ok) throw new Error(r.status);
		const j = await r.json();
		$("crmBoard").replaceChildren(
			h("pre", {}, JSON.stringify(j, null, 1).slice(0, 3000)),
		);
	} catch (e) {
		$("crmBoard").replaceChildren(
			h(
				"div",
				{},
				"aicrm not reachable or login required (" + e.message + "). Start it: ",
				h(
					"code",
					{},
					"npm --prefix aicrm install && npm --prefix aicrm run dev",
				),
				" (port 3007, login via aicrm), then retry. Pipeline data is login-gated in aicrm by design.",
			),
		);
	}
};
$("addRole").onsubmit = (e) => {
	e.preventDefault();
	H.layers.push({
		id: $("roleName")
			.value.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-"),
		kind: $("roleKind").value,
		name: $("roleName").value,
		coordinatorId: "coordinator",
		tools: $("roleTools")
			.value.split(",")
			.map((s) => s.trim())
			.filter(Boolean),
		approver: $("roleApprover").value,
		approvalRequiredFor: ["send", "delete"],
	});
	save();
};
$("exportBtn").onclick = () => {
	// Mirror of scripts/validate-hierarchy.mjs: never export a config AngelAgent provisioning would reject.
	const bad = H.layers
		.filter(
			(l) =>
				l.kind !== "owner" &&
				(!l.approver || /^\{\{/.test(l.approver) || !(l.tools || []).length),
		)
		.map((l) => l.id);
	const noExp = H.layers
		.filter((l) => l.kind === "contractor-lane" && !l.expires)
		.map((l) => l.id);
	if (bad.length || noExp.length) {
		alert(
			"Fix before export — unnamed/placeholder approver or empty tools: " +
				bad.join(", ") +
				(noExp.length
					? "; contractor lane without expiry: " + noExp.join(", ")
					: ""),
		);
		return;
	}
	const a = document.createElement("a");
	a.href = URL.createObjectURL(
		new Blob([JSON.stringify(H, null, 2)], { type: "application/json" }),
	);
	a.download = H.tenantId + "-hierarchy.json";
	a.click();
};
$("provisionBtn").onclick = async () => {
	const base = $("apiBase").value.replace(/\/$/, "");
	const h = { "content-type": "application/json" };
	const t = $("apiToken").value;
	if (t) h.Authorization = "Bearer " + t;
	try {
		const r = await fetch(base + "/api/tenants/provision", {
			method: "POST",
			headers: h,
			body: JSON.stringify(H),
		});
		const j = await r.json();
		if (!r.ok) throw new Error(j.error || r.status);
		$("provisionOut").textContent =
			"Provisioned tenant " +
			(j.id || H.tenantId) +
			". Per-layer messaging identities registered. If private keys were returned, move them to the vault now — they are shown exactly once.\n" +
			JSON.stringify(j, null, 1).slice(0, 1500);
	} catch (e) {
		$("provisionOut").textContent =
			"Provision failed: " +
			e.message +
			" (fill every approver with a real name, give contractor lanes an expiry, and Connect first).";
	}
};
// Reset restores the template for the active business but keeps its identity
// (id + name) so the business store stays coherent, and clears only its own
// onboarding progress.
$("resetBtn").onclick = () => {
	const k = onbKey(),
		id = H.tenantId,
		name = H.businessName;
	H = structuredClone(FALLBACK);
	H.tenantId = id;
	H.businessName = name;
	localStorage.removeItem(k);
	save();
};
$("bizSwitch").onchange = (e) => {
	BIZ.activeId = e.target.value;
	H = BIZ.byId[BIZ.activeId];
	save();
};
$("bizNew").onclick = () => {
	const name = prompt("New business name:");
	if (!name) return;
	const id =
		name
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || "biz-" + Date.now();
	if (BIZ.byId[id]) {
		alert("A business with that id already exists");
		return;
	}
	const fresh = structuredClone(FALLBACK);
	fresh.tenantId = id;
	fresh.businessName = name;
	BIZ.byId[id] = fresh;
	BIZ.activeId = id;
	H = fresh;
	save();
};
$("bizDelete").onclick = () => {
	if (Object.keys(BIZ.byId).length <= 1) {
		alert("Keep at least one business");
		return;
	}
	if (!confirm('Delete business "' + H.businessName + '" and its hierarchy?'))
		return;
	localStorage.removeItem(onbKey());
	delete BIZ.byId[BIZ.activeId];
	BIZ.activeId = Object.keys(BIZ.byId)[0];
	H = BIZ.byId[BIZ.activeId];
	save();
};
renderBizSwitch();
fetch("../hierarchy/example-business.json")
	.then((r) => (r.ok ? r.json() : null))
	.then((j) => {
		if (j && !localStorage.getItem("unitedcore-hierarchy")) {
			H = j;
			save();
		}
	})
	.catch(() => {});
render();
renderChannelsIdle();
