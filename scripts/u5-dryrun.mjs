#!/usr/bin/env node
// U5 — unmocked Excel Legacy Day-0→Day-14 dry-run harness (consensus row 6,
// docs/ai/planning/CONSENSUS_PLAN.md). Boots the REAL AngelAgent backend
// in-process on a throwaway DB and drives the full pilot lifecycle through the
// real HTTP API — no stubs on any leg:
//   D0  provision hierarchy -> tenant + role-scoped agents + heartbeat prewarm
//   D1  employee flow-rule approval (notifyEmployees gate) + employee send
//       request behind the send-class approval gate + role-scope denial
//   D2  console decision (approve AND deny paths, both audited)
//   D14 aicrm/owner audit no-chat-leak sweep, then teardown + clean-404
//       contract on the tombstone tenant
// WHY: the preflight (scripts/dry-run-preflight.mjs) only proves the surfaces
// are UP. This harness proves the LIFECYCLE — the exact sequence Pilot #1
// will run — and emits a written breakage list, not a vibe. Tenant is
// synthetic (`excel-legacy-dryrun`); the LLM provider is mock by design (no
// live key in a synthetic dry run) — every gate, audit row, privacy boundary
// and cascade below is the production code path.
// USAGE: node scripts/u5-dryrun.mjs [--json]   (exit 1 if any leg is broken)

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const wantJson = process.argv.includes("--json");
const legs = [];
const started = Date.now();

function leg(day, name, ok, detail = "", critical = true) {
	legs.push({ day, name, ok, detail, critical, at: Date.now() - started });
}

// --- throwaway backend: real server.js, real store, real messaging ---
const SERVER = pathToFileURL(
	join(import.meta.dirname, "..", "AngelAgent", "backend", "src", "server.js"),
).href;
const TOKEN = "u5-dryrun-token";
process.env.ANGELAGENT_DB = join(
	mkdtempSync(join(tmpdir(), "u5-dryrun-")),
	"db.json",
);
process.env.ANGELAGENT_AUTH_TOKEN = TOKEN;
process.env.PORT = "0"; // ephemeral bind — never fight the user's :4173 demo
delete process.env.ANGELAGENT_ADMISSION_TOKEN;

const { server, store } = await import(SERVER);
if (!server.listening) await new Promise((r) => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}`;

const TENANT = "excel-legacy-dryrun";
const SENTINEL = `U5-LEAK-SENTINEL-${Date.now().toString(36)}`;

// Synthetic Excel Legacy-flavored hierarchy (shape mirrors
// hierarchy/demo-summit-realty.json). The followup lane carries message.send so
// the employee approval leg runs through the real send-class gate.
const HIERARCHY = {
	tenantId: TENANT,
	businessName: "Excel Legacy Realty (synthetic U5 dry-run)",
	brand: { color: "#0f766e", domain: "excel-legacy-dryrun.invalid" },
	layers: [
		{
			id: "owner",
			kind: "owner",
			name: "Broker / Owner",
			human: "Dana Fox",
			memoryScope: "tenant",
			approvalRequiredFor: ["send", "purchase", "delete", "publish"],
		},
		{
			id: "coordinator",
			kind: "coordinator",
			name: "Office Coordinator",
			human: "Marcus Reed",
			coordinatorId: "owner",
			memoryScope: "tenant",
			tools: ["tasks", "approvals", "reporting"],
			approver: "Dana Fox",
			approvalRequiredFor: ["send", "purchase", "delete"],
		},
		{
			id: "followup",
			kind: "role-agent",
			name: "Lead Follow-up Concierge",
			coordinatorId: "coordinator",
			memoryScope: "role",
			tools: ["message.send", "task.create"],
			approver: "Marcus Reed",
			approvalRequiredFor: ["send"],
		},
	],
	flowRules: [
		{ topic: "lead-response", visibility: "owner-visible", shownToEmployees: true },
		{ topic: "private-chats", visibility: "employee-only", shownToEmployees: true },
		{ topic: "approvals", visibility: "owner-visible", shownToEmployees: true },
		{ topic: "usage-totals", visibility: "owner-aggregate", shownToEmployees: true },
	],
};

async function api(path, { method = "GET", body, auth = true, tenant } = {}) {
	const url = new URL(path, base);
	if (tenant) url.searchParams.set("tenant", tenant);
	const res = await fetch(url, {
		method,
		headers: {
			"content-type": "application/json",
			...(auth ? { authorization: `Bearer ${TOKEN}` } : {}),
		},
		body: body === undefined ? undefined : JSON.stringify(body),
	});
	let data = null;
	try {
		data = await res.json();
	} catch {
		/* non-JSON body stays null */
	}
	return { status: res.status, ok: res.ok, data };
}

const auditHas = (audit, action, extra = "") =>
	audit.some(
		(r) =>
			r.action === action &&
			(!extra || JSON.stringify(r.detail || {}).includes(extra)),
	);

try {
	// ============ D0 — provision hierarchy (real /api/tenants/provision) =====
	const prov = await api("/api/tenants/provision", {
		method: "POST",
		auth: false,
		body: { hierarchy: HIERARCHY },
	});
	const provOk =
		prov.status === 201 &&
		prov.data?.tenant?.id === TENANT &&
		Array.isArray(prov.data?.agents) &&
		prov.data.agents.length === HIERARCHY.layers.length;
	leg(
		"D0",
		"provision hierarchy -> tenant + agents",
		provOk,
		provOk
			? `tenant=${prov.data.tenant.id} roles=${Object.keys(prov.data.tenant.roles || {}).length} agents=${prov.data.agents.length} providerKind=${prov.data.tenant.providerKind}`
			: `status=${prov.status} error=${prov.data?.error || "shape mismatch"}`,
	);

	// Tenant attribution is load-bearing (provision.js): every agent must pin.
	const attributed =
		provOk && prov.data.agents.every((a) => a.tenantId === TENANT || a.agentId?.startsWith(`${TENANT}-`));
	leg(
		"D0",
		"agents pinned to dry-run tenant (no 'default' drift)",
		attributed,
		attributed
			? `all ${prov.data?.agents?.length} agents attributed to ${TENANT}`
			: `agent attribution mismatch: ${JSON.stringify((prov.data?.agents || []).map((a) => [a.agentId, a.tenantId])).slice(0, 160)}`,
	);

	// Prewarm must be REPORTED (anti-silent-fallback): warm leg accepted,
	// notice leg rejected-visibly by the send-time flow-rule gate.
	const pre = prov.data?.prewarm || {};
	const preOk = pre.warmed === true && /^rejected-visibly/.test(String(pre.notice || ""));
	leg(
		"D0",
		"heartbeat prewarm reported (warm accepted, notice rejected-visibly)",
		preOk,
		`warmed=${JSON.stringify(pre.warmed)} notice=${JSON.stringify(pre.notice)}`,
	);

	// ---- cross-tenant isolation: dry-run rows must never appear under demo ---
	const demoAudit = await api("/api/audit", { tenant: "demo", });
	const mineAuditEarly = await api("/api/audit", { tenant: TENANT });
	const isoOk =
		demoAudit.ok &&
		!JSON.stringify(demoAudit.data || []).includes(TENANT) &&
		(mineAuditEarly.data || []).every((r) => r.tenantId === TENANT);
	leg(
		"D0",
		"cross-tenant audit isolation at provision",
		isoOk,
		isoOk
			? `demo rows=${(demoAudit.data || []).length}, dry-run rows=${(mineAuditEarly.data || []).length}, no bleed`
			: `tenant bleed detected across /api/audit`,
	);

	// ============ D1 — employee flow-rule approval (notifyEmployees gate) ====
	const silentPut = await api("/api/flow-rules", {
		method: "PUT",
		tenant: TENANT,
		body: {
			rules: [...HIERARCHY.flowRules, { topic: "offer-terms", visibility: "owner-visible", shownToEmployees: true }],
			notifyEmployees: false,
			by: "owner",
		},
	});
	leg(
		"D1",
		"flow-rule change refused without employee visibility",
		silentPut.status === 400,
		silentPut.status === 400
			? `gate live: ${silentPut.data?.error || ""}`
			: `expected 400, got ${silentPut.status}`,
	);

	const shownPut = await api("/api/flow-rules", {
		method: "PUT",
		tenant: TENANT,
		body: {
			rules: [...HIERARCHY.flowRules, { topic: "offer-terms", visibility: "owner-visible", shownToEmployees: true }],
			notifyEmployees: true,
			by: "owner",
		},
	});
	const auditAfterRules = await api("/api/audit", { tenant: TENANT });
	const rulesAudit = (auditAfterRules.data || []).find((r) => r.action === "flow_rules.updated");
	const rulesOk =
		shownPut.status === 200 &&
		shownPut.data?.employeeVisible === true &&
		rulesAudit?.detail?.shownToEmployees === true;
	leg(
		"D1",
		"flow-rule change shown to employees + audited",
		rulesOk,
		rulesOk
			? `topics=${rulesAudit.detail.topics?.join(",")}`
			: `status=${shownPut.status} audit=${rulesAudit ? JSON.stringify(rulesAudit.detail).slice(0, 120) : "missing"}`,
	);

	// ---- employee session + send-class request behind the approval gate -----
	const sess = await api("/api/sessions", {
		method: "POST",
		tenant: TENANT,
		body: { userId: "emp-followup", role: "followup", title: "U5 dry-run follow-up" },
	});
	const sessOk = sess.status === 201 && sess.data?.id;
	leg(
		"D1",
		"employee session minted (role=followup)",
		sessOk,
		sessOk ? `sessionId=${sess.data.id}` : `status=${sess.status}`,
	);
	const sessionId = sess.data?.id || "";

	const toolReq = await api(`/api/sessions/${sessionId}/tools`, {
		method: "POST",
		tenant: TENANT,
		body: {
			toolName: "message.send",
			summary: "U5 dry-run: outbound follow-up to lead",
			payload: { to: "lead@example.invalid", channel: "email" },
		},
	});
	const appr = toolReq.data?.approval;
	const toolOk =
		toolReq.status === 200 &&
		toolReq.data?.status === "approval_required" &&
		appr?.status === "pending" &&
		appr?.kind === "send";
	leg(
		"D1",
		"employee send request gated into pending send-approval",
		toolOk,
		toolOk
			? `approvalId=${appr.id} kind=${appr.kind}`
			: `status=${toolReq.status} body=${JSON.stringify(toolReq.data).slice(0, 140)}`,
	);

	// Role scope must deny tools outside the allowlist (fail-closed).
	const denied = await api(`/api/sessions/${sessionId}/tools`, {
		method: "POST",
		tenant: TENANT,
		body: { toolName: "record.delete", summary: "U5 dry-run: out-of-scope probe" },
	});
	leg(
		"D1",
		"out-of-scope tool denied by role allowlist",
		denied.data?.status === "denied",
		denied.data?.status === "denied"
			? `reason=${denied.data.reason}`
			: `expected denied, got ${JSON.stringify(denied.data).slice(0, 120)}`,
	);

	// ============ D2 — console decision (approve AND deny, both audited) =====
	const approve = await api(`/api/approvals/${appr?.id}/decide`, {
		method: "POST",
		tenant: TENANT,
		body: { decision: "approved", by: "console:owner" },
	});
	const second = await api(`/api/sessions/${sessionId}/tools`, {
		method: "POST",
		tenant: TENANT,
		body: { toolName: "message.send", summary: "U5 dry-run: second send request" },
	});
	const secondId = second.data?.approval?.id;
	const deny = await api(`/api/approvals/${secondId}/decide`, {
		method: "POST",
		tenant: TENANT,
		body: { decision: "denied", by: "console:owner" },
	});
	const auditAfterDecisions = await api("/api/audit", { tenant: TENANT });
	const decAudit = auditAfterDecisions.data || [];
	const decOk =
		approve.status === 200 &&
		approve.data?.status === "approved" &&
		deny.status === 200 &&
		deny.data?.status === "denied" &&
		auditHas(decAudit, "approval.approved") &&
		auditHas(decAudit, "approval.denied");
	leg(
		"D2",
		"console decision recorded (approved + denied, both audited)",
		decOk,
		decOk
			? `approval.approved + approval.denied rows present (by=console:owner)`
			: `approve=${approve.status}/${approve.data?.status} deny=${deny.status}/${deny.data?.status} auditRows=${decAudit.length}`,
	);

	// ============ D14 — aicrm/owner audit no-chat-leak + teardown =============
	const chat = await api(`/api/sessions/${sessionId}/chat`, {
		method: "POST",
		tenant: TENANT,
		body: {
			text: `${SENTINEL} Client asked whether the seller will cover the rate buydown. Please draft a reply and log the call.`,
		},
	});
	const chatOk = chat.status === 200 && chat.data?.message;
	leg(
		"D14",
		"employee chat accepted (real chat path, mock LLM)",
		chatOk,
		chatOk
			? `fallback=${chat.data.fallback} provider=mock message=${chat.data.message?.id}`
			: `status=${chat.status} body=${JSON.stringify(chat.data).slice(0, 120)}`,
	);

	// Positive: the employee's OWN view must see the chat (sanity — it landed).
	const own = await api(`/api/sessions/${sessionId}`, {
		tenant: TENANT,
	});
	// Privacy leg uses the ?user= mismatch; read both explicitly.
	const ownView = await fetch(
		`${base}/api/sessions/${sessionId}?user=emp-followup`,
		{ headers: { authorization: `Bearer ${TOKEN}` } },
	);
	const ownData = await ownView.json().catch(() => null);
	const landed = JSON.stringify(ownData?.messages || []).includes(SENTINEL);
	leg(
		"D14",
		"employee sees own chat content (privacy positive)",
		landed,
		landed
			? `messages=${(ownData?.messages || []).length} sentinel present`
			: `sentinel missing from employee view (chat did not land where expected)`,
	);

	// Owner/other-user view: EMPTY messages, employee-private boundary.
	const ownerView = await fetch(
		`${base}/api/sessions/${sessionId}?user=owner-probe`,
		{ headers: { authorization: `Bearer ${TOKEN}` } },
	);
	const ownerData = await ownerView.json().catch(() => null);
	const ownerClean =
		Array.isArray(ownerData?.messages) &&
		ownerData.messages.length === 0 &&
		ownerData.privacy === "employee-private" &&
		!JSON.stringify(ownerData).includes(SENTINEL);
	leg(
		"D14",
		"owner cross-user session read is employee-private (no chat body)",
		ownerClean,
		ownerClean
			? `privacy=${ownerData.privacy} messages=0`
			: `LEAK: owner view returned ${JSON.stringify(ownerData?.messages || []).slice(0, 120)}`,
	);

	// The aicrm-console surface set: everything the owner console reads.
	const surfaces = {
		audit: await api("/api/audit", { tenant: TENANT }),
		approvals: await api("/api/approvals", { tenant: TENANT }),
		aggregates: await api("/api/aggregates", { tenant: TENANT }),
		tasks: await api("/api/tasks", { tenant: TENANT }),
		flowRules: await api("/api/flow-rules", { tenant: TENANT }),
		sessions: await api("/api/sessions", { tenant: TENANT }),
	};
	const leaked = Object.entries(surfaces)
		.filter(([, r]) => JSON.stringify(r.data || r).includes(SENTINEL))
		.map(([name]) => name);
	leg(
		"D14",
		"no-chat-leak: sentinel absent from owner/console surfaces",
		leaked.length === 0,
		leaked.length === 0
			? `clean across ${Object.keys(surfaces).join(", ")}`
			: `LEAK in: ${leaked.join(", ")}`,
	);

	// Belt: raw audit rows themselves (audit is the trail aicrm renders).
	const rawAuditLeak = (store.db.audit || []).some((r) =>
		JSON.stringify(r).includes(SENTINEL),
	);
	leg(
		"D14",
		"no-chat-leak: raw audit rows carry no chat body",
		!rawAuditLeak,
		rawAuditLeak ? "LEAK: sentinel inside store.db.audit" : "sentinel absent from audit trail",
	);

	// Export (operator backup) legitimately contains employee messages —
	// informational, NOT a leak. Record it so nobody mistakes it for one.
	const exp = await api("/api/export", { tenant: TENANT });
	const exportHasChat = JSON.stringify(exp.data || {}).includes(SENTINEL);
	leg(
		"D14",
		"export backup contains chat (expected — not a leak boundary)",
		true,
		`export.messages ${exportHasChat ? "does" : "does not"} include sentinel (backup holds employee data by design)`,
		false,
	);

	// ---- teardown: confirm gate, cascade, clean-404 contract ----------------
	const noConfirm = await api("/api/tenants/teardown", {
		method: "POST",
		body: { tenantId: TENANT },
	});
	leg(
		"D14",
		"teardown refused without confirm=<tenantId>",
		noConfirm.status === 400,
		noConfirm.status === 400
			? `gate live: ${noConfirm.data?.error || ""}`
			: `expected 400, got ${noConfirm.status}`,
	);

	const down = await api("/api/tenants/teardown", {
		method: "POST",
		body: { tenantId: TENANT, confirm: TENANT, by: "u5-dryrun" },
	});
	const purged = down.data?.purged || {};
	const downOk =
		down.status === 200 &&
		down.data?.deleted === true &&
		down.data?.tornDown === true &&
		purged.sessions >= 1 &&
		purged.messages >= 1 &&
		purged.approvals >= 1 &&
		purged.audit >= 1;
	leg(
		"D14",
		"teardown cascade swept tenant data (sessions/messages/approvals/audit)",
		downOk,
		downOk
			? `purged=${JSON.stringify(purged)}`
			: `status=${down.status} purged=${JSON.stringify(purged)} error=${down.data?.error || ""}`,
	);

	// R-3 contract: GET /api/audit?tenant=<torn-down> must be a clean 404
	// (NOT a 500, NOT a 200 with empty rows — the tenant is gone).
	const goneAudit = await api("/api/audit", { tenant: TENANT });
	const goneTenant = await api("/api/tenant", { tenant: TENANT });
	leg(
		"D14",
		"post-teardown contract: audit + tenant resolve to clean 404",
		goneAudit.status === 404 && goneTenant.status === 404,
		`audit=${goneAudit.status} tenant=${goneTenant.status} (404/404 is the contract)`,
	);

	// Tombstone: the deletion itself must stay reconstructable.
	const tomb = (store.db.audit || []).find(
		(r) => r.tenantId === TENANT && r.action === "tenant.deleted",
	);
	leg(
		"D14",
		"teardown tombstone retained (deletion reconstructable)",
		Boolean(tomb),
		tomb
			? `tenant.deleted by=${tomb.actor} purged=${JSON.stringify(tomb.detail?.purged || {}).slice(0, 120)}`
			: "no tenant.deleted tombstone in audit trail",
	);
} catch (err) {
	leg("—", "harness crashed before completion", false, String(err?.stack || err));
} finally {
	server.close();
}

// ============ written breakage list =========================================
const broken = legs.filter((l) => !l.ok && l.critical);
const notes = legs.filter((l) => !l.ok && !l.critical);
const green = legs.filter((l) => l.ok);

if (wantJson) {
	console.log(
		JSON.stringify(
			{
				harness: "u5-dryrun",
				tenant: TENANT,
				base: base || null,
				broken: broken.length,
				legs,
			},
			null,
			2,
		),
	);
} else {
	console.log("U5 DRY-RUN — Excel Legacy Day-0→Day-14 lifecycle (unmocked)\n");
	if (broken.length) {
		console.log(`BREAKAGE LIST (${broken.length}):`);
		for (const l of broken) console.log(`  X [${l.day}] ${l.name} — ${l.detail}`);
		console.log("");
	}
	for (const l of notes) console.log(`  - [${l.day}] ${l.name} — ${l.detail}`);
	for (const l of green) console.log(`  ok [${l.day}] ${l.name} — ${l.detail}`);
	console.log(
		`\n${green.length}/${legs.length} legs green; ${broken.length} broken; ${notes.length} informational.`,
	);
	console.log(
		"Rule (consensus): every breakage line is a Pilot #1 dependency — fix or carry explicitly.",
	);
	console.log(
		"Scope note: tenant is synthetic, LLM provider is mock (no live key); gates, audit, privacy, cascade are production code paths.",
	);
}

process.exit(broken.length ? 1 : 0);
