# ShiftBeat — Agentic Hierarchies as a Service

**Owner:** United Beats LLC (Michigan Entity #900307241)
**Repo:** `UnitedBeatsLLC/shiftbeat`
**Version:** see [VERSION.md](VERSION.md)

ShiftBeat is the United Beats LLC **service business**: we put a client business on an *agentic hierarchy* — a governed team of AI agents, scoped by role, working under human approval — and we run it live for them. Tagline offer on record: **"live in 14 days"** ops assistant for SMBs.

## The hierarchy (how the pieces nest)

```
United Beats LLC (umbrella: unitedbeats/)
└── ShiftBeat          ← THIS REPO: the service offer sold to clients
    └── AngelAgent       ← submodule: our own agentic hierarchy / whitelabel platform (the product ShiftBeat runs on)
        └── HyperNexus ← submodule of AngelAgent: the governance/control-plane engine underneath
```

- **ShiftBeat (service):** discovery, setup, staff onboarding, scoped agent roles, ongoing operation. The client buys an outcome and a working hierarchy, not software seats alone.
- **AngelAgent (platform):** model-agnostic, whitelabel agentic platform (muse.ai-class: backend, frontend, phone apps, VM/sandbox, system-prompt layer) that each client's hierarchy runs on, branded for that business. See `AngelAgent/README.md`.
- **HyperNexus (engine):** cross-device operational router, shared L2 memory, role-scoped MCP gateway on the open-core MDMAtk/TormentNexus engine. See `AngelAgent/HyperNexus/README.md` after `git submodule update --init --recursive`.

## Pricing on record

ShiftBeat pricing was **Robert-approved 2026-11-22** (confirmed by Bobbi, muse.ai lane, 2026-11-23):

| Item | Price |
|---|---|
| Consult | $150 |
| Setup tiers | $500 / $950 / $1,900 |
| Per-seat | $59 / $99 per seat/mo |

An Executive tier above the door offer exists in Lum's figures (Lum has final say on his tier); a known open conflict between a "$5,000 from" multi-site setup figure and the Executive $1,500–$3,500 range is **Robert/Lum's call, unresolved** — see the umbrella business plan. AngelAgent has **no separate price**: it is the platform ShiftBeat runs on. HyperNexus B2B tiers live in `unitedbeats/docs/BUSINESS.md` and remain Robert-confirm before external use.

## Status

- Pilot: **READY** since the RealEstateCRM anonymous-access P0 closed (2026-11-23); gated only by the first client's signature (Excel Legacy / Hank — Robert's call).
- Sales assets (tier sheet, demo printout, print packs, binder) were authored in the muse.ai UnitedBeats thread — indexed in `unitedbeats/docs/PRESENTATIONS.md`; canonical service docs live in [docs/](docs/) here. The print list lives in [docs/STATUS.md](docs/STATUS.md).
- Platform: AngelAgent (renamed from IronBeat at `e2316d6`, 2026-11-30) is now **v0.26.0** — submodule pin current (51/51 tests). See [docs/STATUS.md](docs/STATUS.md).

## Start here

0. [docs/STATUS.md](docs/STATUS.md) — the consolidated "state of the union": pilot, pricing, delivery, print list, open decisions.
1. [docs/SERVICE.md](docs/SERVICE.md) — what a client gets, week by week to "live in 14 days".
2. [docs/HIERARCHY.md](docs/HIERARCHY.md) — how an agentic hierarchy is structured (roles, scopes, approval gates).
3. [PLAN.md](PLAN.md), [TODO.md](TODO.md), [HANDOFF.md](HANDOFF.md), [CHANGELOG.md](CHANGELOG.md).

Clone with submodules: `git clone --recurse-submodules https://github.com/UnitedBeatsLLC/shiftbeat.git`

## Note — frontends

The **employee** app frontend lives inside AngelAgent (`AngelAgent/frontend/` web, `AngelAgent/apps/` phone). The **business-owner dashboard** lives here: [dashboard/](dashboard/index.html) (approvals, aggregates, hierarchy editor, onboarding — never employee private chats; see [docs/ANGELAGENT-PARITY.md](docs/ANGELAGENT-PARITY.md) for the placement rule). Hierarchy config: [docs/HIERARCHY-CONFIG.md](docs/HIERARCHY-CONFIG.md) · `hierarchy/`. Owner CRM console: `aicrm/` submodule ([docs/AICRM-INTEGRATION.md](docs/AICRM-INTEGRATION.md)). AngelAgent coordination: [coordination/ANGELAGENT-COORDINATION.md](coordination/ANGELAGENT-COORDINATION.md).
