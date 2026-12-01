# ShiftBeat — Pilot Master Service Agreement (Template)

> **STATUS: TEMPLATE — NOT for external use.** Robert must review/approve this before it is sent to any prospect. Placeholders in `{{BRACES}}`. Does not constitute legal advice; have counsel review before first signature.

---

## Parties

- **Provider:** United Beats LLC (Michigan Entity #900307241) — "United Beats" / "we"
- **Client:** {{CLIENT LEGAL NAME}} — "Client" / "you"

**Effective date:** {{DATE}}

## 1. What we deliver (scope)

United Beats will design, provision, and operate an **agentic hierarchy** for the Client on the AngelAgent platform (running on the HyperNexus engine), branded for the Client and using the Client's choice of model provider. The pilot scope is **one** named workflow:

- **Pilot workflow:** {{ONE NAMED WORKFLOW, e.g. "lead intake → qualification → follow-up → appointment booking for {{TEAM}}"}}
- **Roles provisioned:** {{ROLE LIST, e.g. intake, follow-up, scheduling, reporting}}
- **Integrations:** {{e.g. county records, email, calendar, CRM}}
- **Approval gates:** send / purchase / delete-class actions require a **named human approver** before anything external happens.

## 2. Delivery timeline ("live in 14 days")

| Phase | Days | Output |
|---|---|---|
| Consult | Day 0 | Workflow audit, hierarchy map, fixed quote (already performed / $150) |
| Setup | Days 1–7 | Tenant provisioned, roles + scopes configured, integrations connected |
| Shadow Week | Days 8–12 | Agents work supervised; Client staff review **every** action; nothing external without approval |
| Live | Days 13–14 | Gates tuned, go-live, handover + staff training |

The 14-day clock starts **when the Client has provided the agreed access and inputs** (see onboarding runbook §2), not on signature.

## 3. Fees & payment

- **Setup:** {{$500 / $950 / $1,900}} (per approved tier, by scope)
- **Recurring:** {{$59 / $99}} per seat / month, {{N}} seats
- **Payment rail:** ACH / Zelle / wire / check to United Beats LLC. *(Stripe payouts pending Mercury access — do not promise card settlement until confirmed.)*
- **Invoicing:** setup invoiced on signature; recurring invoiced monthly in advance.
- **Pilot discount / terms:** {{ANY 60-DAY PILOT TERMS — Robert's call}}

> ⚠️ The Executive-tier and "$5,000 multi-site" pricing conflict is **unresolved** (Robert/Lum). Do not quote either until settled.

## 4. Term & termination

- **Term:** {{60-day pilot / month-to-month}} from go-live.
- **Either party** may terminate with {{14}} days' written notice.
- **Effect of termination:** we provide a {{7}}-day export window (client data, L2 memory, audit logs); United Beats retains no Client data after export + confirmation, except as required by law.

## 5. Data, confidentiality & isolation

- **Tenant isolation:** Client runs in a dedicated tenant/workspace; no cross-tenant memory or credentials.
- **Credentials:** Client credentials live in deployment secret stores only — never in a repository, never shared across roles.
- **Confidentiality:** both parties hold the other's non-public information confidential; United Beats may use anonymized aggregate metrics (never Client data) for product improvement.

## 6. Intellectual property

- **Client data & prompts:** remain the Client's.
- **Platform (AngelAgent / HyperNexus):** remains United Beats LLC's (open-core components under their own licenses — AGPL-3.0 for the HyperNexus engine).
- **Deliverables produced for the pilot workflow:** assigned to the Client on full payment.

## 7. Human-in-the-loop (core of the offer)

- Nothing external (send / purchase / delete) happens without a **named human's** approval.
- Every agent action is logged and traceable to a role, a prompt version, and an approver.
- The Client may pause, redirect, or roll back any agent at any time.

## 8. Warranties & limitations

- We warrant the pilot will be performed in a professional, workmanlike manner.
- **No uptime SLA in pilot** ({{production SLA available post-pilot}}).
- **No indirect / consequential damages**; each party's aggregate liability is capped at **fees paid in the prior 3 months**.
- **Model-agnostic disclaimer:** the Client selects its model provider; United Beats sells the platform and the outcome, never a third-party model name.

## 9. Signatures

| United Beats LLC | {{CLIENT}} |
|---|---|
| Robert Matthew Pelloni / Lumbros Kourlos, Managing Member | {{SIGNER NAME}}, {{TITLE}} |
| Signature: ______________  Date: ______ | Signature: ______________  Date: ______ |

---

*Attachments: (1) Onboarding runbook, (2) Role/scope sheet, (3) Approval-gate defaults.*
