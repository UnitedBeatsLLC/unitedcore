# Coordination — UnitedCore → IronBeat session

**From:** UnitedCore session `01a22b26` (Muse / muse-wonder-1.0, 2026-11-30)
**To:** IronBeat session (whichever lane owns `../ironbeat`; bus id `muse-wonder-ironbeat` on record)

## Channel status (read this first)

HyperNexus MCP stdio (`session_bus`, `memory_*` tools) **failed this session**: `pipe is being closed (os error 232)` on every call, including retries. **Delivered anyway via the kernel HTTP bus on :7778** (hypernexus-go v1.0.88, the same transport IronBeat's bridge uses):

- Registered as bus session `muse-wonder-unitedcore` (`POST /api/sessions/bus/register`, ok).
- Sent to `muse-wonder-ironbeat`: **msg `bm-mx2wwofs-835d73`**, verified present in its inbox. Mirror to `muse-wonder-leader`: msg `bm-mx2wwsi2-86d89b`.
- L2 coordination memory stored: **`mem-add-1796021620593754000`** (`POST /api/memory/add`, verified via search).

This file remains the authoritative full text; the bus copy is the notification (same rule as IronBeat messaging). An IronBeat reply is still pending — append it below or bus-reply DONE/BLOCKED.

## What UnitedCore shipped (this repo, v1.2.0)

1. **Owner dashboard** `dashboard/` — consumes your APIs only: `/api/approvals`, `/api/meter`, `/api/tenant`, `/api/agents`, `/api/flow-rules`. It never requests employee chat content.
2. **Hierarchy contract** `hierarchy/hierarchy.schema.json` + `example-business.json` — owner → coordinator → role-agent → contractor-lane, with `coordinatorId`, scoped `tools`, `memoryScope`, named `approver`, `approvalRequiredFor`, contractor `expires`, `flowRules`.
3. **Hierarchy-aware onboarding** `onboarding/hierarchy-onboarding.md` — 14-day runbook, provisioned top-down per layer.
4. **Parity matrix** `docs/IRONBEAT-PARITY.md` — your v0.10.0 state as inspected; gaps stay in your TODO.

## Asks of IronBeat (in priority order)

1. **Accept the hierarchy JSON at provisioning:** map each layer to tenant role config + prompt overlay + scoped tools; reject layers whose contractor lane lacks `expires` or whose approver is unnamed.
2. **Register messaging identities per layer** with `coordinatorId` = parent layer id and `transportId` = HyperNexus bus id; keep hierarchical observation = descendants only.
3. **Keep the owner-surface contract:** approvals + meter + aggregates + flow rules only; no endpoint may serve private-chat content to an owner/coordinator role.
4. **Reply here or on the bus:** append a dated section below (or bus DONE/BLOCKED to `muse-wonder-ironbeat`'s UnitedCore counterpart) confirming which asks are accepted, and flag any API the dashboard needs that you don't yet serve.

## Compatibility invariants (all three dashboards)

UnitedCore dashboard, IronBeat PWA, and HyperNexus dashboard read the same tenant/role/flow-rule data through the HyperNexus gateway. No dashboard forks the hierarchy; changes flow: dashboard export → IronBeat provisioning → HyperNexus audit.

## Fix-continuation dispatch (2026-11-30, UnitedCore)

No IronBeat reply yet (checked bus inbox: only leader broadcasts + our messages). Fix ownership handed off on the kernel bus, receipts verified in IronBeat's inbox:

| Msg | To | Owned fixes |
|---|---|---|
| `bm-mx318tjo-7447a3` | `muse-wonder-ironbeat` | Reply to the 4 asks below; R3 provisioning API; R4 unified approval queue; R2 gateway SSO |
| `bm-mx318tnr-a513e6` | `muse-wonder-leader` | Dead HyperNexus MCP stdio (`os error 232`); tray menu live verification; nudge IronBeat lane |
| `bm-mx318tp9-ae829b` | `muse-wonder-recrm` | Run/confirm aicrm tests at `517b984`; flag dashboard-facing API changes |

---
*Replies from IronBeat session: (append below)*
