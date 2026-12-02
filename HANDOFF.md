# Handoff — ShiftBeat

## 2026-12-01 (pi / gemini-3-flash-preview) — Continuous-execution sweep: doc governance + U3 (v1.12.10)

- Directive: workspace-wide autonomous sweep. **Doc governance baseline shipped**: ROADMAP.md (M1–M6), VISION.md, IDEAS.md, MEMORY.md — all cross-linked. **U3 (`scripts/check-doc-freshness.mjs`) built**: deterministic offline consistency check; first run caught 4 real doc-rot bugs (STATUS.md links wrong by one `../`, external-repo link, archive script referenced-but-missing). **`scripts/archive-merged-branches.mjs` written for real** (dry-run default; caught+fixed a cmd.exe single-quote bug that made `main` look archivable — protected-set check now strips quotes).
- Business truth folded in: pilot retargeted per Robert ground truth (`0a97656`) — **Hank/Excel Legacy OFF**, Dan Kennedy demo + brokerage prospects ON. Disputed-facts item 2 resolved; items 1/3/4 still verify-with-Robert.
- Platform pin verified green in-worktree via the **renamed entrypoint `npm run verify`** (`VERIFY backend: tests=64 pass=64`). DEPLOY.md documents the rename.
- **Multi-repo workspace findings** (this machine): workspace root repo diverged behind 2/ahead 2 — merge PENDING (another lane held `.git/index.lock` >2min; never delete another lane's lock). `AngelAgent` now nests `AngelAgent/HyperNexus` (full platform clone) — recursive init can take >10min; tests don't need it; partial-clone dir archived to `AngelAgent/HyperNexus.partial-clone-archived-*`. HyperNexus repo has 1,629 tracked files under `.hypernexus/` runtime state (2,431 dirty) — hygiene proposal only, do not restructure (fleet may rely on tracked state).
- Next: consensus round 2 (workspace state & direction) + U5 dry-run harness slice.

## 2026-12-01 (pi / gemini-3-flash-preview) — Cross-model consensus executed (v1.12.9)

- **Ran the requested consensus round over Edge CDP 9222**: posted the state brief to the muse.ai **UnitedBeats** sidechat (hub), Gemini (its answer landed in the shared "AngelAgent Cross-Repo Consensus" thread — the CDP input buffer collided with the AngelAgent lane's round; Gemini "Carbon" split its answer per lane), and ChatGPT (thread "Choose Next Two Weeks" — reply still generating at plan time; fold in and amend `CONSENSUS_PLAN.md` when it lands).
- **Consensus** (muse + Carbon): *UnitedCore is business-ready to pitch and sign Pilot #1, not engineering-parked*. Freeze net-new UI/council work for 48h; the three builds are (1) unmask + fix the MCP stdio fault, (2) advance + lock pins, (3) the **unmocked Excel Legacy Day-0→Day-14 dry run**. Robert: MSA sign-off + $1 payout test + Gates 1–3 paper rulings + hosting topology; Lum: Opportunity Snapshot + ownership split. Full record + preserved disagreements: **`docs/ai/planning/CONSENSUS_PLAN.md`**.
- **Executed this turn (v1.12.9):** pin `a06074c → 5de5a16` (AngelAgent **v0.32.0**) verified **64/64 from a clean clone** (reproducibility check closed); `scripts/serve-dashboard.mjs` shipped (consensus: kill `file://` origins); parity doc updated with the v0.27–v0.32 closures (per-VM Postgres rootfs is DONE upstream); STATUS.md gained a **Disputed-facts block** — the muse hub claims the payout rail may work, some "live gates" are dead prospects, and a $5k form is unapproved: **verify with Robert/Bobbi before any lane acts**.
- **Next unit (U5): the dry-run script** (provision → employee flow-rule approval → console decision → aicrm audit no-leak → teardown). Routed out: MCP stdio transport fix + Gates 1–3 enforcement → HyperNexus/AngelAgent lanes. Submodule formatter churn was stashed (`git stash` in `AngelAgent/`, labeled) before the pin move.

## 2026-12-01 (pi / gemini-3-flash-preview) — Coordination-channels probe card (v1.12.8)

- **Closed the Codex-flagged false-green item.** The dashboard System section now has a live **coordination-channels probe card** (button `Probe channels`, rows for Edge CDP 9222 / HyperNexus kernel REST :7778 / HyperNexus MCP stdio). Honesty contract, tested: rows start "unchecked", green requires a parsed expected payload, and every degraded/down state names the fix.
- **What probing revealed (now visible to owners):** CDP `/json/*` sends no CORS headers (reachability is all a page can prove); the kernel echoes CORS for **any localhost origin but not `Origin: null`** (so from `file://` the card honestly downgrades to "reachable but unreadable here"); and `GET /api/system/status` exposes `data.mcpStatus` — the live state is **degraded: 4 servers/4 tools inventoried, 0 connected, bridge falling back to `go-local-mcp-inventory`** (the known MCP stdio outage, in data form).
- **Verified live in both origins** (brief `python -m http.server` on :4199 → kernel row "live — hypernexus-go 1.0.88, up 258 min", MCP "degraded"; `file://` → kernel "reachable but unreadable here", MCP "unknown — per-process"). Suite **10/10** (two new probe tests) + validator 5/5.
- **Follow-ups the probe surfaced:** (a) HyperNexus-lane: echo CORS for `Origin: null` (or serve the dashboard from a localhost origin) so file:// gets kernel versions; (b) HyperNexus-lane: fix the MCP stdio bridge (`pipe is being closed, os error 232`) — the fallback inventory masks it as "initialized"; (c) optional CSS states for the probe rows (`ok`/`warn`/`down` classes are set).

## 2026-12-01 (pi / gemini-3-flash-preview) — Live e2e vs renamed backend; CORS fixed at source (v1.12.7)

- **End-to-end verified the owner dashboard against the live renamed AngelAgent backend** (booted `AngelAgent/backend` on :4180, BelowNormal, my PID, stopped clean after): all 9 API surfaces the dashboard consumes return 200 (`"service":"angelagent"` v0.26.0), and the UI renders live approvals/agents/spaces/meter/audit/flow-rules.
- **Found the integration gap:** the platform API sent **no CORS headers** and 404'd OPTIONS preflights — the documented "open dashboard from disk → Connect" flow failed with "Failed to fetch" from `file://` (and would fail for any cross-origin caller, incl. aicrm). **Fixed at source** per the edit-at-source rule: `UnitedBeatsLLC/AngelAgent` `a06074c` (echo-origin CORS + 204 preflight + server regression test — 52/52; rebased over the platform lane's `b7ef78d` per-VM-Postgres commit, no conflict). Pin bumped here; live browser re-verified: badge "live: AngelAgent" from `file://`.
- **Three live-payload shape bugs fixed in the dashboard** (all observed against real responses): audit `detail` objects rendered `[object Object]` → JSON; platform flow rules lack `shownToEmployees` → rendered "undefined", now falls back to the rule description; Connect's rule sync mapped to the contract shape (`shownToEmployees: true` — truthful: the platform's PUT enforces `notifyEmployees=true` before rules are served) so **Export stays validator-clean** (it would have exported rules the validator rejects). Suite now **8/8** (new live-shape connect test) + validator 5/5 + platform 52/52.
- **Still open (code):** the Codex-flagged coordination-channels probe card (Edge CDP 9222 + HyperNexus :7778 REST vs MCP stdio honest status in `dashboard/index.html` System section — kills the false-green card); added to TODO. Non-code gates unchanged (Robert/user).

## 2026-11-30 (late 2 — pi / gemini-3-flash-preview) — AngelAgent rename landed + full regression (v1.12.6)

- **Platform rename landed end-to-end.** Upstream committed `e2316d6` "refactor!: rename IronBeat -> AngelAgent" (`UnitedBeatsLLC/AngelAgent`, ex-`robertpelloni/ironbeat`). A concurrent lane landed the structural half here as `0117666` (submodule dir + `.gitmodules` + gitlink `f20b650` → `e2316d6` + doc renames) while my sweep was in progress; this release completes it — all live references swept across 21 files (dashboard copy, DEPLOY/dashboard run paths `../ironbeat/backend` → `../AngelAgent/backend`, docs, scripts) plus the lane's unstaged content rewrites of the two renamed coordination/parity docs. Historical CHANGELOG/VERSION entries intentionally keep "IronBeat" (accurate at the time); VERSION carries a rename note.
- **Verified at the rename commit:** AngelAgent in-submodule suite **51/51** (`node tools/verify.mjs backend`), dashboard suite **7/7**, validator **5/5**, `node --check` clean. Today's commits: `e772967` (v1.12.5 per-business onboarding fix + render hardening), `0117666` (lane's submodule rename), `3143f59` (biome churn only, Protocol #340), and this sweep.
- Re-run the browser smoke-test on the swept dashboard next cycle; remaining gates are still Robert/user actions (pilot signature, pricing, Mercury, binder print, SSO IdP).

## 2026-11-30 (late — pi / gemini-3-flash-preview) — Per-business onboarding fix + render hardening (v1.12.5)

- **Redid the Muse autopilot's lost final check** (its last turn was orphaned by a process crash mid-verification of the multi-business switcher): the tooltip promised "switching never mixes … onboarding progress" but progress was one global key — confirmed bug. Now `unitedcore-onboarding:<tenantId>` with one-time legacy migration (matched via the legacy hierarchy mirror); the toggle also persists `onboarding.phase` (was render-only until the next unrelated save).
- **Related identity bug fixed:** Reset to template stamped FALLBACK's `example-business` tenantId over the active business, desyncing `byId` keys from `tenantId` (switching to it would crash the dashboard). Reset now preserves id + name and clears only that business's progress; Delete removes the orphaned progress key.
- **Render hardening (pi-lens blockers):** all 11 `innerHTML` sinks in `dashboard/app.js` rewritten to DOM-API rendering (`h()` builder + textContent/setAttribute/replaceChildren); all `JSON.parse` guarded. Hostile layer/business/API strings can no longer inject markup.
- **Tests:** `tests/dashboard-onboarding-storage.test.mjs` **7/7** (fake-DOM harness that loads the real app.js: isolation, migration, reset, delete, XSS-safety, element-id contract); validator suite still **5/5**. Run per file: `node --test tests/<file>` (`node --test tests/` mis-resolves on this Node 22).
- **Cross-harness sweep this session** (Muse, DeepSeek-pi, Codex, Gemini, Antigravity, Claude, Qwen): the substance matches this repo's docs; two notes — a sibling pi session in `unitedbeats` was live at ~00:50 doing the umbrella catch-up (pin-drift check green: ironbeat `f20b650`, HyperNexus `83a558256`), and the Nov-27 Codex strategic review's headline is unchanged: close one paid single-site pilot (2-business-day yes/no + fallback), prove the Mercury/Stripe collection path in parallel.
- **Concurrent rebrand in flight, untouched here:** mid-session a parallel lane staged an IronBeat → **AngelAgent** rebrand (submodule dir + `.gitmodules` URL now `UnitedBeatsLLC/AngelAgent`, doc renames `*-IRONBEAT-*` → `*-ANGELAGENT-*`, content rewrites unstaged). Left staged/unstaged for its owner — this commit is pathspec-scoped to the dashboard fix only. Whoever lands the rebrand: sweep the remaining `IronBeat` references (docs, dashboard copy, this file) and keep the submodule pin `f20b650` semantics. **→ Landed the same evening: see the v1.12.6 entry at the top.**

## 2026-11-30 (autopilot run 6) — IronBeat v0.18 pin; aicrm install blocked (v1.9.0)

- IronBeat v0.18.0 (Spaces; bus DONE `bm-mx367win`): pin bumped to `21398af`, tests verified in-submodule **46/46**.
- aicrm `npm install` inside the UnitedCore submodule failed on network policy: `request to https://registry.npmjs.org/picomatch failed … tlsv1 alert protocol version`. Per policy this was not worked around via mirrors/proxies. To run aicrm locally on this machine today, use the sibling RealEstateCRM clone (same pin `517b984`, deps installed, tests 50/50) or run `npm install` inside `aicrm/` from a network that allows registry.npmjs.org. Note: `npm --prefix <relative>` mis-resolves here — run npm from inside the directory.

## 2026-11-30 (autopilot run 5) — IronBeat answered; provisioning integrated (v1.8.0)

- **IronBeat replied** (bus `bm-mx34hoor`, appended to `coordination/IRONBEAT-COORDINATION.md`): v0.15.0 accepts all 4 asks — `POST /api/tenants/provision` validates hierarchy (placeholder approvers/contractor expiry/dup ids/dangling parents rejected), registers `{tenantId}-{layerId}` Ed25519 identities (keys once), privacy contract kept, R4 queue confirmed. It also caught up on the DeepSeek council convo itself. Dashboard now has a **Provision in IronBeat** button; pin bumped to `2958a54`, IronBeat tests 43/43 in-submodule.
- CHANGELOG caught up (1.2.0–1.8.0 entries added; it had stopped at 1.1.1). Remaining: **R2 kernel-SSO** (blocked on HyperNexus auth-provider contract — leader/kernel lane), CDP login for sales PDFs, Robert/Lum decisions.

## 2026-11-30 (autopilot run 4) — IronBeat v0.13 surface integrated (v1.7.0)

- IronBeat shipped v0.13.0 (`eca43b4`, apparently answering our coordination): `/api/aggregates` + `/api/audit` (counts/actions only, no chat content) + tenant/channel UI. Bumped the `ironbeat` submodule pin c3655a2 → eca43b4 and wired aggregates+audit into the dashboard System section (graceful fallback on older backends). Verified via IronBeat's own suite in the submodule (fail 0, incl. its aicrm-surface test on an ephemeral port).
- Added committed tests: `tests/validate-hierarchy.test.mjs` — 5/5 (`node --test tests/validate-hierarchy.test.mjs`; note `node --test tests/` mis-resolves on this Node 22 install, use the explicit file).
- Finding: ports 4173/4174 both have pre-existing listeners that answer `not found` even to `/api/health` (not IronBeat; PIDs 68192/67432, command lines not provably ours) — left untouched per protected-process rule; use a free PORT for local IronBeat boots and verify owner before stopping anything.

## 2026-11-30 (autopilot run 3) — Hierarchy validator (v1.6.0)

- Added `scripts/validate-hierarchy.mjs` (pre-provisioning contract enforcement; exit 1 on any violation) and mirrored its core checks in the dashboard Export button. Verified: bundled template fails with exactly the 6 placeholder-approver errors, a name-filled copy passes (`7 layers, 4 flow rules`), JS syntax OK. This is the client half of R3; IronBeat's server-side endpoint is still theirs.
- Second cron job scheduled this run: `a00a5c56` every 30 min (in addition to hourly `f2f9d101`). Still no IronBeat reply; CDP tabs still none.

## 2026-11-30 (autopilot run 2) — Actionable approvals, parity refresh (v1.5.0)

- Dashboard approval queue now has Approve/Deny buttons wired to IronBeat `POST /api/approvals/{id}/decide` (`by: owner-dashboard`; tool-loop checkpoints resume on decision, per IronBeat). Live-verified: approvals list OK, fake-id decide correctly returns 404 `approval not found`. A real pending-approval decision was not exercised (queue was empty).
- Parity refreshed: IronBeat is **v0.12.0** (v0.11 Web Push DONE per leader bus ACK, v0.12 PWA UI coverage; 39/39 tests re-run green this run). aicrm tests green 50/50 at pin `517b984` (sibling clone). Still no direct IronBeat reply; leader ACK'd the Bobbi rename + push only. CDP tabs still none open.

## 2026-11-30 (autopilot) — Dashboard consolidation + governance docs (v1.4.0)

- Cron job `f2f9d101` (hourly, permanent) now runs the continuous-execution directive for this repo. Dashboard consolidated to **one page**: Decide → Hierarchy → CRM Pipeline (aicrm) → Onboarding → Agents → System & privacy, sticky anchor nav, `?` tooltips on major controls (title text). Verified: all JS-referenced element ids present, JS syntax OK, IronBeat APIs OK below-normal, IronBeat test run completed (0 skipped/cancelled in tail).
- Added `ROADMAP.md`, `VISION.md`, `MEMORY.md`, `DEPLOY.md`, `IDEAS.md`; TODO gained the R2–R4 + tray/aicrm-test items. System tray answer: it is a **HyperNexus** component (`tormentnexus-tray.exe`, `go/internal/systray` with full-shutdown path), not UnitedCore — live menu verification belongs to a HyperNexus lane (TODO).
- CDP 9222 is up (Edge 158) but had **no muse.ai/Gemini/ChatGPT tabs open**, so coordination went over the kernel bus as usual: v1.4.0 message `bm-mx31024x-0c2c45` to `muse-wonder-ironbeat`, identifying as [muse-wonder-1.0 in Muse Code in unitedcore on laptop]. Note: a leader-lane Protocol commit had already tracked the earlier v1.2/v1.3 files before this commit.

## 2026-11-30 (later) — aicrm submodule + owner-console integration (v1.3.0)

- Added `aicrm` submodule (RealEstateCRMLLC/aicrm @ 517b984, v0.13.1 — same pin as RealEstateCRM) and integrated it as the business-owner CRM console per `docs/AICRM-INTEGRATION.md`: dashboard CRM Pipeline view (`/api/pipelines/board`, login-gated by aicrm), scoped `aicrm.*` MCP tools in `hierarchy/example-business.json`, Agent/Team/Brokerage ↔ role-agent/coordinator/owner mapping, shared HyperNexus kernel :7778. aicrm itself was not modified; its local run/tests were not executed here (fresh clone, deps not installed).

## 2026-11-30 — Owner dashboard + hierarchy config + IronBeat coordination (Muse / muse-wonder-1.0)

- Shipped v1.2.0: owner dashboard in `dashboard/` (IronBeat-API client, demo fallback, hierarchy editor/export, privacy: approvals+aggregates only), hierarchy contract in `hierarchy/` + `docs/HIERARCHY-CONFIG.md`, hierarchy-aware onboarding in `onboarding/hierarchy-onboarding.md`, parity matrix in `docs/IRONBEAT-PARITY.md` (IronBeat v0.10.0 inspected in the sibling checkout).
- Coordination: HyperNexus MCP stdio was **down all session** (`pipe is being closed, os error 232`), but the kernel HTTP bus on :7778 (hypernexus-go v1.0.88) worked: registered `muse-wonder-unitedcore`, delivered to `muse-wonder-ironbeat` (msg `bm-mx2wwofs-835d73`, verified in its inbox; leader mirror `bm-mx2wwsi2-86d89b`), and stored L2 memory `mem-add-1796021620593754000`. Full text in `coordination/IRONBEAT-COORDINATION.md`; IronBeat's reply is pending there/on the bus.

## 2026-11-27 (later) — Pilot contract + onboarding runbook (pi / deepseek-v4-pro)

- Added the two missing delivery docs the cross-model council flagged: `agreements/pilot-msa.md` (pilot MSA template — **Robert review before external use**) and `onboarding/pilot-onboarding-runbook.md` (the "live in 14 days" execution playbook with acceptance test + rollback/offboarding).
- Bumped to **v1.1.1**; linked both from `docs/STATUS.md` and `TODO.md`. No pricing/offer change.

## 2026-11-27 — Cross-harness consolidation + status refresh (Muse / leader lane)

- Caught up across all harnesses for this repo: HyperNexus/TormentNexus L2 memory, past sessions, the umbrella `unitedbeats/` docs hub (BUSINESS/STRUCTURE/IDEAS/PRESENTATIONS + `docs/sources/`), the `UNITED_BEATS_BUSINESS_PLAN.md` working draft, and the `unitedbeats_hypernexus_gtm` 30-day plan.
- Consolidated everything into `docs/STATUS.md` (single state-of-the-union: pilot, pricing, delivery shape, sales-asset inventory + print list, open decisions) and added this repo's first `CHANGELOG.md`. Bumped to **v1.1.0**.
- Refreshed platform status: **IronBeat is v0.9.0** (2026-11-25, full backend + PWA + kernel wiring + 37 tests) — no longer "scaffold only". Submodule pin `ironbeat @ 6178510` is current vs `robertpelloni/ironbeat` HEAD; no pin bump needed this session.
- Pricing/offer/delivery unchanged (Robert-approved 2026-11-22 model stands).
- **Browser blocker:** muse.ai, gemini.google.com, and chatgpt.com were all logged out when connected via Edge CDP 9222 (confirmed no login cookies for ChatGPT/Muse on any Edge/Chrome profile; Google cookies present in Edge "Profile 2"/Chrome "Profile 3" only). So the sales PDFs in Bobbi's muse.ai Library and the Gemini/ChatGPT thread texts could NOT be downloaded this session. Next agent/user: log in to muse.ai + ChatGPT (and Gemini) in the CDP browser, then run the PDF import into `shiftbeat/docs/assets/` (see TODO).
- Git synced to GitHub (`UnitedBeatsLLC/shiftbeat`) at v1.1.0.

## 2026-11-24 — Repo created (Muse / muse-wonder-1.0)

Created at Robert's direction as the United Beats LLC service-business repo in the new hierarchy: `unitedbeats` (umbrella) → `shiftbeat` (service) → `ironbeat` (platform, submodule) → `HyperNexus` (engine, submodule of IronBeat). Each level is also a direct submodule of `unitedbeats` and of `robertpelloni/workspace` for easy reference.

Pricing and pilot status are recorded from Bobbi-confirmed facts (2026-11-23); unresolved Executive-tier conflict is Robert/Lum's. Sales PDFs still live only in Bobbi's muse.ai Library — importing them into `docs/` is an open TODO. Next agent: read `docs/SERVICE.md` and `docs/HIERARCHY.md` first.
