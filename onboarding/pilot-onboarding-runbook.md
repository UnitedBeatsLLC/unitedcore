# ShiftBeat — Pilot Onboarding Runbook

> **"Live in 14 days" — how the pilot actually gets from signature to go-live.**
> Companion to `docs/SERVICE.md` (offer shape) and `agreements/pilot-msa.md` (contract). Run in order; the 14-day clock starts at §2 completion, not at signature.

---

## 1. Pre-kickoff (before the clock starts)

- [ ] **Signed MSA** in hand (`agreements/pilot-msa.md`, Robert-approved).
- [ ] **Payment rail confirmed**: ACH/Zelle/wire/check to United Beats LLC; setup invoice sent. *(Do not promise Stripe/card settlement until Mercury access is cleared.)*
- [ ] **Pilot owner named** on both sides: one United Beats delivery owner + one named Client owner who holds approval authority.
- [ ] **Scope locked**: one workflow, one team, one acceptance test (write it down in §6 now).
- [ ] **Access checklist** from the Client: {{email/calendar/CRM/county records creds, seat list, brand assets, model-provider choice}}.

## 2. Day 0 — Consult (clock start)

- [ ] Workflow audit + hierarchy map (roles, scopes, approval points).
- [ ] Fixed quote issued from the approved tier sheet.
- [ ] **Collect all access/inputs**; record in the pilot log. *The 14-day clock starts the moment the Client has handed over the agreed access and inputs.*

## 3. Days 1–7 — Setup

- [ ] Provision tenant on AngelAgent (brand, domain, persona, RBAC).
- [ ] Configure roles + role-scoped tool sets via the HyperNexus MCP gateway.
- [ ] Wire integrations; verify each with a read-only smoke test.
- [ ] Set approval-gate defaults (send / purchase / delete → named approver).
- [ ] Seeded memory + prompt stack (platform → persona → role → session).

**Exit check (Day 7):** every role logs in, sees only its scope, and a read-only test action traces to the correct role + prompt version.

## 4. Days 8–12 — Shadow Week (supervised)

- [ ] Agents run the workflow **in shadow/leave-behind mode** — every external action requires approval.
- [ ] Client staff review **every** action daily; the owner approves/denies in the app or on phone.
- [ ] Log discrepancies, false positives, and over-scoped tools; tune gates daily.
- [ ] **Exit check (Day 12):** the workflow runs end-to-end with the owner approving 100% of external actions, zero unapproved sends.

## 5. Days 13–14 — Go-live & handover

- [ ] Tune gates from Shadow Week data (narrow to only the irreversible actions).
- [ ] Go live; run one real end-to-end workflow under observation.
- [ ] Handover: staff training (phone + web), approval flow demo, support contacts.
- [ ] **Acceptance test** (from §6) demonstrated and signed by the Client owner.

## 6. Acceptance test (fill in at kickoff)

```
Workflow: {{ONE NAMED WORKFLOW}}
Inputs:   {{...}}
Pass:     {{observable success, e.g. "lead → qualified → appointment booked, owner approved each send"}}
Owner:    {{CLIENT OWNER NAME}}
```

## 7. Post-live (ongoing operation)

- [ ] Weekly workflow tuning call (first 4 weeks).
- [ ] Audit log review cadence: {{weekly}}.
- [ ] Seat changes / role changes / new integrations: request → Robert approval → provision.

## 8. Rollback & offboarding

- **Pause:** any agent can be paused immediately by the Client owner.
- **Rollback:** any agent action can be rolled back (see `docs/HIERARCHY.md` intervention non-negotiables).
- **Offboarding:** per MSA §4 — {{7}}-day export window (client data, L2 memory, audit logs), then confirmed deletion.

---

*Keep this runbook updated after every pilot; it is the repeatable-delivery asset (ShiftBeat P3).*
