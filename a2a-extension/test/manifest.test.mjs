// K6 client side (consensus failure modes 5 & 6): the extension's own manifest
// must stay least-privilege FOREVER — host permissions are a security surface,
// and "we'll trim later" never happens. This test is the enforcement: a PR that
// widens permissions fails CI loudly. (Consensus: per-adapter least-privilege
// host permissions — NEVER <all_urls>.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const loadModule = createRequire(import.meta.url);
const manifest = loadModule("../manifest.json"); // require parses JSON natively
const delivery = loadModule("../a2a-delivery.js");

test("manifest grants the minimum: storage only, no broad permissions", () => {
	assert.deepEqual(manifest.permissions, ["storage"], "permissions must stay exactly [storage]");
	assert.ok(!manifest.permissions.includes("tabs"), "tabs permission is not needed — do not add it");
	assert.ok(!manifest.permissions.includes("scripting"), "scripting would allow arbitrary injection — not ours");
});

test("host permissions are exact-listed and never <all_urls>", () => {
	const hosts = manifest.host_permissions;
	assert.ok(Array.isArray(hosts) && hosts.length > 0);
	for (const h of hosts) {
		assert.notEqual(h, "<all_urls>", "<all_urls> is forbidden by consensus");
		assert.notEqual(h, "*://*/*", "wildcard hosts are forbidden by consensus");
	}
	// The exact allowlist (loopback bus + the one supported surface).
	assert.deepEqual([...hosts].sort(), [
		"http://localhost:4173/*",
		"http://localhost:7778/*",
		"https://muse.ai/*",
	].sort());
});

test("content scripts run only on the supported surface", () => {
	for (const cs of manifest.content_scripts || []) {
		for (const m of cs.matches) {
			assert.equal(m, "https://muse.ai/*", "content script matches must stay on the declared surface");
		}
	}
});

test("wake race: delivery log and states work before/without any browser APIs", () => {
	// Failure mode 6 demands wake races FAIL CLOSED: the pure modules must not
	// depend on browser state existing. If they can run cold in Node, the worker
	// can enforce "not ready => reject" without corrupting anything.
	const log = delivery.createLog(2);
	log.advance("cold-start", "received");
	log.advance("cold-start", "executed");
	assert.equal(log.get("cold-start").state, "executed");
});

// The status surface must stay wired: the manifest promises a popup, so the
// files have to exist and the formatter must stay pure (master directive §5 —
// every feature wired to the frontend, enforced in CI).
test("status popup is wired and its formatter is pure", () => {
	const path = loadModule("node:path");
	const dir = path.dirname(loadModule.resolve("../manifest.json"));
	assert.equal(manifest.action && manifest.action.default_popup, "popup.html", "manifest must declare the status popup");
	for (const f of ["popup.html", "popup.js"]) {
		loadModule.resolve("../" + f); // throws if the promised file is missing
	}
	const { formatStatus } = loadModule("../popup.js");
	const view = formatStatus({ status: "ready", queue: 2, delivery: [{ id: "abc", state: "delivered", note: "ok" }] });
	assert.equal(view.statusClass, "ok");
	assert.equal(view.queue, 2);
	assert.equal(view.delivery[0].id, "abc");
	// Unknown statuses degrade to a warning class, never to "healthy".
	assert.equal(formatStatus({ status: "weird" }).statusClass, "warn");
	assert.equal(formatStatus({}).status, "unknown");
});
