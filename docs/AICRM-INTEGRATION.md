# aicrm Integration — Owner Console for the Agentic Hierarchy

**Submodule:** `coreconsole/` → [UnitedBeatsLLC/coreconsole](https://github.com/UnitedBeatsLLC/coreconsole) (repo renamed from RealEstateCRMLLC/aicrm; the app still ships as "aicrm") — current pin `coreconsole @ 75e857e` (v0.13.1), Next.js 15 on port 3007. Init: `git submodule update --init coreconsole`. Edit the app in its own repo; bump the pin here (AngelAgent rule applies to every submodule).

## Why aicrm is here

AngelAgent's own architecture draws the surface line: the AngelAgent PWA is the *employee front door*; the *owner's console* is aicrm (pipeline, approval queue, audit, vault). UnitedCore is the service that sells/configures that console, so aicrm is a UnitedCore submodule and its functions are integrated into the [owner dashboard](../dashboard/index.html), not rebuilt there.

## Surface map (who sees what)

| Surface | Owner | Coordinator | Employee | Contractor |
|---|---|---|---|---|
| UnitedCore dashboard (this repo) | hierarchy, onboarding, approvals, aggregates | — | — | — |
| aicrm (:3007) | pipeline, contacts, properties, tasks, workflows, vault/secrets, team | team-scoped pipeline | own tasks/contacts | assigned tasks only |
| AngelAgent PWA | — | descendant observation | chat, tasks, approvals for own role | assigned tasks |
| Privacy invariant (all surfaces) | **no employee private-chat content, ever** — aicrm gets approvals/pipeline/audit, not chats |

## Agentic interface functions (aicrm ↔ AngelAgent ↔ HyperNexus)

| Function | Wiring |
|---|---|
| CRM tools for role agents | aicrm `POST /api/mcp` tools (`list_contacts`, `get_contact`, `create_contact`, `update_lead_stage`, `list_properties`, `create_task`, `list_tasks`, `summarize_brokerage`, `search_contacts`, `log_activity`) are allowlisted per role in [hierarchy config](../hierarchy/example-business.json) as `aicrm.*` tools, routed via the HyperNexus MCP gateway. Effectful ones (`update_lead_stage`, `create_task`, sends) fail closed into AngelAgent approvals with the role's named approver. |
| Pipeline in the owner dashboard | Dashboard **CRM Pipeline (aicrm)** view: opens aicrm and loads `GET /api/pipelines/board` when logged in; login-gating is aicrm's, by design. |
| Hierarchy mapping | aicrm Agent → UnitedCore `role-agent`; aicrm Team → `coordinator`; aicrm Brokerage → `owner`/tenant. `/api/team`, `/api/pipelines`, `/api/workflows` mirror the hierarchy; onboarding ([hierarchy-onboarding.md](../onboarding/hierarchy-onboarding.md)) provisions them in that order. |
| Approvals | AngelAgent approval intents (send/purchase/delete class) surface in the UnitedCore dashboard **Approvals** view and as aicrm tasks/workflows (`create_task`, workflow notify actions) — one queue, two renderings, same audit trail. |
| Memory/kernel | Both sides already speak to the HyperNexus kernel on :7778: aicrm via `/api/hypernexus/kernel/*` (memory, chat, tools, swarm), AngelAgent via its kernel client and Ed25519 messaging registry. Shared L2 memory stays tenant+role scoped. |
| Vault/secrets | aicrm `/api/vault` + `/api/secrets` hold owner-side credentials; AngelAgent connectors reference vault names only (`credentialsRef`) — secrets never enter either repo or any agent context. |

## Run together (local)

```powershell
npm --prefix aicrm install; npm --prefix aicrm run dev   # aicrm :3007 (copy aicrm/.env.example -> .env first)
npm --prefix ..\AngelAgent\backend start                    # AngelAgent :4173 (sibling checkout)
# UnitedCore dashboard: open dashboard/index.html, Connect (AngelAgent), then CRM Pipeline -> Load pipeline
```

## Open items (aicrm-repo or Robert-gated, not duplicated here)

aicrm has no documented production deployment; live AI/SMS/email/social chains need `.env` keys. Dashboard↔aicrm SSO (one owner login) is the next integration step — today each surface logs in separately.
