# ShiftBeat — TODO

## Robert (or Robert/Lum) decisions — the only true blockers to revenue

- [x] ~~Robert: confirm Executive tier vs $5,000 multi-site setup conflict~~ — RESOLVED (Lum's final say 2026-11-25, see `unitedbeats/docs/CONSENSUS_2026-12-02.md`)
- [ ] Robert: first-client signature gate — **MSA + order form APPROVED 2026-12-02**; remaining action is the first real send (Dan Kennedy / brokerage prospects)
- [x] ~~Robert: Mercury payout access~~ — RESOLVED (live since 2026-11-29); remaining: the **$1 test charge** (Robert, in progress) to enable card settlement
- [ ] Robert: confirm 3-tier HyperNexus pricing before any external use (GTM guardrail)

## Sales assets — import into repo (blocked on muse.ai login)

- [x] Import muse.ai-thread sales PDFs into `docs/assets/` — DONE 2026-11-30 (Muse lane via CDP blob capture from Bobbi's re-attached copies, byte-size verified: binder v5 408266, print pack v4 284209, print packet 337715, demo printout 239421). Recorded in unitedbeats `docs/PRESENTATIONS.md` as dated Nov-25 historical (pre-rename) assets. Tier Sheet has no standalone PDF (pricing-model §8) — not imported, not a phantom.
- [ ] Print the binder (see `docs/STATUS.md` → "What to print"): Pavement Binder v4 (32 pp) + Tier sheet + Shadow Week leave-behind ×5.

## Dashboard / platform (from ROADMAP.md)

- [x] WSL KVM gate cleared (`hyper` now in `kvm` group, verified from here) and AngelAgent v0.22.0 verified a **real Cloud Hypervisor guest boot** in WSL2 (`ANGELAGENT_VM_BOOT_OK`, full lifecycle driven). Remaining VM work is AngelAgent-side: guest agent for in-guest exec, per-user persistent disks.

- [x] R2: AngelAgent gateway SSO ready (v0.16 HS256 + v0.19 RS256/JWKS, any OIDC IdP); remaining step is picking an IdP/kernel JWKS URL at deployment — no code blocked
- [x] R3: AngelAgent `POST /api/tenants/provision` (v0.15.0) validates + provisions hierarchy; dashboard has Provision button + local validator
- [x] R4: unified approval queue served by AngelAgent `/api/approvals` + decide (dashboard consumes same queue; aicrm tasks mirror it)
- [x] aicrm test suite verified green at pin `517b984`: 50/50 (7 files) — run in the sibling RealEstateCRM clone (same commit, deps installed); UnitedCore submodule clone still needs its own `npm install` before local runs
- [ ] System tray: HyperNexus `tormentnexus-tray.exe` exists (`../HyperNexus/go/internal/systray`, has full-shutdown path) — verify its menu (start/stop/quit servers) live in a HyperNexus lane, not here
- [x] Dashboard System section: live coordination-channels probe card (Edge CDP 9222 state, HyperNexus :7778 REST health vs MCP stdio status) — DONE 2026-12-01 (v1.12.8): probes live, rows start "unchecked", green requires a parsed ok payload; surfaces the kernel's `mcpStatus` (currently degraded — 0 connected, bridge fallback). Remaining follow-ups moved to HANDOFF (kernel null-origin CORS; MCP stdio bridge fix — both HyperNexus-lane).
- [x] U5 (consensus 2026-12-01): unmocked **Excel Legacy Day-0→Day-14 dry-run script** — provision hierarchy → employee flow-rule approval → console decision → aicrm audit no-chat-leak → teardown, with a written breakage list. **DONE 2026-12-11 (v1.12.39): `scripts/u5-dryrun.mjs`** — boots the real AngelAgent backend in-process and drives the full lifecycle over HTTP; **20/20 legs green, breakage list empty** (provision + agent attribution + prewarm, cross-tenant audit isolation, notifyEmployees flow-rule gate, send-class approval gate, role-scope denial, console approve+deny both audited, chat privacy positive, owner cross-user employee-private, no-chat-leak across all owner/console surfaces + raw audit, teardown confirm gate + cascade + clean-404 contract + tombstone). Decided plan + model positions: `docs/ai/planning/CONSENSUS_PLAN.md`. (Prospect retargeted 2026-12-01 per Robert ground truth — the dry-run tenant is synthetic, so the harness is unaffected; the *live* first client is now a Dan Kennedy demo / brokerage prospect.)
- [x] Doc governance baseline shipped 2026-12-01 (v1.12.10): `ROADMAP.md` (M1–M6 milestones), `VISION.md`, `IDEAS.md`, `MEMORY.md` — keep them updated at every structural change.
- [x] U3 `scripts/check-doc-freshness.mjs` — DONE (v1.12.10): deterministic offline doc-consistency check (version parity, cross-links, scripts, submodule pins).
- [x] U4 `scripts/pin-hygiene.mjs` — DONE 2026-12-02 (v1.12.18): documented `NAME @ SHA` pin claims in current-state docs must match the parent's committed gitlinks; caught live drift on first run.
- [x] U2: PDF provenance rows for the print binder (title → source doc → date) — DONE 2026-12-03 (v1.12.22): `docs/assets/PROVENANCE.md` fully traced; **version drift flagged** (binder FILE is v5 / print pack FILE is v4 vs older prose). Remaining is Robert's edition call before print.
- [x] Dec-4 demo kit + load path (v1.12.16→1.12.18): `hierarchy/demo-summit-realty.json` (test-guarded), `docs/DEMO-SCRIPT.md`, `dashboard/import.html` (rehearsed live), `dashboard/showcase.html` (anonymous read-only surface).

## Repo hygiene

- [ ] Bump `AngelAgent` submodule pin whenever AngelAgent releases; keep `AngelAgent/HyperNexus` pin in AngelAgent's repo, not here. (Current pin `AngelAgent @ c3559bf` = v0.44.40, verified 258/258 2026-12-10 — enforce mechanically with `node scripts/pin-hygiene.mjs`. Note: `coreconsole` (repo renamed from aicrm; the app still ships as "aicrm" v0.13.1) is held at `coreconsole @ 75e857e` below origin/main (`6bcda03` = v0.14.45) — another lane's working tree carries in-flight changes (dev.db, package-lock.json) overlapping the upstream delta; that lane verifies and advances the pin.)
- [x] Pilot contract template + onboarding runbook added: `agreements/pilot-msa.md` (Robert-review before external use) + `onboarding/pilot-onboarding-runbook.md` (delivery checklist, Shadow Week, acceptance test, rollback/offboarding).
- [x] Delivery checklist + Shadow Week leave-behind template (P3) - shipped 2026-11-30: docs/SHADOW_WEEK_LEAVE_BEHIND.md + printable docs/assets/shadow-week-leave-behind.html (placeholders, sign-off line, adopted tagline).
- [x] Record each imported PDF's source thread/date + matching doc version in `docs/PRESENTATIONS.md` — DONE 2026-12-11 (v1.12.41): `docs/PRESENTATIONS.md` created from `docs/assets/PROVENANCE.md` + the 2026-11-30 import record (muse.ai UnitedBeats thread, Bobbi's Library re-attached copies, orig 2026-11-25). Every asset file has one row; demo printout recorded as unversioned (no vN in any index); no standalone tier-sheet PDF (confirmed absent). STATUS.md stale "not yet files in any repo" claim corrected.
