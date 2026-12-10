# AngelAgent ↔ muse.ai / Muse App — Feature Parity & Stack Choices

Goal: AngelAgent (agentic platform, in its own repo) is capable of everything muse.ai and the Muse app are capable of, model-agnostic and whitelabel. UnitedCore owns the service side (offer, hierarchy config, onboarding, owner dashboard); AngelAgent owns the platform; HyperNexus is the governance engine. Status below is AngelAgent **v0.26.0 as inspected 2026-11-30** (submodule pin `f20b650` in this repo; v0.25 multi-VM, v0.26 snapshot rollback/restore through the API — `ROLLBACK_PROOF_OK`, 51 tests) — not aspirational.

## Parity matrix

| Capability (muse.ai / Muse app) | Best-chosen library / SDK / API | AngelAgent today | Owner |
|---|---|---|---|
| Threads + side chats, streaming | TormentNexus Go kernel `/v1/messages` SSE; Node tenant API | Done: sessions, `parentId` side chats, SSE + streaming tool loop | AngelAgent |
| Autonomous tool-calling agent loop | Kernel MCP (`/api/mcp/tools/call`), fail-closed approvals | Done: checkpointed loop, resume on approval | AngelAgent |
| Per-user VM workspace (shell/files/browser) | Cloud Hypervisor full VM (locked); workspace dev driver interim | Contract + dev driver; full-VM hypervisor needs Linux/KVM host | AngelAgent |
| Scheduled tasks, heartbeat, objectives | Kernel scheduler + Node heartbeat tick | Done: durable runner, objective workers | AngelAgent |
| Config files + layered system prompt | Workspace files (AGENTS/SOUL/…-style), prompt stack | Done: seeded per tenant, `/api/workspace`, layer order verified | AngelAgent |
| Connectors (external tools in/out) | MCP client/server, OAuth, vault `credentialsRef` only | Done: registry, secret fields rejected 400, probe | AngelAgent/HyperNexus |
| Memory L1/L2, search | Postgres+pgvector (prod lock); 384-dim local embedder interim | Hybrid search done; pgvector is a deployment swap (no Postgres on this host) | AngelAgent |
| Multi-model routing / council | LiteLLM (Bifrost as Go-embed candidate) | LiteLLM sidecar live-verified; council = kernel option, not yet reconciled UI | AngelAgent |
| Approvals pushed to clients | REST approvals + Web Push | Done: REST + Web Push (v0.11.0, decrypt round-trip proven); owner decides from the UnitedCore dashboard queue too | AngelAgent/UnitedCore |
| Phone app | PWA first; native wrapper under client's own store account (Apple 4.3) | PWA done | AngelAgent |
| Secure agent↔agent messaging | Ed25519 signed envelopes, registry/discovery, HyperNexus bus bridge | Done v0.10.0, live-verified incl. bus inbox | AngelAgent/HyperNexus |
| Hierarchical observation | `coordinatorId` chains, `observe=true` | Done: descendants only; DMs never observable | AngelAgent |
| Owner console (approvals, aggregates, audit, vault) | aicrm (submodule, :3007) + this dashboard consuming AngelAgent `/api/approvals /api/meter /api/flow-rules /api/agents` | **Done:** aicrm integrated per [AICRM-INTEGRATION.md](AICRM-INTEGRATION.md); dashboard CRM Pipeline view + scoped `aicrm.*` MCP tools in the hierarchy | **UnitedCore/aicrm** |
| Hierarchy structuring + onboarding | Schema + dashboard editor + 14-day runbook | **Done here:** `hierarchy/`, `onboarding/hierarchy-onboarding.md` | **UnitedCore** |

## Placement rule

- **AngelAgent:** anything an employee/agent touches — chat, tools, VM, memory, messaging, PWA.
- **UnitedCore:** anything the business buys/configures — hierarchy, onboarding, owner dashboard, pricing, agreements.
- **HyperNexus:** tenancy/auth/audit gateway, L2 memory, MCP gateway, session bus (transport; signed envelopes are the trust layer).
- Dashboards stay compatible: UnitedCore dashboard, AngelAgent PWA, and HyperNexus dashboard all read the same tenant/role/flow-rule data through the gateway; none forks the hierarchy.

## Open gaps (honest)

Council reconciliation UI and the hosting decision remain AngelAgent-repo / Robert-gated; tracked in `../AngelAgent/TODO.md`, not duplicated here. (Closed along the way: Web Push v0.11.0, pgvector v0.20.0, guest boot v0.22.0, persistent disks v0.23.0, in-guest exec v0.24.0, multi-VM v0.25.0, snapshot rollback v0.26.0, **per-VM Postgres rootfs v0.28.0**, whitelabel admin v0.29.0, MCP client runtime v0.30.0, system-prompt stack v2 v0.31.0, A2A interop spec v0.32.0, three-model consensus + **Gate 1–3 mechanisms v0.33.0**, **Hetzner deploy (unitedbeats.net) + any-LLM tool loop v0.34.0**, **interop acceptance gate CLEAN 10/10 v0.35.0**, **tenant-zero ACCEPTED 7/7 v0.36.0**, **tenant-isolation proof pack + boundary matrix c33ec8d**, **weekly off-host backup v0.37.0**, **GAP-5 workspace-manifest 404 fixes a9fa47f**, **connector specs consolidated + fault-injection F1–F5 + GAP matrix closed v0.41.x**, **universal connector v0.1 (extension + pairing + signed round-trip) v0.42.0**, **connector live-demo fixes v0.42.1**, **pgvector fail-soft F1–F6 complete v0.42.2**, **v0.43.x hardening line: tenant-scope P0 + delete surfaces + work accounts + stakeholder import + proxy-aware claim-gate fix + CSP/HSTS + self-hosted fonts, production audit 0 findings v0.43.42**, **v0.44.x audit/tooling line: crawl surface (robots/sitemap + ?view= deep links) + tool-invoke probe + crud-success probe + dual-agent audit fixes + Store-wrapper parity rule v0.44.40**.) Platform pin is `AngelAgent @ c3559bf` (v0.44.40, **258/258 verified** 2026-12-10).
