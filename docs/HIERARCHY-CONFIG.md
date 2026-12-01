# Configuring a Hierarchy — UnitedCore (owner side)

The hierarchy is configured **here, in UnitedCore**, as data — not in code. AngelAgent executes it; HyperNexus governs it.

## Artifacts

| Artifact | Role |
|---|---|
| [hierarchy schema](../hierarchy/hierarchy.schema.json) | Contract every tenant hierarchy must validate against |
| [example business](../hierarchy/example-business.json) | Copy-per-client template |
| [owner dashboard](../dashboard/index.html) | Visual editor: approvers, tools, layers; exports the JSON below |

## Layer model (extends [HIERARCHY.md](HIERARCHY.md))

`owner → coordinator → role-agent → contractor-lane`. Rules enforced by construction:

1. **Observation:** a coordinator observes only its descendants (walk `coordinatorId` chains) — the same rule AngelAgent messaging enforces (`observe=true`, v0.10.0). Owner sees approvals + aggregates, never private chats.
2. **Approval gates:** every layer lists `approvalRequiredFor` (send/purchase/delete/publish) and a **named human** `approver`. Unknown/effectful tools fail closed into approvals in AngelAgent.
3. **Scoping:** `tools` is an allowlist of MCP tool names; `memoryScope` is `tenant|role|session|none`. Contractor lanes must carry `expires`.
4. **Flow rules:** each topic's visibility must be `shownToEmployees: true` before AngelAgent accepts a change (`PUT /api/flow-rules`, `notifyEmployees=true`).

## Provisioning flow (UnitedCore → AngelAgent)

1. Owner/consultant edits the hierarchy in the dashboard; export `<tenantId>-hierarchy.json`.
2. Validate against the schema (dashboard export is schema-shaped by construction).
3. AngelAgent: `POST /api/tenants` (brand/persona), seed workspace config files, register each role-agent's scoped tools via the HyperNexus MCP gateway, set `DEFAULT_FLOW_RULES` from `flowRules`.
4. Register messaging identities: each coordinator/role agent `POST /api/agents/register` with `coordinatorId` = its parent layer id, `transportId` = its HyperNexus bus id where it has one.
5. Exit check (runbook Day 7): every role logs in, sees only its scope, one read-only action traces to role + prompt version.
