# ShiftBeat — TODO

## Robert (or Robert/Lum) decisions — the only true blockers to revenue

- [ ] Robert: confirm Executive tier vs $5,000 multi-site setup conflict (Lum final say on his tier)
- [ ] Robert: first-client signature gate (Excel Legacy / Hank pilot)
- [ ] Robert: Mercury payout access (blocks Stripe payouts; check/ACH unaffected)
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
- [ ] U5 (consensus 2026-12-01): unmocked **Excel Legacy Day-0→Day-14 dry-run script** — provision hierarchy → employee flow-rule approval → console decision → aicrm audit no-chat-leak → teardown, with a written breakage list. Decided plan + model positions: `docs/ai/planning/CONSENSUS_PLAN.md`. (Prospect retargeted 2026-12-01 per Robert ground truth — the dry-run tenant is synthetic, so the harness is unaffected; the *live* first client is now a Dan Kennedy demo / brokerage prospect.)
- [ ] Doc governance baseline shipped 2026-12-01 (v1.12.10): `ROADMAP.md` (M1–M6 milestones), `VISION.md`, `IDEAS.md`, `MEMORY.md` — keep them updated at every structural change.

## Repo hygiene

- [ ] Bump `AngelAgent` submodule pin whenever AngelAgent releases; keep `AngelAgent/HyperNexus` pin in AngelAgent's repo, not here. (Pin is currently fresh @ `e2316d6` = HEAD — the IronBeat → AngelAgent rename release.)
- [x] Pilot contract template + onboarding runbook added: `agreements/pilot-msa.md` (Robert-review before external use) + `onboarding/pilot-onboarding-runbook.md` (delivery checklist, Shadow Week, acceptance test, rollback/offboarding).
- [x] Delivery checklist + Shadow Week leave-behind template (P3) - shipped 2026-11-30: docs/SHADOW_WEEK_LEAVE_BEHIND.md + printable docs/assets/shadow-week-leave-behind.html (placeholders, sign-off line, adopted tagline).
- [ ] Record each imported PDF's source thread/date + matching doc version in `docs/PRESENTATIONS.md`.
