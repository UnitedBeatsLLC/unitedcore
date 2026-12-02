#!/usr/bin/env node
// U3 — deterministic doc-freshness check (consensus plan: no brittle remote fetches).
// WHY: the fleet's biggest failure mode is planning from stale/mismatched docs
// (muse hub: "the fleet is planning from a shared picture that no longer matches
// reality"). This script is the mechanical floor under the Disputed-facts block:
// it proves the doc set is internally consistent — versions agree, cross-links
// resolve, key scripts exist, required submodules are initialized.
// It deliberately touches NOTHING remote: it must pass offline and never flake.

import { readFileSync, existsSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const failures = [];
const ok = (msg) => console.log("  ok  " + msg);
const bad = (msg) => { failures.push(msg); console.log("  FAIL " + msg); };

// --- 1. VERSION.md is the single source of truth and peers agree with it ---
const versionMd = readFileSync(join(ROOT, "VERSION.md"), "utf8");
const m = versionMd.match(/\*\*(\d+\.\d+\.\d+)\*\*/);
if (!m) bad("VERSION.md has no **X.Y.Z** version string");
const version = m ? m[1] : null;
if (version) {
  const changelog = readFileSync(join(ROOT, "CHANGELOG.md"), "utf8");
  // CHANGELOG must lead with the current version — catches "bumped but not logged".
  if (!changelog.includes("## " + version)) bad(`CHANGELOG.md missing entry for ${version}`);
  else ok(`VERSION.md ${version} reflected in CHANGELOG.md`);
  const handoff = join(ROOT, "HANDOFF.md");
  if (!existsSync(handoff)) bad("HANDOFF.md missing (successor agents lose the session)");
  else ok("HANDOFF.md present");
}

// --- 2. Cross-links in the core doc set must resolve (relative links only) ---
// WHY: doc rot shows up as dead "see X.md" references long before content is wrong.
const docList = ["TODO.md", "ROADMAP.md", "VISION.md", "IDEAS.md", "MEMORY.md", "DEPLOY.md", "HANDOFF.md", "docs/STATUS.md", "docs/ai/planning/CONSENSUS_PLAN.md"];
const linkRe = /\[[^\]]*\]\(([^)]+)\)/g;
for (const doc of docList) {
  const p = join(ROOT, doc);
  if (!existsSync(p)) { bad(`${doc} missing`); continue; }
  const text = readFileSync(p, "utf8");
  let n = 0;
  for (const hit of text.matchAll(linkRe)) {
    const target = hit[1].split("#")[0].trim();
    if (!target || /^(https?:|mailto:)/.test(target)) continue; // external links are humans' problem
    n++;
    const resolved = resolve(ROOT, dirname(doc), target);
    if (!existsSync(resolved)) bad(`${doc}: broken link -> ${target}`);
  }
  ok(`${doc} (${n} local links checked)`);
}

// --- 3. Scripts the docs promise must actually exist ---
for (const s of ["scripts/serve-dashboard.mjs", "scripts/check-doc-freshness.mjs", "scripts/archive-merged-branches.mjs"]) {
  if (existsSync(join(ROOT, s))) ok(s + " present");
  else bad(s + " missing (docs reference it)");
}

// --- 4. Required submodules initialized at their pinned commits ---
// WHY: "green locally" has masked uninitialized submodules before (fresh-clone contract).
try {
  const out = execSync("git submodule status", { cwd: ROOT, encoding: "utf8" });
  for (const line of out.trim().split("\n")) {
    const [, , name] = line.match(/^([-+ U])([0-9a-f]+) (\S+)/) || [];
    const flag = line[0];
    if (flag === "-") bad(`submodule uninitialized: ${line.trim()}`);
    else if (flag === "+") bad(`submodule diverges from pinned commit: ${line.trim()}`);
    else if (name) ok(`submodule pinned: ${name}`);
  }
} catch (e) {
  bad("could not read git submodule status: " + e.message.split("\n")[0]);
}

console.log(failures.length ? `\nFAIL (${failures.length} problem(s))` : "\nOK — doc set is internally consistent");
process.exit(failures.length ? 1 : 0);
