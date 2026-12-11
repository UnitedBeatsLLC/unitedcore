# UnitedCore Roadmap — long-term structural milestones

**Repo:** unitedcore (product + pilot surface) over the AngelAgent platform (submodule pin policy in [docs/ai/planning/CONSENSUS_PLAN.md](docs/ai/planning/CONSENSUS_PLAN.md)).
**Vision:** [VISION.md](VISION.md) · **Short-term:** [TODO.md](TODO.md) · **State:** [docs/STATUS.md](docs/STATUS.md) · **History:** [CHANGELOG.md](CHANGELOG.md)

> Update rule: milestones are structural and slow-moving. Anything due within days goes to TODO.md instead.

## M1 — Pilot-ready surface (CURRENT)

The demo must carry a real prospect end-to-end without mocks, silent fallbacks, or pinned-stale deps.

- [x] Honest health (probe card, unmasked MCP fallback) — v1.12.8/v1.12.9
- [x] Pin advance + lock (AngelAgent v0.32.0) + fresh-clone reproducibility contract — v1.12.9
- [x] Served origins (`scripts/serve-dashboard.mjs`); `file://` demoted to demo-only — v1.12.9
- [x] **U5 dry-run harness**: preflight shipped (`scripts/dry-run-preflight.mjs`, 7/7 live probes) **and** the full unmocked Day-0→Day-14 lifecycle harness (`scripts/u5-dryrun.mjs`, v1.12.39 — 20/20 legs green, written breakage list empty: provision → flow-rule approval → console decision → no-chat-leak sweep → teardown + clean-404 contract). Platform-level tenant-zero ACCEPTED 7/7 (AngelAgent v0.36.0) already stood; the console/audit no-leak legs that continued under M2 are now proven live
- [ ] One-page pilot order form signed (retargeted per Robert ground truth: Dan Kennedy demo + brokerage prospects; Hank/Excel Legacy off the pipeline)
- [ ] HyperNexus MCP stdio transport fix (cross-lane) + dashboard probe green

## M2 — Pilot #1 delivery ("live in 14 days" contract)

- [x] Tenant-isolation negative-test suite + fix findings — **landed 2026-12-02** (`c33ec8d`: proof pack + boundary matrix)
- [ ] Day-0…Day-14 pilot flow hardened: hierarchy provisioning, employee flow rules, console decisions, audit trail, branch/deliverables visibility
- [ ] Per-business workspace isolation end-to-end (widget-level storage split DONE; deep live-database isolation open)
- [ ] Kanban + planning lane shipped (product spec: `docs/PRODUCT-BETTER-THAN-GHL-CRM.md`)
- [ ] Backup/restore + maintenance mode (Plan B hardening) proven

## M3 — Sales-ready demo machine

- [x] Seeded demo account (Dan Kennedy showcase) — **`hierarchy/demo-summit-realty.json` ships + is test-guarded** (Summit Realty Group: 5 roles/1 office, negotiation-floor + lead-response rules, referral lane with expiry, binary acceptance test embedded); anonymous read-only app access still open
- [x] Demo script + objection handling (single workflow, fixed fee, binary acceptance, money-back) — **`docs/DEMO-SCRIPT.md`** (7-step walkthrough, sales-laptop checklist, break-glass honesty rules)
- [x] Public showcase surface: **`dashboard/showcase.html`** — anonymous READ-ONLY Summit Realty view (org tree, canon rules, acceptance test, CTA; print-ready; zero state writes; XSS-safe DOM construction). Remaining: looping demo video + print binder run.
- [ ] Channel probes green on a clean machine (Edge CDP + HyperNexus REST + MCP stdio) as a sales-laptop checklist — **checklist authored** 2026-12-11 (`docs/SALES-LAPTOP-CHECKLIST.md`); live run on an actual clean sales laptop still open (Robert)

## M4 — Multi-tenant production

- [x] Kernel-bus routing + coordinator auth + flow-rule enforcement at the platform seam — **Gate 1–3 mechanisms shipped** (AngelAgent v0.33.0); interop acceptance gate CLEAN 10/10 (v0.35.0)
- [ ] Observability: live audits, alerting, degraded-mode visibility (no silent fallbacks anywhere)
- [x] Deploy pipeline to production — **Hetzner deploy live (unitedbeats.net)** since v0.34.0 + any-LLM tool loop; per-VM Postgres rootfs pinned upstream
- [ ] Hosting topology decision (Hetzner single dedicated vs managed) — Robert call

## M5 — The platform flywheel

- [x] **A2A universal browser extension program** (started 2026-12-03): extension client **consensus-complete** — K1 canonical transport live-proven vs the kernel ingress (accept/replay/forge/unregistered all verified), K5 delivery-semantics vocabulary + clock-skew bounds (strict 7-state machine), K6 least-privilege (CI-enforced manifest) + wake-race fail-closed, status popup. Spec: `AngelAgent/docs/A2A_EXTENSION_SPEC.md` + `A2A_INTEROP.md`; consensus: `docs/ai/planning/CONSENSUS_PLAN.md` Round 3 ("Hermes via HyperHarness" 2–1). Kernel-side K2 (deliveredVia policy) / K3 (coordinator channel) / K4 (mutual-fingerprint pairing) / K5 persistence on the HyperNexus lane's K-plan.
- [ ] Lane marketplace (public Skills, published Lanes + recruiting forms) as a product surface
- [ ] Angel pick + core-knowledge builder flows surfaced in dashboard
- [ ] White-label per bureau estate (add-on-scoped roots, secure_link leasing — already shipped in repo) exposed in the app
- [ ] Billing automation: Tremendous payouts (Robert's 4th-leg gate), Stripe link hygiene, $1 payout proof

## M6 — Company scale (far horizon)

- [ ] Multi-region / per-VM Postgres for regulated tenants
- [ ] Public API + webhooks; embeddable decision widget for partner CRMs
- [ ] Knowledge-graph org-chart AI features (Semantic Knowledge Graph API shipped upstream)
- [ ] Autonomous marketing machine (existing campaigns) wired to the order-form pipeline
