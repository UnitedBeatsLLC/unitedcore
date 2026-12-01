#!/usr/bin/env node
// Validate a UnitedCore hierarchy config before AngelAgent provisioning.
// Rules are the provisioning contract in docs/HIERARCHY-CONFIG.md, enforced
// here (client-side) and requested server-side as AngelAgent R3. Fail closed:
// any error exits 1 so a bad config can never be exported/provisioned silently.
// Usage: node scripts/validate-hierarchy.mjs [file]   (default hierarchy/example-business.json)
import { readFileSync } from "node:fs";

const file = process.argv[2] || "hierarchy/example-business.json";
const errors = [];
let h;
try { h = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(`FAIL ${file}: ${e.message}`); process.exit(1); }

if (!h.tenantId || !/^[a-z0-9-]+$/.test(h.tenantId)) errors.push("tenantId missing or not [a-z0-9-]");
if (!Array.isArray(h.layers) || h.layers.length < 3) errors.push("layers must list at least owner, coordinator, and one role-agent");

const ids = new Set();
for (const l of h.layers || []) {
  if (!l.id || ids.has(l.id)) errors.push(`layer id missing/duplicate: ${l.id || "?"}`);
  ids.add(l.id);
  if (!["owner", "coordinator", "role-agent", "contractor-lane"].includes(l.kind)) errors.push(`${l.id}: unknown kind ${l.kind}`);
  if (l.kind !== "owner") {
    if (!l.coordinatorId) errors.push(`${l.id}: coordinatorId (parent layer) required`);
    if (!l.approver || /^\{\{/.test(l.approver)) errors.push(`${l.id}: approver must be a named human (not a placeholder)`);
    if (!Array.isArray(l.tools) || !l.tools.length) errors.push(`${l.id}: tools allowlist must not be empty`);
    if (!Array.isArray(l.approvalRequiredFor) || !l.approvalRequiredFor.length) errors.push(`${l.id}: approvalRequiredFor must list at least one gated action`);
  }
  if (l.kind === "contractor-lane" && !l.expires) errors.push(`${l.id}: contractor lanes must carry an expires date`);
  if (l.coordinatorId && l.coordinatorId === l.id) errors.push(`${l.id}: coordinatorId must not be itself`);
}
for (const l of h.layers || []) if (l.coordinatorId && !ids.has(l.coordinatorId)) errors.push(`${l.id}: coordinatorId '${l.coordinatorId}' is not a layer`);
if (!(h.layers || []).some(l => l.kind === "owner")) errors.push("no owner layer");
if (!(h.layers || []).some(l => l.kind === "coordinator")) errors.push("no coordinator layer");
for (const r of h.flowRules || []) if (r.shownToEmployees !== true) errors.push(`flowRule ${r.topic}: shownToEmployees must be true before AngelAgent accepts it`);

if (errors.length) { console.error(`FAIL ${file}:\n- ${errors.join("\n- ")}`); process.exit(1); }
console.log(`OK ${file}: ${h.layers.length} layers, ${h.flowRules?.length || 0} flow rules`);
