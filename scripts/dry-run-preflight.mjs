#!/usr/bin/env node
// Tenant-zero dry-run PREFLIGHT — live probes of every surface the tenant-zero
// proof and the Dec 4 demo depend on, emitting a machine/human breakage list.
// WHY (consensus 2026-12-02, docs/ai/planning/CONSENSUS_PLAN.md): the fleet
// ratified tenant-zero as the single next milestone with a binary acceptance
// test (real data, no silent fallbacks, independent verification). A dry run
// needs a preflight that states exactly which dependent services are up and
// which are degraded — a breakage list, not a vibe. This is the unitedcore-side
// half; the AngelAgent-surface dry run is the platform lane's.
// USAGE: node scripts/dry-run-preflight.mjs [--json]   (exit 1 if anything is broken)

import { existsSync } from "node:fs";

const wantJson = process.argv.includes("--json");
const results = [];

// Probe with a hard timeout: a hung socket must report DOWN, never stall the run.
async function probe(
	name,
	url,
	{ expect = "json", timeoutMs = 6000, critical = true, note = "" } = {},
) {
	const started = Date.now();
	try {
		const ctrl = new AbortController();
		const timer = setTimeout(() => ctrl.abort(), timeoutMs);
		const res = await fetch(url, { signal: ctrl.signal });
		clearTimeout(timer);
		let body = null;
		try {
			body = expect === "json" ? await res.json() : await res.text();
		} catch {
			/* body is optional */
		}
		const ok = res.ok;
		results.push({
			name,
			url,
			status: res.status,
			ok,
			critical,
			note,
			ms: Date.now() - started,
			body: typeof body === "string" ? body.slice(0, 120) : body,
		});
	} catch (err) {
		results.push({
			name,
			url,
			status: 0,
			ok: false,
			critical,
			note,
			ms: Date.now() - started,
			error: String(err.message || err),
		});
	}
}

// --- Surfaces the consensus says must be live for tenant-zero / Dec 4 ---
await probe("HyperNexus kernel health", "http://localhost:7778/health", {
	note: "control plane",
});
await probe("HyperNexus MCP catalog", "http://localhost:7778/api/mcp/tools", {
	note: "cache-backed catalog expected; live inventory is the goal",
});
await probe("AngelAgent backend", "http://localhost:4173/api/health", {
	critical: true,
	note: "tenant-zero substrate (verified route: /api/health, /health 404s)",
});
await probe("aicrm console", "http://localhost:3007/aicrm", {
	expect: "text",
	critical: false,
	timeoutMs: 45000, // measured: Next dev cold compile runs 24-33s on this box
	note: "basePath /aicrm (Next); T-30 checklist step — daemons die between tool sessions; start it in the demo terminal",
});
await probe("Edge CDP coordination", "http://127.0.0.1:9222/json/version", {
	critical: false,
	note: "muse/Gemini/ChatGPT lanes",
});

// MCP tools/call is the known fault (stdio bridge) — probe it and EXPECT 503 until
// the platform lane lands the transport fix; report as known-degraded, not news.
{
	try {
		const res = await fetch("http://localhost:7778/api/mcp/tools/call", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				server: "test-mcp-server",
				name: "echo",
				arguments: { message: "preflight-probe" },
			}),
		});
		// Green requires a parsed ok payload — not just HTTP 200. The stdio bridge
		// contract (fixed 2026-12-02): {server, name, arguments} routed to the
		// aggregator's connected stdio servers, bridge.source === "mcp-stdio".
		let parsed = null;
		try {
			parsed = await res.json();
		} catch {
			/* non-JSON body counts as failure below */
		}
		results.push({
			name: "MCP tools/call transport",
			url: "/api/mcp/tools/call",
			status: res.status,
			ok: !!(res.ok && parsed && parsed.success === true),
			critical: true,
			note:
				parsed && parsed.success === true
					? "stdio bridge live (bridge.source=mcp-stdio)"
					: "bridge not returning success payloads",
		});
	} catch (err) {
		results.push({
			name: "MCP tools/call transport",
			url: "/api/mcp/tools/call",
			status: 0,
			ok: false,
			critical: true,
			note: "known fault",
			error: String(err.message || err),
		});
	}
}

// Served dashboard must exist as a file even if nobody has started the server —
// the demo can be served from anywhere, but not from a missing build.
results.push({
	name: "Served dashboard entry",
	url: "dashboard/index.html",
	status: existsSync(new URL("../dashboard/index.html", import.meta.url))
		? 200
		: 404,
	ok: existsSync(new URL("../dashboard/index.html", import.meta.url)),
	critical: true,
	note: "serve via scripts/serve-dashboard.mjs (file:// is demo-only per consensus)",
});

// --- Report: breakage list first, then the green list ---
const broken = results.filter((r) => !r.ok);
const degraded = results.filter((r) => r.ok && r.note.includes("KNOWN FAULT"));

if (wantJson) {
	console.log(JSON.stringify({ broken: broken.length, results }, null, 2));
} else {
	console.log("PREFLIGHT — tenant-zero dry run / Dec 4 demo surfaces\n");
	if (broken.length) {
		console.log(`BREAKAGE LIST (${broken.length}):`);
		for (const r of broken)
			console.log(
				`  X ${r.name} [${r.status || "down"}] ${r.url} — ${r.error || r.note}`,
			);
		console.log("");
	}
	for (const r of results.filter((x) => x.ok))
		console.log(
			`  ok ${r.name} [${r.status}] ${r.ms}ms ${degraded.includes(r) ? "(known-degraded)" : ""}`,
		);
	const live = results.filter(
		(r) => r.ok && !r.note.includes("KNOWN FAULT"),
	).length;
	console.log(
		`\n${live}/${results.length} surfaces healthy; ${broken.length} broken; ${degraded.length} known-degraded.`,
	);
	console.log(
		"Rule (consensus): no silent fallbacks — every degraded line must appear in the demo checklist.",
	);
}

process.exit(broken.length ? 1 : 0);
