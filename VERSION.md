# Version

**1.12.10** — 2026-12-01. Documentation governance baseline + tooling (continuous-execution sweep). New canonical docs: **ROADMAP.md** (M1–M6 structural milestones), **VISION.md** (goal + user-satisfaction design), **IDEAS.md** (18 aggressive ideas ranked), **MEMORY.md** (architecture observations + painless lessons for successor agents). **U3 shipped: `scripts/check-doc-freshness.mjs`** — deterministic offline doc-consistency check (version parity, cross-links, scripts, submodule pins); it immediately caught 4 real doc-rot bugs (3 broken links in STATUS.md incl. an external-repo link, and a script referenced but never written). **`scripts/archive-merged-branches.mjs`** written for real (nondestructive branch archiving, dry-run default; fixed a Windows cmd.exe single-quote bug caught in dry-run). STATUS.md pilot target updated per Robert ground truth (`0a97656`): Hank/Excel Legacy OFF, Dan Kennedy demo + brokerage prospects ON. DEPLOY.md gains the `npm run verify` entrypoint note (upstream renamed the test entrypoint at v0.32.0).

**1.12.9** — 2026-12-01. Cross-model consensus round (muse.ai UnitedBeats hub + Gemini "Carbon"; ChatGPT round open) executed via Edge CDP 9222 — record and decided plan in `docs/ai/planning/CONSENSUS_PLAN.md`. Consensus: *business-ready to sign Pilot #1, not engineering-parked* — freeze net-new UI/council work; unmask+fix MCP stdio; lock pins; replace `file://` with served origins; run the unmocked Excel Legacy dry run. Executed this release: **pin advanced `a06074c` → `5de5a16` (AngelAgent v0.32.0, 64/64 verified from a clean clone** — also closes the reproducibility check; per-VM Postgres, tray, whitelabel admin, MCP client runtime, A2A interop spec all landed upstream), **`scripts/serve-dashboard.mjs`** (served localhost origin; `file://` now demo-only per consensus), parity/status docs refreshed with the closed gaps and a **Disputed-facts block** (hub intelligence contradicts repo docs on payout rail / pilot prospects / $5k form — verify with Robert/Bobbi before acting).

**1.12.8** — 2026-12-01. Coordination-channels probe card in the dashboard System section (closes the Codex-flagged false-green status item): live probes for Edge CDP 9222 (reachability only — CDP sends no CORS headers), HyperNexus kernel :7778 REST (full read from localhost origins; honest "reachable but unreadable" downgrade from `file://`, since the kernel echoes CORS for localhost origins but not `Origin: null`), and MCP stdio (sourced from the kernel's `/api/system/status` → `mcpStatus` — the real degraded state, 4 servers/4 tools, 0 connected, bridge fallback `go-local-mcp-inventory`, now visible to owners). Every row starts "unchecked"; green requires a parsed ok payload. Verified live in both origins; dashboard suite **10/10**.

**1.12.7** — 2026-12-01. Live end-to-end verification of the owner dashboard against the renamed AngelAgent backend (all 9 API surfaces green) found the platform had **zero CORS support** — Connect from disk failed with "Failed to fetch" despite the documented promise. Fixed at source in `UnitedBeatsLLC/AngelAgent` (`a06074c`: echo-origin CORS + 204 preflight + server test, 52/52, rebased over the lane's `b7ef78d`); pin bumped. Also fixed three live-payload shape bugs in the dashboard: audit object details rendered `[object Object]` (now JSON), platform flow rules rendered "shown to employees: undefined" (now description fallback + contract mapping so Export stays validator-clean). Dashboard suite now **8/8** (new live-shape connect test); verified again in a real browser from `file://`.

**1.12.6** — 2026-11-30. Adopted the platform rename **IronBeat → AngelAgent** (upstream `e2316d6`, repo now `UnitedBeatsLLC/AngelAgent`): the structural rename (submodule dir, `.gitmodules`, gitlink `f20b650` → `e2316d6`, doc renames) landed from a concurrent lane as `0117666`; this release completes the sweep of all live references across 21 files — including the now-broken `../ironbeat/backend` run paths in the dashboard and DEPLOY docs. Verified at the rename commit: 51/51 in-submodule. Historical CHANGELOG/VERSION entries keep the old name (they were accurate then).

**1.12.5** — 2026-11-30. Dashboard storage + rendering hardening: onboarding progress is now truly per business (`unitedcore-onboarding:<tenantId>`, legacy key migrates in) as the switcher tooltip promised; the phase toggle now persists `onboarding.phase`; Reset to template keeps the business id/name and clears only its own progress (it used to stamp `example-business` over the id, desyncing the store); Delete removes the orphaned progress key. All 11 `innerHTML` render sinks replaced with DOM-API rendering and every `JSON.parse` guarded (no markup injection from owner/agent/API strings). New committed suite `tests/dashboard-onboarding-storage.test.mjs` **7/7** (fake-DOM harness loading the real app.js); validator tests still **5/5**. Redoes the autopilot's final check that was lost to a process crash.

**1.12.4** — 2026-11-30. IronBeat pin bumped to v0.26.0 (`f20b650`, 51/51): VM snapshot rollback/restore through the API, proven live.

**1.12.3** — 2026-11-30. IronBeat pin bumped to v0.25.0 (`aa0ae79`, 51/51): multi-VM supervisor — concurrent per-user VMs, snapshot pause/resume proven live.

**1.12.2** — 2026-11-30. IronBeat pin bumped to v0.24.0 (`e1c3333`, 50/50): in-guest exec live — the sandbox now runs real shell commands inside the VM, completing the muse.ai-class VM story on this host.

**1.12.1** — 2026-11-30. IronBeat pin bumped to v0.23.1 (`97067f5`, 49/49; persistent VM disks). Dashboard System section now shows the memory backend (`/api/memory/backend`, live-verified).

**1.12.0** — 2026-11-30. IronBeat pin bumped to v0.22.0 (`cf0bcd9`, 49/49): real Cloud Hypervisor guest boot verified in WSL2 after the KVM gate was cleared. Platform parity is now effectively complete except guest-agent/persistent-disk depth, council UI, and hosting.

**1.11.0** — 2026-11-30. IronBeat pin bumped to v0.21.0 (`ece331a`, 49/49; Cloud Hypervisor driver, boot gated only on WSL kvm-group permission — a user-side WSL command, noted in TODO). Dashboard audit trail is now its own readable section.

**1.10.0** — 2026-11-30. IronBeat pin bumped to v0.20.0 (`4de1b30`, 48/48; Postgres/pgvector memory live). Dashboard onboarding phases are now checkable progress (persisted per-browser, drives the exported hierarchy phase; signed acceptance test remains authoritative).

**1.9.1** — 2026-11-30. Dashboard System section now lists published Spaces (IronBeat `/api/spaces`, live-verified publish → list round-trip; test space was local-only and not retained).

**1.9.0** — 2026-11-30. IronBeat pin bumped to v0.18.0 (`21398af`, 46/46 tests; Spaces, MCP stdio, tenant export/import since v0.13). aicrm local install in the UnitedCore submodule is blocked by the registry TLS policy on this machine (`tlsv1 alert protocol version` from registry.npmjs.org) — not retried via other mirrors; aicrm's suite stands verified 50/50 at the same pin in the sibling clone with dependencies installed.

**1.8.1** — 2026-11-30. Live-verified the provisioning flow against IronBeat v0.15.0: template correctly rejected (placeholder approvers), name-filled hierarchy provisioned with per-layer identities (private keys returned once, not stored here). Dashboard Connect failure hint now covers the stray-listener port case.

**1.8.0** — 2026-11-30. IronBeat answered coordination (v0.15.0, pin `2958a54`, 43/43 tests): all 4 asks accepted — R3 provisioning endpoint live, per-layer messaging identities, privacy contract kept, R4 queue confirmed. Dashboard gained a Provision in IronBeat button. R2 kernel-SSO remains open (needs HyperNexus auth-provider contract).

**1.7.0** — 2026-11-30. IronBeat submodule bumped to v0.13.0 (`eca43b4`: `/api/aggregates` + `/api/audit` aicrm owner surface); dashboard System section now renders aggregates + audit; committed validator test suite (`node --test tests/validate-hierarchy.test.mjs`, 5/5).

**1.6.0** — 2026-11-30. Hierarchy validation: `scripts/validate-hierarchy.mjs` enforces the provisioning contract (named non-placeholder approvers, non-empty tool allowlists, contractor-lane expiry, valid parents, employee-shown flow rules) and the dashboard Export button applies the same guard. Template fails only on its placeholders, as designed; a filled config passes.

**1.5.0** — 2026-11-30. Dashboard approval queue is now actionable (Approve/Deny → IronBeat `POST /api/approvals/{id}/decide`, verified live; fake id correctly 404s). Parity refreshed to IronBeat v0.12.0 (Web Push closed). aicrm tests verified green at the pinned commit (50/50, sibling clone with deps installed).

**1.4.0** — 2026-11-30. Owner dashboard consolidated onto one page (value-ordered sections, anchor nav, tooltips, aicrm CRM view, system/privacy section); added ROADMAP/VISION/MEMORY/DEPLOY/IDEAS governance docs. No pricing/offer change.

**1.3.0** — 2026-11-30. Added `aicrm` submodule (RealEstateCRMLLC/aicrm @ 517b984, v0.13.1) and integrated it as the owner CRM console: dashboard CRM Pipeline view, scoped `aicrm.*` MCP tools in the hierarchy, `docs/AICRM-INTEGRATION.md`. No pricing/offer change.

**1.2.0** — 2026-11-30. Business-owner dashboard (`dashboard/`), hierarchy config contract (`hierarchy/` + `docs/HIERARCHY-CONFIG.md`), hierarchy-aware onboarding (`onboarding/hierarchy-onboarding.md`), IronBeat parity matrix (`docs/IRONBEAT-PARITY.md`), IronBeat coordination file (`coordination/`). No pricing/offer change.

**1.1.1** — 2026-11-27. Added pilot contract template (`agreements/pilot-msa.md`) + onboarding runbook (`onboarding/pilot-onboarding-runbook.md`). No pricing/offer change.

Prior: **1.1.0** — 2026-11-27. Documentation consolidation + status refresh: added CHANGELOG and `docs/STATUS.md`, refreshed IronBeat platform status to v0.9.0, confirmed submodule pin current. No pricing/offer change.

Prior: **1.0.0** — 2026-11-24. Repo seeded: service definition, hierarchy model, pricing on record, IronBeat submodule (which nests HyperNexus). See umbrella `unitedbeats/CHANGELOG.md` for the consolidation history.
