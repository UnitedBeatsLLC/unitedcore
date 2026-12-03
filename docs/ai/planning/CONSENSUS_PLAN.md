# UnitedCore — Cross-Model Consensus: State, Direction, Next Steps

**Date:** 2026-12-01 · **Driven by:** [gemini-3-flash-preview in pi in unitedcore on laptop] via Edge CDP 9222
**Channels:** muse.ai "UnitedBeats" sidechat (hub, Bobbi) · Google Gemini ("Carbon") · ChatGPT (round started; reply pending at write time)
**Note:** the CDP input buffer was shared with the AngelAgent lane's round ([mimo-v2.6-pro in pi]) — Gemini handled the collision and returned separated per-lane deliverables (documented in the thread).

## The three positions (abridged)

### muse.ai UnitedBeats sidechat (hub)

1. **Signature sprint + feature freeze: AGREE** — amendments: sprint target list excludes Hank; the freeze exception for "security" explicitly includes tenant-isolation negative tests ("pilot blockers wearing a security hat").
2. **Domains: ONE primary** — unitedbeats.org serves; .site/.net redirect. Don't break printed canon (unitedbeats.online on live commercials) without Robert's word.
3. **Exactly 3 builds this month:** (i) **tenant-zero dry run** — provision a fake business end-to-end against the 14-day clock, written breakage list; (ii) **tenant-isolation negative-test suite + fix what it finds** (v0.9.0 cross-tenant flaws unproven-closed, existential at first real client data); (iii) **unmask + fix the live demo faults** (HyperNexus MCP stdio behind fallback; file:// CORS) — "demos running on silent fallbacks are a trust landmine".
4. **One action per founder this week** — Robert: pay the $1 payout test with a funded card (prove the money rail). Lum: the final 10-question Opportunity Snapshot intake + ownership-split answer (owed since Nov 14/24; gates the operating agreement, the trust, Phil/Michael earn-in).
5. **Biggest blind spot: not technical** — "the fleet is planning from a shared picture that no longer matches reality — dead prospects carried as live gates, a working payout rail reported as blocked, an unapproved $5k money-back form reported as ready, version numbers that disagree between briefs an hour apart. Fix the input: one canonical state document, read before any brief is written." Runner-up: tenant isolation.

### Gemini ("Carbon") — Lane 1 (UnitedCore)

- **"Parked" is wrong** — green unit suites confuses mocked local parity with production readiness (pin 6 minor releases behind, MCP stdio silently masked, file:// anti-pattern).
- **48h focus:** freeze net-new UI/council work ("council UI before a single real estate agent logs into Excel Legacy's pilot is pure procrastination"); no outbound automation before Pilot #1 survives Day 1.
- **Agent top-3:** (1) kill the silent fallback + fix MCP stdio (degraded-mode banner + health failure, not mask); (2) advance + lock pins to v0.32.0+, pin-hygiene verification, eliminate file:// origins; (3) build the unmocked **Excel Legacy Day-0→Day-14 dry-run** (provision → employee flow-rule approval → decide in console → verify aicrm audit has zero chat leakage → tear down).
- **Robert top-3:** (1) sign the MSA, trigger the Hank/Excel Legacy signature; (2) rule once on paper for AngelAgent Gates 1–3 (coordinator admission, tenant observation scope, send() flow-rule rejection); (3) lock the Pilot #1 hosting topology (single dedicated Hetzner vs local/managed; defer multi-region/per-VM Postgres complexity past Pilot #1).
- **Biggest underpriced risk:** Hank's onboarding can pass every pre-flight while silently running without kernel-bus routing, coordinator auth, or enforced flow rules — "one unapproved automated outbound action to a real estate lead kills pilot trust instantly."

### ChatGPT

Round posted (thread `chatgpt.com/c/6b0f3819`, "Choose Next Two Weeks"); response was still generating at plan time — fold in when it lands and amend this file.

## ROUND 2 (2026-12-02, fleet-run) — RATIFIED DIRECTION

> ✅ **ROBERT-RATIFIED 2026-12-02** ("i ratify it hereby yes go true correct") — the December objective, the 60/20/10/10 split, and the tenant-zero binary acceptance test are **canon**. The `lane-adopted ≠ Robert-ratified` guardrail is discharged for these three rulings.

A newer round run from the `unitedbeats` lane (Claude brief + Bobbi positions + Gemini ratification + ChatGPT leg) **supersedes round 1's open questions**. Canonical synthesis: sibling repo `unitedbeats/docs/CONSENSUS_2026-12-02.md`. Key rulings:

- **December objective: one customer purchase + onboard + use.** Effort split **60% pilot path / 20% RealEstateCRM upkeep / 10% core-as-pilot-demands / 10% keep-green**. ChatGPT: "become a company that sells something, not an organization that produces increasingly impressive software."
- **Three builds:** (1) demo reliability (Dec 4 Dan Kennedy — nearer gate), (2) tenant-isolation negative-test proof pack, (3) commercial pipeline on canon prices.
- **Tenant-zero = single next milestone, everything else frozen** (AngelAgent-only freeze; any component serving as tenant-zero substrate inherits it). Binary acceptance test (one sentence): *United Beats runs its own real daily operations — one actual client-facing workflow with real data, real auth, real billing path — on AngelAgent for seven consecutive days with zero cross-tenant incidents, zero silent fallbacks to mock/canned behavior, and zero manual kernel-side interventions, verified from logs by someone other than the lane that built it.*
- **No more consensus rounds until after Dan Kennedy** (meta-work cut accepted). Bobbi's guardrail: **lane-adopted ≠ Robert-ratified** — the synthesis is fleet working state until Robert rules in main chat.
- **Resolved disputed facts** (Bobbi corrections, unitedbeats `2f6d452`): Mercury payout rail **live since Nov 29** (only the $1 test charge open); the $5k money-back form is **UNAPPROVED/off-ready pending Robert**; pricing confirmed Nov 22–25 (Lum's tiers final say).
- **unitedcore's executed slice (v1.12.11 → v1.12.13):** `scripts/dry-run-preflight.mjs` — live breakage list for the tenant-zero dry run + Dec 4 demo. **7/7 healthy as of v1.12.13: the MCP stdio fault was root-caused and fixed end-to-end** (Windows npx shim, kernel AutoStart flat-map schema, Go dispatch gap → `HyperNexus 0450137edf`).

## Consensus (models that answered) + preserved disagreements

**Consensus statement:** UnitedCore is *business-ready to pitch and sign Pilot #1, not engineering-parked*. The next 48 hours of agent work **freeze net-new UI/council features** and instead: **unmask/fix the HyperNexus MCP stdio link**, **advance + lock the AngelAgent pin (v0.26 → v0.32.0+)**, **replace file:// dashboard execution with served HTTP origins**, and **execute an unmocked end-to-end Excel Legacy dry run**, while Robert finalizes the MSA and the paper security rulings. Business state must be re-verified against a canonical document before the next brief (hub item 5).

**Preserved disagreements:**

- Per-VM Postgres rootfs inside Pilot #1: Carbon says **no** (WAL/rollback corruption hazards, zero Day-1 SMB value) — defer past Pilot #1; platform ships it, pilot shouldn't depend on it.
- GTM/outbound automation timing: hold until the dry-run harness passes unmocked.
- Domains: hub wants unitedbeats.org primary (business call — Robert).

## Decided plan (execution order)

| # | Item | Owner lane | Status |
|---|---|---|---|
| 1 | Advance + lock pin to AngelAgent v0.32.0 (`5de5a16`, 64/64 clean-clone verified) | unitedcore | **DONE this turn (v1.12.9)** |
| 2 | Serve the dashboard over localhost HTTP (`scripts/serve-dashboard.mjs`); file:// = demo-only | unitedcore | **DONE this turn (v1.12.9)** |
| 3 | Unmask the MCP fallback (explicit degraded banner + probe card) | unitedcore | **DONE (v1.12.8)**; transport fix routed to HyperNexus lane |
| 4 | Fix HyperNexus MCP stdio transport (`pipe is being closed, os error 232`) | HyperNexus lane | ROUTED |
| 5 | Tenant-isolation negative-test suite + fix findings (v0.9.0 flaws) | AngelAgent lane (Gates 1–3) | ROUTED (their SUBAGENT_PLAN) |
| 6 | Excel Legacy Day-0→Day-14 unmocked dry-run script (provision → flow-rule approval → decide → audit-no-leak → teardown) | unitedcore | **PREFLIGHT SHIPPED (`scripts/dry-run-preflight.mjs`, v1.12.11)**; tenant-zero dry run = fleet milestone per Round 2 |
| 7 | Canonical state document discipline: refresh `docs/STATUS.md`, flag disputed business facts (below) | unitedcore | **STARTED this turn** |
| 8 | Pin-hygiene script (U4) + PDF provenance rows (U2) | unitedcore | queued smalls |
| 9 | MSA sign-off, $1 payout test, Gates 1–3 paper rulings, hosting topology, Lum items | **Robert / Lum** | owner-gated |

## Disputed business facts — VERIFY with Robert/Bobbi (hub item 5)

Do **not** act on either version until verified:

1. **Payout rail:** repo docs say Mercury payout blocked; hub says "a working payout rail reported as blocked" (possibly works now — the $1 test settles it).
2. **Pilot prospects:** repo treats Excel Legacy/Hank as the live gate; hub warns "dead prospects carried as live gates".
3. **$5k money-back form:** hub says reported ready but unapproved.
4. **Version drift:** briefs an hour apart disagree (this plan pins everything to commit ids to counter that).
