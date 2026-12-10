#!/usr/bin/env node
// U4 — pin hygiene: documented submodule pins must match the real gitlinks.
// WHY: U3 (check-doc-freshness) proves the gitlinks are internally consistent,
// but the DOCS can still lie — a lane advances a pin and the parity/deploy docs
// keep citing the old SHA ("briefs an hour apart disagree" — the fleet's
// documented failure mode). This closes that gap mechanically: any `NAME @ SHA`
// pin written in a current-state doc must match the live gitlink (prefix match,
// since docs may shorten SHAs).
// Scope is deliberately narrow: current-state docs only (history files like
// HANDOFF.md/CHANGELOG.md cite old pins on purpose and would false-positive).
// TODO.md is mixed — open lines are current state, closed ones are history —
// so resolved/struck lines are dropped before matching.
// USAGE: node scripts/pin-hygiene.mjs   (exit 1 on drift)

import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
// Current-state docs where a pin claim must be true right now.
const DOCS = [
	"DEPLOY.md",
	"docs/ANGELAGENT-PARITY.md",
	"docs/STATUS.md",
	"docs/AICRM-INTEGRATION.md",
	"TODO.md",
	"README.md",
];

// --- 1. Committed gitlinks (name -> full SHA) ---
// The PIN is what the parent's committed tree records — what a fresh clone gets.
// (Checkout drift, where a lane moved the submodule ahead of the pin, is U3's
// job to flag; here we answer "do the docs match the actual pin?".)
const gitlinks = {};
try {
	const out = execSync("git ls-tree HEAD", { cwd: ROOT, encoding: "utf8" });
	for (const line of out.trim().split("\n")) {
		const m = line.match(/^160000 commit ([0-9a-f]{40})\s+(\S+)/);
		if (m) gitlinks[m[2].split("/").pop()] = m[1];
	}
} catch (e) {
	console.error("could not read git ls-tree HEAD: " + e.message.split("\n")[0]);
	process.exit(2);
}

// --- 2. Documented pins: `NAME @ SHA` in backticks or prose ---
const pinRe = /([A-Za-z][\w.-]*)\s*@\s*`?([0-9a-f]{7,40})`?/g;
const failures = [];
let checked = 0;

for (const doc of DOCS) {
	const p = join(ROOT, doc);
	if (!existsSync(p)) continue; // README may not exist; others are guarded by U3
	let text = readFileSync(p, "utf8");
	if (doc === "TODO.md") {
		// Resolved checkboxes and struck-through lines are history, not claims.
		text = text
			.split("\n")
			.filter((l) => !/^\s*- \[x\]/.test(l) && !l.includes("~~"))
			.join("\n");
	}
	for (const hit of text.matchAll(pinRe)) {
		const [, name, sha] = hit;
		const gitlink = gitlinks[name];
		if (!gitlink) continue; // mentions of non-submodule things (versions etc.)
		checked++;
		if (!gitlink.startsWith(sha)) {
			failures.push(
				`${doc}: pin drift — says "${name} @ ${sha}" but gitlink is ${gitlink.slice(0, 12)}`,
			);
		} else {
			console.log(`  ok  ${doc}: ${name} @ ${sha} matches gitlink`);
		}
	}
}

if (failures.length) {
	console.log("");
	for (const f of failures) console.log("  FAIL " + f);
	console.log(
		`\nFAIL — ${failures.length} stale pin claim(s). Update the docs when the pin moves.`,
	);
	process.exit(1);
}
console.log(
	`\nOK — ${checked} documented pin claim(s) match the live gitlinks`,
);
