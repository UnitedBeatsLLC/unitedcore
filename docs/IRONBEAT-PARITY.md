# IronBeat ↔ muse.ai / Muse App — Feature Parity & Stack Choices

Goal: IronBeat (agentic platform, in its own repo) is capable of everything muse.ai and the Muse app are capable of, model-agnostic and whitelabel. UnitedCore owns the service side (offer, hierarchy config, onboarding, owner dashboard); IronBeat owns the platform; HyperNexus is the governance engine. Status below is IronBeat **v0.21.0 as inspected 2026-11-30** (submodule pin `ece331a` in this repo; v0.19 SSO, v0.20 Postgres/pgvector live, v0.21 Cloud Hypervisor sandbox driver — boot gated only on WSL kvm-group permission, 49 tests) — not aspirational.

## Parity matrix

| Capability (muse.ai / Muse app) | Best-chosen library / SDK / API | IronBeat today | Owner |
|---|---|---|---|
| Threads + side chats, streaming | TormentNexus Go kernel `/v1/messages` SSE; Node tenant API | Done: sessions, `parentId` side chats, SSE + streaming tool loop | IronBeat |
| Autonomous tool-calling agent loop | Kernel MCP (`/api/mcp/tools/call`), fail-closed approvals | Done: checkpointed loop, resume on approval | IronBeat |
| Per-user VM workspace (shell/files/browser) | Cloud Hypervisor full VM (locked); workspace dev driver interim | Contract + dev driver; full-VM hypervisor needs Linux/KVM host | IronBeat |
| Scheduled tasks, heartbeat, objectives | Kernel scheduler + Node heartbeat tick | Done: durable runner, objective workers | IronBeat |
| Config files + layered system prompt | Workspace files (AGENTS/SOUL/…-style), prompt stack | Done: seeded per tenant, `/api/workspace`, layer order verified | IronBeat |
| Connectors (external tools in/out) | MCP client/server, OAuth, vault `credentialsRef` only | Done: registry, secret fields rejected 400, probe | IronBeat/HyperNexus |
| Memory L1/L2, search | Postgres+pgvector (prod lock); 384-dim local embedder interim | Hybrid search done; pgvector is a deployment swap (no Postgres on this host) | IronBeat |
| Multi-model routing / council | LiteLLM (Bifrost as Go-embed candidate) | LiteLLM sidecar live-verified; council = kernel option, not yet reconciled UI | IronBeat |
| Approvals pushed to clients | REST approvals + Web Push | Done: REST + Web Push (v0.11.0, decrypt round-trip proven); owner decides from the UnitedCore dashboard queue too | IronBeat/UnitedCore |
| Phone app | PWA first; native wrapper under client's own store account (Apple 4.3) | PWA done | IronBeat |
| Secure agent↔agent messaging | Ed25519 signed envelopes, registry/discovery, HyperNexus bus bridge | Done v0.10.0, live-verified incl. bus inbox | IronBeat/HyperNexus |
| Hierarchical observation | `coordinatorId` chains, `observe=true` | Done: descendants only; DMs never observable | IronBeat |
| Owner console (approvals, aggregates, audit, vault) | aicrm (submodule, :3007) + this dashboard consuming IronBeat `/api/approvals /api/meter /api/flow-rules /api/agents` | **Done:** aicrm integrated per [AICRM-INTEGRATION.md](AICRM-INTEGRATION.md); dashboard CRM Pipeline view + scoped `aicrm.*` MCP tools in the hierarchy | **UnitedCore/aicrm** |
| Hierarchy structuring + onboarding | Schema + dashboard editor + 14-day runbook | **Done here:** `hierarchy/`, `onboarding/hierarchy-onboarding.md` | **UnitedCore** |

## Placement rule

- **IronBeat:** anything an employee/agent touches — chat, tools, VM, memory, messaging, PWA.
- **UnitedCore:** anything the business buys/configures — hierarchy, onboarding, owner dashboard, pricing, agreements.
- **HyperNexus:** tenancy/auth/audit gateway, L2 memory, MCP gateway, session bus (transport; signed envelopes are the trust layer).
- Dashboards stay compatible: UnitedCore dashboard, IronBeat PWA, and HyperNexus dashboard all read the same tenant/role/flow-rule data through the gateway; none forks the hierarchy.

## Open gaps (honest)

Full-VM hypervisor driver (needs a Linux/KVM host), multi-model council reconciliation UI, hosting decision — IronBeat-repo items, Robert/hosting-gated; tracked in `../ironbeat/TODO.md`, not duplicated here. (Web Push closed v0.11.0; Postgres/pgvector memory closed v0.20.0 — Postgres 18 was on this host all along, dev cluster on :55433.)
