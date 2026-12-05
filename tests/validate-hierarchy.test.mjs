// Committed tests for scripts/validate-hierarchy.mjs (node --test tests/)
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = mkdtempSync(join(tmpdir(), "uc-hier-"));
const base = {
	tenantId: "acme",
	layers: [
		{ id: "owner", kind: "owner", name: "Owner" },
		{
			id: "coord",
			kind: "coordinator",
			name: "Coord",
			coordinatorId: "owner",
			tools: ["tasks"],
			approver: "Ada Owner",
			approvalRequiredFor: ["send"],
		},
		{
			id: "intake",
			kind: "role-agent",
			name: "Intake",
			coordinatorId: "coord",
			tools: ["aicrm.list_contacts"],
			approver: "Max Manager",
			approvalRequiredFor: ["send"],
		},
	],
	flowRules: [{ topic: "approvals", shownToEmployees: true }],
};
const run = (obj) => {
	const f = join(dir, "h.json");
	writeFileSync(f, JSON.stringify(obj));
	try {
		execFileSync("node", ["scripts/validate-hierarchy.mjs", f], {
			stdio: "pipe",
		});
		return 0;
	} catch (e) {
		return e.status;
	}
};

test("valid filled hierarchy passes", () => assert.equal(run(base), 0));
test("placeholder approver fails", () =>
	assert.equal(
		run({
			...base,
			layers: base.layers.map((l) =>
				l.id === "intake" ? { ...l, approver: "{{MANAGER}}" } : l,
			),
		}),
		1,
	));
test("contractor lane without expiry fails", () =>
	assert.equal(
		run({
			...base,
			layers: [
				...base.layers,
				{
					id: "c1",
					kind: "contractor-lane",
					name: "C",
					coordinatorId: "coord",
					tools: ["tasks"],
					approver: "Max Manager",
					approvalRequiredFor: ["send"],
				},
			],
		}),
		1,
	));
test("dangling coordinatorId fails", () =>
	assert.equal(
		run({
			...base,
			layers: base.layers.map((l) =>
				l.id === "intake" ? { ...l, coordinatorId: "ghost" } : l,
			),
		}),
		1,
	));
test("unshown flow rule fails", () =>
	assert.equal(
		run({ ...base, flowRules: [{ topic: "x", shownToEmployees: false }] }),
		1,
	));

// The Dec-4 demo seed is loaded live in front of prospects (Dan Kennedy
// showcase) — a broken seed means a broken demo means a lost sale. Guard it.
test("demo seed (Summit Realty) validates", () => {
	execFileSync(
		"node",
		["scripts/validate-hierarchy.mjs", "hierarchy/demo-summit-realty.json"],
		{ stdio: "pipe" },
	);
});
