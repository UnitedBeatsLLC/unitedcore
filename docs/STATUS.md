# ShiftBeat — Status & Consolidation v1.1.0

Single source of truth for the ShiftBeat service business, consolidated 2026-11-27 from the umbrella `unitedbeats/` docs hub, the business plan working draft, the HyperNexus 30-day GTM plan, and cross-harness session memory. Read this first; the canonical long-form docs are linked inline.

## What ShiftBeat sells (unchanged)

ShiftBeat is United Beats LLC's **service business**: put a client business on an *agentic hierarchy* — scoped AI agents arranged like an org chart, under human approval, sharing memory across phone / office PCs / contractor lanes — and run it live for them. Offer on record: **"live in 14 days"**. Detail: [SERVICE.md](SERVICE.md), [HIERARCHY.md](HIERARCHY.md).

## Pricing on record (Robert-approved 2026-11-22, Bobbi-confirmed 2026-11-23)

| Item | Price |
|---|---|
| Consult | $150 |
| Setup tiers | $500 / $950 / $1,900 |
| Per-seat | $59 / $99 per seat/mo |

- **AngelAgent has no separate price** — it is the platform ShiftBeat runs on (not a second offer).
- **Executive-tier pricing:** resolved by **Lum's final say** (2026-11-25, recorded in `unitedbeats/docs/CONSENSUS_2026-12-02.md` scrub `2f6d452`). Verify the Executive figures there before quoting Executive; the $5,000 fixed-fee pilot (order form) is a separate shape and is **quotable (Robert-approved 2026-12-02)**.

## Pilot status

- **Pilot surface READY** since the RealEstateCRM anonymous-access P0 closed (2026-11-23).
- **CANON (Robert-ratified 2026-12-02):** December objective = **one customer purchase + onboard + use**; effort split 60% pilot path / 20% RealEstateCRM upkeep / 10% core-as-pilot-demands / 10% keep-green; **tenant-zero** = single next milestone with the binary acceptance test in [CONSENSUS_PLAN](ai/planning/CONSENSUS_PLAN.md#round-2-2026-12-02-fleet-run--ratified-direction).
- **TENANT-ZERO ACCEPTED 7/7 (2026-12-02, AngelAgent v0.36.0)** — "United Beats living on the platform." Tenant-isolation proof pack + boundary matrix landed (`c33ec8d`); Gates 1–3 mechanisms (v0.33.0); interop gate CLEAN 10/10 (v0.35.0); production deploy live at unitedbeats.net (v0.34.0). Platform pin `AngelAgent @ c3559bf` (v0.44.40 — universal connector + pairing + fault-injection F1–F6, tenant-scope P0 + claim-gate fix + production audit 0 findings + v0.44 audit/tooling line), verified **258/258** 2026-12-10. The nearer gate is now **Dec 4 demo reliability + commercial pipeline**.
- **Target change (Robert ground truth, 2026-12-01, commit `0a97656`):** **Hank / Excel Legacy is OFF the pipeline.** The order form is retargeted to a **generic template** aimed at the **Dan Kennedy demo + brokerage prospects**. "Gated only on Hank's signature" is retired.
- No cash collected to date; honest baseline carries $2,100 + Dec 5 rent (see umbrella business plan).

## Disputed facts — VERIFY with Robert/Bobbi before acting (2026-12-01)

The muse.ai UnitedBeats hub warned that "the fleet is planning from a shared picture that no longer matches reality." Until each item is verified, **do not act on either version** (see [CONSENSUS_PLAN.md](ai/planning/CONSENSUS_PLAN.md)):

1. ~~**Payout rail**~~ — **RESOLVED 2026-12-02** (Bobbi corrections, unitedbeats `2f6d452`): Mercury payout rail **live since Nov 29**; only the $1 test charge remains open (Robert).
2. ~~**Pilot prospects**~~ — **RESOLVED 2026-12-01** (`0a97656`, Robert ground truth): Hank/Excel Legacy off the pipeline; targets are Dan Kennedy demo + brokerage prospects.
3. ~~**$5,000 money-back form**~~ — **RESOLVED 2026-12-02** (Bobbi corrections): **UNAPPROVED / off-ready**, pending Robert. Do not present as ready.
4. **Version drift** — briefs hours apart have disagreed; prefer commit ids over version numbers.

## Platform underneath (refreshed 2026-11-30)

- **AngelAgent** (renamed from AngelAgent at `e2316d6`, 2026-11-30) — whitelabel, model-agnostic agentic platform each hierarchy runs on. Now **v0.44.40**: zero-dependency Node backend + PWA, provisioning with hierarchy validation + per-layer Ed25519 identities, unified approvals, aggregates/audit, Spaces, Postgres/pgvector memory, Cloud Hypervisor multi-VM sandbox (guest boot, in-guest exec, snapshots/rollback, per-VM Postgres rootfs), system tray, whitelabel admin, MCP client runtime, A2A interop (gate CLEAN 10/10), Hetzner production deploy, tenant-zero ACCEPTED 7/7, tenant-isolation proof pack, weekly off-host backup, GAP-5 workspace-manifest 404 fixes, **A2A extension spec (consolidated)**, **universal connector v0.1 + backend pairing (K4) v0.42.x**, fault-injection F1–F6, **tenant-scope P0 + proxy-aware claim-gate fix + CSP/HSTS + production audit 0 findings v0.43.x**, **crawl surface + tool-invoke/crud-success probes + dual-agent audit fixes + Store-wrapper parity v0.44.x** — **258 tests green**. Submodule pin in this repo (`AngelAgent @ c3559bf`) is current vs `UnitedBeatsLLC/AngelAgent` HEAD.
- **HyperNexus** — the governance engine (cross-device router, shared L2 memory, role-scoped MCP gateway, open-core MDMAtk/TormentNexus AGPL-3.0), nested under AngelAgent.
- **RealEstateCRM** — first vertical, v0.67.29, pilot-ready on the same gating signature.

## Delivery shape ("live in 14 days")

| Phase | Days | Output |
|---|---|---|
| Consult | Day 0 | $150: workflow audit, hierarchy map, fixed quote |
| Setup | Days 1–7 | Tenant provisioned on AngelAgent, roles/scopes, integrations |
| Shadow Week | Days 8–12 | Agents in supervised/leave-behind mode; staff review every action |
| Live | Days 13–14 | Gates tuned, go live, handover + training |

Execution playbook: [onboarding/pilot-onboarding-runbook.md](../onboarding/pilot-onboarding-runbook.md) (signature → go-live, checklists, acceptance test, rollback/offboarding). Contract template: [agreements/pilot-msa.md](../agreements/pilot-msa.md) — **✅ approved by Robert 2026-12-02** (counsel glance still recommended before first real signature).

## Sales & print assets

Canonical inventory is umbrella `docs/PRESENTATIONS.md` (sibling `unitedbeats` repo on the fleet machine — not part of this clone). **PDFs were imported into `docs/assets/` on 2026-11-30** (Muse lane via CDP blob capture of Bobbi's re-attached muse.ai Library copies; bytes verified). In-repo source register: [docs/PRESENTATIONS.md](PRESENTATIONS.md). Text-canonical versions live in this repo's `docs/`; PDFs are renderings, not sources.

### What to print (the binder)

Full provenance (title → source → date → bytes): [docs/assets/PROVENANCE.md](assets/PROVENANCE.md).

1. **Pavement Binder — the file on hand is v5** (`docs/assets/pavement-binder-v5.pdf`, 32 pp). ⚠️ This list previously said v4; the file wins, but confirm with Robert which edition he wants printed.
2. **Tier sheet** (ShiftBeat tiers, approved pricing) — folded into **Print Pack v4** p.4 (no standalone PDF exists — confirmed, not a phantom).
3. **Shadow Week leave-behind ×5** — print from `docs/assets/shadow-week-leave-behind.html`, one per print-map slot.
4. Supporting (print only if needed at the meeting): Print Pack v4 (12 pp, incl. demo/second-meeting playbook), United Beats print packet (2026-11-25 edition, office set).

### Assets TODO

~~Import the PDFs into `shiftbeat/docs/assets/` from Bobbi's muse.ai Library~~ — **DONE 2026-11-30.** Source thread/date + matching doc version recorded in [docs/PRESENTATIONS.md](PRESENTATIONS.md) (2026-12-11). Remaining owner call: binder edition (v5 file vs v4 prose).

## Open decisions — Robert (or Robert/Lum) only

1. ~~Executive tier vs $5,000 multi-site setup conflict~~ — **RESOLVED** (Lum's final say, 2026-11-25, recorded in `unitedbeats/docs/CONSENSUS_2026-12-02.md`).
2. ~~First-client signature gate (Excel Legacy / Hank)~~ — **RESOLVED** (Hank off per Robert ground truth `0a97656`). Current gate: first real send of the **approved** MSA + order form to a Dan Kennedy / brokerage prospect.
3. ~~Mercury payout access~~ — **RESOLVED** (live since 2026-11-29). Remaining: the **$1 test charge** (Robert, in progress) to enable card settlement.
4. Confirm 3-tier HyperNexus pricing before any external use (GTM guardrail).
5. Launch order + authorization flags (FWBer etc.).
6. Disposition of duplicate direct submodule pins in `robertpelloni/workspace`.
7. Optional: quick counsel glance at the approved MSA before its first real signature.

## Repo hygiene

- Submodule: `AngelAgent` (gitlink only; init on demand with `git submodule update --init AngelAgent`). Pin is current.
- Clone: `git clone --recurse-submodules https://github.com/UnitedBeatsLLC/unitedcore.git`.
- Edit-at-source rule: change AngelAgent in its own repo and push, then bump the pin upward (AngelAgent → ShiftBeat → unitedbeats → workspace), one commit per parent.
