# Hierarchy-Aware Onboarding — UnitedCore

Extends [pilot-onboarding-runbook.md](pilot-onboarding-runbook.md): same 14-day clock, but every step is driven by the client's hierarchy config ([HIERARCHY-CONFIG.md](../docs/HIERARCHY-CONFIG.md)). Do not onboard a flat user list — onboard the org chart.

## 0. Before the clock (signature → Day 0)

- [ ] Signed MSA + pilot owner named **per layer**: business owner, coordinator/manager, one named approver per role-agent (no shared approvers for send/purchase/delete).
- [ ] Org-chart intake: seats, reporting lines, contractor lanes with expiry dates, systems each role touches.

## 1. Day 0 — Consult: draw the hierarchy

- [ ] Map the org chart into `hierarchy/<tenant>-hierarchy.json` in the [owner dashboard](../dashboard/index.html): owner → coordinator(s) → role agents → contractor lanes.
- [ ] For each role agent: scoped MCP tools (least privilege), memory scope, approval classes, named approver.
- [ ] Set flow rules with staff present (private chats employee-only; approvals owner-visible; usage owner-aggregate) — AngelAgent rejects un-shown changes later.
- [ ] Write the acceptance test against **one role's** end-to-end workflow.

## 2. Days 1–7 — Setup: provision per layer, top-down

- [ ] Tenant + brand in AngelAgent; prompt stack platform → tenant persona → workspace → **role overlay per layer**.
- [ ] Owner first: dashboard login, approval queue, aggregates. Then coordinator (descendant observation only). Then each role agent (sees only its tools/memory). Contractor lanes last, with `expires` set.
- [ ] Messaging identities registered per layer (`coordinatorId` = parent); coordinator-main channel created; HyperNexus bus `transportId` linked where the agent has a kernel session.
- [ ] **Exit check:** each layer logs in and sees exactly its scope; coordinator cannot open a non-descendant channel; owner cannot open a private chat.

## 3. Days 8–12 — Shadow Week: per-role tuning

- [ ] Agents act in shadow mode; **the named approver for that role** approves/denies daily (not a generic admin).
- [ ] Tune per role: over-scoped tools removed, missing tools added via approval, gates narrowed.
- [ ] Leave the client their Shadow Week leave-behind: `docs/SHADOW_WEEK_LEAVE_BEHIND.md` (printable `docs/assets/shadow-week-leave-behind.html`), filled in per role with its approver and gate summary.
- [ ] **Exit check:** workflow passes end-to-end, 100% of external actions approved by the correct role approver, zero unapproved sends.

## 4. Days 13–14 — Go-live & handover

- [ ] Gates narrowed to irreversible actions only; acceptance test demonstrated to the business owner on the owner dashboard.
- [ ] Training by layer: owner (dashboard/approvals), coordinator (observation + escalation), staff (AngelAgent employee app/PWA), contractors (assigned tasks only).
- [ ] Post-live: seat/role changes follow request → owner approval → re-export hierarchy JSON → re-provision. Offboarding per runbook §8, including per-layer memory/audit export.
