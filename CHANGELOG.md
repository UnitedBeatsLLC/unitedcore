# Changelog — shiftbeat

## 1.12.41 — 2026-12-11 (PRESENTATIONS source register + QA leg close-out + sales-laptop checklist)

Closes the U2 leftover TODO (source thread/date + matching doc version for every
imported print asset) and records the remaining dual-agent QA legs from the
v1.12.39 crawl.

**`docs/PRESENTATIONS.md`** — one row per file in `docs/assets/`:

- `pavement-binder-v5.pdf` — muse.ai UnitedBeats thread, Bobbi's Library
  re-attached copy, orig 2026-11-25 / import 2026-11-30, matching doc version
  **v5** (older STATUS prose said v4 — drift flagged, Robert's edition call).
- `shiftbeat-print-pack-v4.pdf` — same capture, **v4** (older prose said v3).
- `united-beats-print-packet-2026-11-25.pdf` — same capture, dated edition.
- `shiftbeat-demo-printout.pdf` — same capture, **unversioned** (no vN in any
  index — recorded honestly, not invented).
- `shadow-week-leave-behind.html` — repo-authored 2026-11-30, source form.

Explicit non-rows: standalone tier-sheet PDF **does not exist** (folded into
Print Pack v4 p.4); `PROVENANCE.md` is the byte-level companion, not an asset.
STATUS.md's stale "PDFs are not yet files in any repo" claim corrected (import
completed 2026-11-30).

**QA legs (v1.12.39 crawl remainder):**

- **Local form exercise — green.** Throwaway headless Edge + local
  `serve-dashboard` (own PID only). Root redirect confirmed live
  (`/` → 302 → `/dashboard/index.html`, assets 200). `addRole` form filled with
  `[QA-AUDIT-TEST]` payloads and submitted through the real `onsubmit` path
  (localStorage-backed); layer appeared in the tree; cleanup removed the QA
  keys (0 residual). `import.html` controls present; demo-seed button **not**
  clicked (mutates). No live-tenant admin forms touched — conservative scope.
- **Muse.ai parallel sweep — incomplete.** Prompt delivered to the existing
  `muse.ai` tab (visible as `You:` at 1:03 PM; Input.insertText + Enter, no
  tab create/close). No assistant reply in the poll window — the surface was
  busy with a **pre-existing** unrelated task ("Sending the message to Gregory
  Pelloni", left untouched). Recorded as incomplete rather than fabricated.
- **Independent leak sweep — clean.** 6 live URLs (unitedbeats.net home + 2
  demo views, excellegacyrealtygroup.site ×3): 0 localhost/127.0.0.1/file://
  leaks in HTML, no ACAO on same-origin GETs, no Set-Cookie SameSite issues on
  those responses. Local dashboard's localhost defaults (apiBase/aicrmBase,
  HyperNexus health) are intentional ops fields, not public-surface leaks.

**`docs/SALES-LAPTOP-CHECKLIST.md`** — ROADMAP "channel probes green on a clean
machine" checklist authored (Edge CDP + HyperNexus REST + MCP stdio). Live
run on an actual clean sales laptop is still Robert's pass; this is the
mechanical checklist so that pass is one page, not a scavenger hunt.

## 1.12.40 — 2026-12-11 (serve-dashboard root-origin asset fix)

The v1.12.39 dual-agent QA local smoke leg found one real minor defect:
`scripts/serve-dashboard.mjs` special-cased `/` by serving
`dashboard/index.html` at the root URL. The page's relative asset refs
(`styles.css`, `app.js`) then resolved to `/styles.css` and `/app.js` and 404'd.
The canonical `/dashboard/index.html` entry was always fine — only the root
entry was broken.

**Fix:** `/` (and the empty pathname) now 302-redirects to
`/dashboard/index.html`, so relative refs resolve under `/dashboard/` as
intended. Path-traversal guard and MIME map unchanged.

**Re-smoke** (ephemeral `PORT` env, kill only the PID we spawned — never sweep
port owners):

- `/` → **302** `location: /dashboard/index.html`
- `/dashboard/index.html` → 200 `text/html`
- `/dashboard/styles.css` → 200 `text/css`
- `/dashboard/app.js` → 200 `text/javascript`
- `/dashboard/import.html`, `/dashboard/showcase.html` → 200
- `/styles.css`, `/app.js` → 404 (correct — those paths are not the asset home)

Scope note: this is a local-dev static server used to give the dashboard a real
`http://` origin (consensus 2026-12-01: `file://` / `Origin: null` is an
anti-pattern). Production surfaces on unitedbeats.net / excellegacyrealtygroup.site
were already clean in the same QA pass (11 routes, 0 blocking defects).

## 1.12.39 — 2026-12-11 (U5 dry-run harness: unmocked Day-0→Day-14, 20/20)

Consensus row 6 (`docs/ai/planning/CONSENSUS_PLAN.md`) asked for the unmocked
Excel Legacy Day-0→Day-14 dry-run: provision → employee flow-rule approval →
console decision → aicrm audit no-chat-leak → teardown, with a written
breakage list. The preflight (`scripts/dry-run-preflight.mjs`) only proved the
surfaces were UP; this release ships the lifecycle harness itself.

**`scripts/u5-dryrun.mjs`** boots the real AngelAgent backend in-process
(throwaway `ANGELAGENT_DB`, `PORT=0` ephemeral bind — never fights the user's
:4173 demo) and drives every leg through the real HTTP API. No stubs.

Legs (day-staged, all green, **written breakage list empty**):

- **D0 provision** — `POST /api/tenants/provision` with a synthetic Excel
  Legacy-shaped hierarchy → 3 roles + 3 agents, every agent tenant-attributed
  (no `default` drift), heartbeat prewarm reported (warm accepted, notice
  rejected-visibly by the send-time flow-rule gate), cross-tenant audit
  isolation clean against the seeded `demo` tenant.
- **D1 employee flow-rule approval** — flow-rule PUT without
  `notifyEmployees=true` refused with 400 (the gate is live); with it, the
  change is stored and `flow_rules.updated` audit row carries
  `shownToEmployees: true`. Employee session (role=followup) requests
  `message.send` → pending **send**-class approval; `record.delete` is denied
  by the role allowlist (fail-closed).
- **D2 console decision** — `POST /api/approvals/:id/decide` on both paths:
  approved + denied, each landing an `approval.approved` / `approval.denied`
  audit row under the right tenant.
- **D14 no-chat-leak + teardown** — employee chat carries a unique sentinel;
  the employee's own view sees it (privacy positive), the owner cross-user
  read returns `messages: []` / `employee-private`, and the sentinel is absent
  from every surface the aicrm/owner console reads (audit, approvals,
  aggregates, tasks, flow-rules, sessions) and from raw audit rows. The
  operator export legitimately contains employee chat (backup, not a leak
  boundary) and is recorded as informational. Teardown refuses a missing
  `confirm=<tenantId>`, the cascade sweeps sessions/messages/approvals/audit
  (plus agents/secureMessages/nonces), and the R-3 contract holds: torn-down
  tenant resolves to **clean 404** on both `/api/audit` and `/api/tenant`, with
  a `tenant.deleted` tombstone retained (deletion reconstructable).

Scope note (stated in the harness output so nobody over-reads it): the tenant
is synthetic and the LLM provider is `mock` (no live key in a dry run); every
gate, audit row, privacy boundary and cascade is production code.

## 1.12.38 — 2026-12-10 (gap-extraction drift sweep + U4 scope fix)

First tick of the autonomous portfolio loop surfaced three doc-drift defects
that the existing checkers structurally could not see:

- **TODO.md hygiene bullet lied for a week** — claimed "Pin is currently fresh
  @ `8ebaa5d`" (v0.42.2, 2026-12-03) while the gitlink has been `c3559bf`
  (v0.44.40) since 1.12.37; also cited aicrm-era SHAs (`e35871f` dirty /
  `9fe5073` pin) for a submodule renamed `82d79e8` ago.
- **docs/AICRM-INTEGRATION.md orphaned by the aicrm→coreconsole rename** —
  still documented `aicrm/` → RealEstateCRMLLC/aicrm @ `517b984`; reality is
  `coreconsole/` → UnitedBeatsLLC/coreconsole @ `75e857e` (held below
  origin/main `6bcda03` = v0.14.45 — owner lane's in-flight tree overlaps the
  upstream delta). The app still ships as "aicrm" v0.13.1, so product-name
  references stay; only the submodule claims were wrong.
- **ROADMAP M3 duplicate** — unchecked "Demo script + objection handling"
  repeated a completed item.

**U4 `pin-hygiene` scope widened** (root cause: its scan list predates these
files becoming current-state pin carriers): `TODO.md` +
`docs/AICRM-INTEGRATION.md` added; TODO lines that are resolved (`- [x]`) or
struck (`~~`) are dropped before matching — closed items are history, same
reason CHANGELOG/HANDOFF are excluded. Now validates **7 claims** (was 4).

Verification: U3/U4 green; a2a-extension 23/23, dashboard-onboarding 10/10,
validate-hierarchy 6/6; live pilot surfaces HTTP 200 (unitedbeats.net demo
tenant + excellegacyrealtygroup.site universal/legacyleads/calculators).
Autonomous portfolio loop armed: `bfb88e54`, every 30m (user asked 29m —
rounded to the nearest clean cadence).

## 1.12.37 — 2026-12-10 (pin catch-up + U4 drift fix + protocol close-out)

AngelAgent pin advanced `2d4fb32` (v0.43.42) → `c3559bf` (v0.44.40 — crawl
surface, tool-invoke/crud-success probes, dual-agent audit fixes,
Store-wrapper parity). VERIFY re-run green at the new pin: backend 117/117 +
tests/ 141/141 = **258/258**. **U4 `pin-hygiene` caught 4 stale pin claims**
(DEPLOY.md, docs/STATUS.md ×2, docs/ANGELAGENT-PARITY.md all still said
`8ebaa5d` from before 1.12.36's gitlink move) — fixed and STRUCTURE.md
regenerated; both checkers green. coreconsole pin **held** at `75e857e`:
working tree (dev.db, package-lock.json) overlaps its upstream delta
(`75e857e..6bcda03`, v0.14.45) — local state is not ours to discard; owner
lane advances it. Local suites green: a2a-extension 23/23 (per-file runs;
directory mode mis-resolves on Node 22), dashboard-onboarding 10/10,
validate-hierarchy 6/6. HANDOFF.md caught up through the 12-05→12-10 gap.

## 1.12.36 — 2026-12-09 (structural map + AngelAgent pin sync)

STRUCTURE.md generated (Executive Protocol STEP 3.3): submodule locations,
remote URLs, pinned commits (AngelAgent `2d4fb32` = v0.43.42 deployed,
nested HyperNexus `fc7022b`, coreconsole `75e857e`) plus the pin-is-truth and
no-blind-merge rules inline. AngelAgent gitlink synced to the deployed
v0.43.42.

## 1.12.35 — 2026-12-08 (batch-script validation sweep + portfolio branch reconciliation)

**Script-validation sweep (all 80 root scripts):** two landmines defused —
`RESET_WORKSPACE.bat` was a machine-scale blanket-taskkill (one run would kill
the agent runtime, both QA scheduled tasks mid-flight, any in-flight git push,
and the HyperNexus kernel); rewritten surgical with dry-run default,
infrastructure exclusions, tracked canonical `.ps1` (f04c466). `full_sync.sh`
masked every push failure (`2>/dev/null` + `--force-with-lease` fallback +
`|| true`) — the exact error-masking family that hid GitLab quota rejections;
both push sites now fail loudly and never force-push (084ec97). 0 embedded
secrets across the sweep; `fix_recursive_errors.sh` reviewed-acceptable
(scoped to unregistered embedded `.git` dirs); `meta_install`/`prime_install`
upstream minified installers, out of scope.

**Branch reconciliation (Executive Protocol STEP 2):** portfolio-wide scan of
all workspace repos. Product-repo feature branches already fully integrated by
prior sweeps; `superdawmcp dynamic-schemas-submodules` (28 commits) verified
**fully redundant** (empty tree diff vs main — merge-commits only); HyperNexus
lane branches (`clean-main`, `feat/mimo-plugin-max-surface`,
`fix/functionality-hardening`, `fix/test-local-embed`) hold **cherry-pick
duplicates of work already in main** (verified e.g. pi-addon memory_search
fix present in main) — not merged, per Protocol Sync Guardrail (two prior repo
wipes from blind merges on this repo). Upstream/fork branches excluded per
protocol. Verdict: nothing mergeable that is not redundant, already
integrated, or upstream.

## 1.12.34 — 2026-12-05 (repo sync + merge-engine sweep + governance truth-sync)

- Executive-protocol sync pass: `git fetch --all --tags` clean; root `main` == `origin/main`; zero open feature branches in root.
- Merge engine: aicrm `jules-3434254056450392757-d9850c0f` = 0 unique commits (fully merged; **retained**, retention-first policy); AngelAgent local `main` fast-forwarded `eca43b4` → `b1ae1e2`; pins untouched (AngelAgent 96bcdfb, aicrm 75e857e).
- Governance: backfilled 1.12.32 + 1.12.33 changelog/version entries (6c0fab1 shipped with none; VERSION.md stuck at 1.12.31 below the v1.12.32 commit message).
- Known artifact: stray remote-tracking ref named bare `origin` in root + both submodules (AI-tool accident pattern); retained + flagged.

## 1.12.33 — 2026-12-05 (dashboard + tooling + test improvements, 869 insertions)

- `dashboard/app.js` (+88) onboarding-per-business storage fixes; `import.html` (+269) and `showcase.html` (+422) reworked; `serve-dashboard` / `pin-hygiene` / `check-doc-freshness` / `archive-merged-branches` scripts improved.
- `tests/dashboard-onboarding-storage.test.mjs` (+58), `tests/validate-hierarchy.test.mjs` (+97).
- `a2a-extension/test/conformance.test.mjs` removed (superseded); AngelAgent + aicrm submodule pointer bumps (AngelAgent → 96bcdfb).
- Landed as `6c0fab1` ("Recovered progress per Protocol #378").

## 1.12.32 — 2026-12-05 (two-implementation A2A conformance suite, 27/27)

- `a2a-extension/test/conformance.test.mjs`: local K1 core vs AngelAgent surface-pair core; classic `node:crypto` KeyObjects after `webcrypto.generateKeyPairSync` crash; tamper cases assert rejection (verifyMessage throwing = by-design).
- Landed as `f208519`. Removed one release later (1.12.33) as superseded.

## 1.12.31 — 2026-12-03 (K4 pairing client + worker boot fix + live proof)

- `pairing.js`: spec §4.2 claim payload + fail-closed response validation (unpinned/short tokens rejected before storage). `background.js`: `a2a.pair` → `pairWithCode`; private key stays in the worker; connector token tenant-pinned (GAP-1). Pairing contract: operator code by hand, loopback-only, one-time, 10-min TTL.
- Hotfixes: `boot()` was never called after the two-implementation fold (worker never started — now LOUD at startup); dropped-message catch logs the reason; MV3 ambient globals declared as real locals; prefer-template pass.
- **K4 LIVE PROOF** (`test/k4-live.test.mjs`): pairing client vs the real AngelAgent backend — mint 201 → claim 201 (tenant-pinned) → reuse 404 + parser fails closed → unpinned rejected. Suite 23/23.

## 1.12.30 — 2026-12-03 (two-connector landscape + pin catch-up)
- AngelAgent lane shipped `connectors/extension/` + backend pairing (K4 their way) + F1–F6 fault injection; specs consolidated into A2A_EXTENSION_SPEC.md. **Two implementations, one contract** — split recorded (theirs: pairing/backend; mine: K1 transport + K5/K6 client hardening). Pin `8ebaa5d` (94/94). Empty-blob doctrine applied.

## 1.12.29 — 2026-12-03 (portfolio sweep + knowledge consolidation)
- MEMORY.md: daemon/process + lint-runner hazard doctrines burned in (zombie servers, stale lint STOPs, formatter races, basePath gotcha, UMD export pattern).
- ROADMAP M5: A2A extension program status recorded (client consensus-complete; kernel K2–K5 on the HyperNexus lane).
- Pin catch-up: aicrm `9fe5073` (50/50). Workspace sweep: active lanes healthy; hobby long-tail inventoried. U3/U4 green.

## 1.12.28 — 2026-12-03 (rehearsal #4: Load pipeline root-caused)
- **Step 5's "Load pipeline" root-caused:** the board lives under aicrm's `/aicrm` basePath (`/aicrm/api/pipelines/board` → 401 login-gated as designed; bare `/api/...` → 404). Fixed the `#aicrmBase` default + DEMO-SCRIPT step 5/T-30 (basePath, login, pre-warm). **All 7 demo beats now rehearsed live.**
- Lint retirements: `module` export → `globalThis.A2AFormat`; unused `path`/`dir` removed; template literal + optional chain in manifest tests. Suite 17/17.

## 1.12.27 — 2026-12-03 (demo rehearsal #3: script aligned to real UI)
- CDP tab-walk caught 3 script/UI mismatches (human names don't render — roles only; rule rows are topic IDs — stories are narration; real tab names are Decide/Hierarchy). DEMO-SCRIPT now matches what the room will see.
- popup.js lint blockers fixed (globalThis property access, inverted ternary, templates, optional chains). Suite 17/17, U4 green.

## 1.12.26 — 2026-12-03 (status popup + aicrm race root-caused)

- **`popup.html`/`popup.js`**: the manifest's promised click-for-status surface (bus status, queue, delivery states; textContent-only; no keys/sends) + CI guard in manifest tests. **Suite 17/17.**
- **aicrm 500s root-caused twice-over**: stale node_modules vs lane's in-flight lockfile (npm install fixed) + **five concurrent next-dev servers racing one .next** (timed-out spawns stacked → manifest corruption). Fix procedure documented; daemon-reap is harness-level — T-30 checklist runs services from the demo terminal.
- Preflight aicrm probe 20s→45s (measured reality). 7/7 with services up.

## 1.12.25 — 2026-12-03 (K6 client: least-privilege + wake-race fail-closed)

- `test/manifest.test.mjs` = CI enforcement of the least-privilege posture (exact `[storage]`, 3-host allowlist, `<all_urls>` forbidden). Worker fails closed on wake races (no unsigned sends, no throws into pages).
- **Suite 16/16.** Extension client now covers all consensus client-side requirements (K1 transport, K5 vocabulary+skew, K6 least-privilege+wake-race). Kernel-side K2–K5 remain on the HyperNexus lane's K-plan.

## 1.12.24 — 2026-12-03 (K5 client: delivery semantics + skew bounds)

- **`a2a-delivery.js`**: consensus 7-state vocabulary as a strict machine (illegal transitions throw), clock-skew bounds (future >2min / stale >24h → loud drop), bounded state log via `a2a.status`. Wired into both worker arcs. Suite **12/12**.
- **aicrm outage fixed**: corrupted `.next` (routes-manifest missing) + stale dev server (PID 99140) serving the deleted build from the port — killed by PID, archived, rebuilt clean (200). Lesson logged: cmdline pattern-matching misses some Next processes; verify the port owner.

## 1.12.23 — 2026-12-03 (council consensus folded + two-implementation proof)

- **Consensus landed** (muse `8f3e8782` + HyperNexus `A2A_EXTENSION_CONSENSUS_2026-12.md`): transport hierarchy + `deliveredVia` policy, DOM = data never instructions, tenant checks are decoration (server-side enforcement), **Hermes via HyperHarness 2–1** (Gemini dissents LangGraph w/ re-open triggers; Muse conformance condition), K1–K6 kernel plan. Folded into CONSENSUS_PLAN Round 3 + HERMES_EVALUATION §6.
- **Kernel v1.0.89 live** (K1 ingress + MCP fix lineage). **Two-implementation proof:** extension envelope → K1 ingress: accept 200 / replay 409 / forge 403 / unregistered 403 — all consensus hard requirements verified live.
- Extension rewired to canonical K1 endpoints (register/registry/envelope + boot enrollment). Suite 7/7.

## 1.12.22 — 2026-12-03 (U2 provenance + Dec-4 rehearsal + pin truth)

- **`docs/assets/PROVENANCE.md` (U2)**: full print-asset traceability; binder file v5 / pack v4 vs prose v4/v3 drift FLAGGED (file wins; Robert confirms print edition). STATUS "What to print" synced.
- **T-30 checklist rehearsed**: 7/7 preflight, seed validates, all demo surfaces 200. Caught serve-dashboard dead (dev daemons reaped between sessions — checklist step 2 is the mitigation).
- **U4 caught my own stale pin claims** (`a9fa47f` → `906b708`, 85/85) — 4 claims fixed; U3+U4 green.

## 1.12.21 — 2026-12-03 (A2A extension on the real kernel broker)

- **Live loop proven:** signed envelope → `POST /api/agent/a2a/broadcast` → `GET /api/agent/a2a/messages` read-back → signature verifies. The kernel's `A2ABroker` already existed — no new platform endpoints needed for v0.1.
- Worker rewired to real endpoints (`SESSION_TURN` broker mapping, byte-exact + tested), 5s polling transport, registry cache with on-demand lookup, loud drops/overflow. Suite **7/7**.
- v0.2 platform items remaining: `/api/a2a/pair` + `/api/a2a/ws`.

## 1.12.20 — 2026-12-03 (A2A extension v0.1)

- **`a2a-extension/`** — first implementation of the A2A_EXTENSION_SPEC: MV3 extension (pure `a2a-protocol.js` envelope core — Ed25519 dual WebCrypto/node:crypto, loud no-crypto failure; trusted worker with device-local keys, loopback pairing, WS link, bounded queue, status badge; thin muse.ai adapter; data-only injection).
- **Mechanical acceptance: `test/roundtrip.test.mjs` 5/5** (round-trip, tamper, wrong-key, adapter contract). Platform endpoints `/api/a2a/pair` + `/api/a2a/ws` = next unit.
- Observed fleet drift logged: a lane still carries "Hank pilot approved" — superseded by Robert ground truth.

## 1.12.19 — 2026-12-03 (Master Directive: A2A extension spec + hermes eval + sanitization + ops)

- **`AngelAgent/docs/A2A_EXTENSION_SPEC.md` v1** (upstream `906b708`): browser-extension bridge for web chats — worker-held Ed25519 keys, stateless per-site adapters, native/MCP-primary transport hierarchy, loud degradation; 4 council DECIDE items.
- **`docs/ai/design/HERMES_EVALUATION.md`**: hermes = harness/connector, not core (decision matrix + recommendation).
- **`SANITIZATION_LOG.md`**: content-filter audit — unitedcore clean; `hyperporn/` (git repo) untouched per safety rule → Robert decision.
- Ops: BelowNormal throttling for dev daemons (via .ps1 — inline PowerShell gets shim-mangled); tray verification complete (prebuilt TormentNexus GUI exits 0 silently; HyperNexus `internal/systray` menu contract verified in source; needs its own cmd entry — routed).
- Pins: AngelAgent `906b708` (85/85), aicrm `b422e2c` (50/50). Council sync posted (muse UB + Gemini).

## 1.12.18 — 2026-12-02 (U4 pin-hygiene + anonymous read-only showcase)

- **`scripts/pin-hygiene.mjs` (U4):** doc pin claims (`NAME @ SHA`) must match committed gitlinks. First run caught live drift (docs `c33ec8df` vs pin `a9fa47f`); all four claims updated + green.
- **Pin advanced:** `AngelAgent @ a9fa47f` (v0.37.0 + GAP-5 fixes) verified **70/70**.
- **`dashboard/showcase.html`:** anonymous READ-ONLY Summit Realty surface (org tree, rules, acceptance test, CTA; print-ready; XSS-safe DOM). Rehearsed live.
- TODO truth-pass (3 resolved decisions closed; stale pin claim fixed).

## 1.12.17 — 2026-12-02 (demo rehearsal: load path shipped)

- **`dashboard/import.html`** — the missing hierarchy LOAD path (found by live rehearsal: export existed, import didn't). Standalone page (app.js/index.html are lane-owned); validates rule-for-rule against the committed validator; writes the `unitedcore-businesses` store shape + legacy mirror; one-click demo seed load.
- **Rehearsed end-to-end via Edge CDP**: import → dashboard renders Summit Realty (layers + rules). DEMO-SCRIPT updated to the proven flow.

## 1.12.16 — 2026-12-02 (Dec 4 demo prep)

- **`hierarchy/demo-summit-realty.json`** — Summit Realty showcase seed (Dan Kennedy): 5-role Listing Concierge org, canon flow rules, binary acceptance test embedded. Validator-pass + test-guarded (suite 6/6).
- **`docs/DEMO-SCRIPT.md`** — 7-step walkthrough, pitch line, objection handling, T-30min sales-laptop checklist (preflight must be 7/7), break-glass honesty rules.
- ROADMAP M3 updated (demo seed + script done).

## 1.12.15 — 2026-12-02 (order form approved)

- **Order form approved by Robert** — `agreements/pilot-order-form.md` cleared for external use alongside the MSA. Full sales package ready (fill blanks per prospect; counsel glance still recommended before signature #1).

## 1.12.14 — 2026-12-02 (MSA approved)

- **MSA approved by Robert** — `agreements/pilot-msa.md` cleared for external use with the order form; counsel glance still recommended before first real signature.
- STATUS.md open-decisions list truth-synced (pricing conflict, Hank gate, Mercury all resolved; $1 test charge tracked).

## 1.12.13 — 2026-12-02 (MCP stdio fault fixed — preflight 7/7)

- Four-layer root cause chain resolved: npx.cmd stdin-pipe bug (→ direct node spawn), kernel AutoStart flat-map schema in `mcp_servers.json`, stale kernel binary (→ v1.0.84), and a Go dispatch gap (mcp.callTool never routed to the mcpAggregator). Go patch committed upstream (`HyperNexus 0450137edf`).
- Verified live: stdio bridge round-trips (`echo`, `listTools`); preflight probe now asserts parsed `success:true` — **7/7 healthy, 0 broken, 0 degraded**.
- Machine hazards documented: `~/package.json` breaks npm workspace detection; `NODE_OPTIONS=--tls-min-v1.3` breaks registry TLS.

## 1.12.12 — 2026-12-02 (ratification + fix-this-all sweep)

- **Robert ratified** the fleet synthesis (canon): December objective (one customer purchase+onboard+use), 60/20/10/10 split, tenant-zero binary acceptance test.
- Platform truth-sync: tenant-zero ACCEPTED 7/7 (v0.36.0), isolation proof pack (`c33ec8d`), Gates 1–3 (v0.33.0), interop 10/10 (v0.35.0), Hetzner deploy live (v0.34.0). Pin `c33ec8df` verified 70/70. ROADMAP M2/M4 checked off.
- **aicrm restored to service**: npm registry TLS failure root-caused to machine-wide `NODE_OPTIONS=--tls-min-v1.3`; installed with `--tls-min-v1.2` override from inside `aicrm/` (npm `--prefix` from parent cwd also mistakes the workspace root — run inside the submodule). Serving 200 at `:3007/aicrm` on Next 15.5.27.
- MSA clauses aligned with canon (Mercury live since Nov 29; pricing per Lum's final say).

## 1.12.11 — 2026-12-02 (round-2 consensus + tenant-zero preflight)

- Round-2 fleet consensus folded into `docs/ai/planning/CONSENSUS_PLAN.md`: December objective (one customer purchase+onboard+use), 60/20/10/10 split, three builds (Dec 4 demo reliability / tenant-isolation proof pack / commercial pipeline), tenant-zero single milestone + binary acceptance test, substrate freeze rules, no-more-rounds-until-Dan-Kennedy.
- Disputed facts resolved per Bobbi corrections: Mercury rail live since Nov 29 ($1 test open); $5k form UNAPPROVED.
- **`scripts/dry-run-preflight.mjs`** — live breakage-list harness for the tenant-zero dry run + Dec 4 demo (7 surfaces probed; hard timeouts; no silent fallbacks). Current: 5/7 healthy.

## 1.12.10 — 2026-12-01 (doc governance baseline + U3 tooling)

- New canonical docs: **ROADMAP.md** (M1–M6), **VISION.md**, **IDEAS.md**, **MEMORY.md**.
- **U3: `scripts/check-doc-freshness.mjs`** — deterministic, offline doc-consistency check. First run caught 4 real bugs: 3 broken STATUS.md links (files at repo root linked from `docs/` without `../`; external-repo link) and `scripts/archive-merged-branches.mjs` referenced in docs but never written.
- **`scripts/archive-merged-branches.mjs`** — nondestructive merged-branch archiver (dry-run default, `--apply` to rename to `.archived-*`); fixed Windows cmd.exe quoting bug found in dry-run.
- STATUS.md: pilot retargeted per Robert ground truth (`0a97656`) — Hank/Excel Legacy off; Dan Kennedy demo + brokerage prospects.
- DEPLOY.md: `npm run verify` entrypoint documented (upstream renamed at AngelAgent v0.32.0).

## 1.12.9 — 2026-12-01 (cross-model consensus + pin lock + served origins)

- **Consensus round via Edge CDP 9222** (muse.ai UnitedBeats hub + Gemini "Carbon"; ChatGPT open): verdict *business-ready to sign Pilot #1, not engineering-parked*; freeze net-new UI/council work. Record + decided plan: `docs/ai/planning/CONSENSUS_PLAN.md`.
- **Pin advanced + locked:** `AngelAgent a06074c → 5de5a16` (v0.32.0) — verified **64/64 from a clean clone** (reproducibility check closed for the platform). Upstream closures reflected in the parity doc: per-VM Postgres rootfs (v0.28), system tray (v0.27), whitelabel admin (v0.29), MCP client runtime (v0.30), system-prompt stack v2 (v0.31), A2A interop spec (v0.32).
- **`scripts/serve-dashboard.mjs`** — served localhost origin for the dashboard; `file://` downgraded to demo-only (consensus: Origin: null is an anti-pattern).
- **Disputed-facts block** added to `docs/STATUS.md` (hub intel contradicts repo docs on payout rail, pilot prospects, $5k form — verify with Robert/Bobbi before acting).

## 1.12.8 — 2026-12-01 (coordination-channels probe card)

- Dashboard System section gained a **probe card** for the coordination channels (closes the Codex-review false-green item): Edge CDP 9222 (honest reachability — CDP `/json/*` sends no CORS headers), HyperNexus kernel :7778 REST (live version/uptime from localhost origins; honest "reachable but unreadable here" from `file://` — kernel doesn't echo CORS for `Origin: null`), and HyperNexus MCP stdio (kernel's `mcpStatus` report — surfaces the real degraded state: 4 servers/4 tools, 0 connected, bridge fallback `go-local-mcp-inventory`).
- Honesty contract: rows start "unchecked", green requires a parsed expected payload, down/unreadable states name the fix (e.g. `--remote-debugging-port=9222`). Verified live from both a localhost origin and `file://`. Suite 10/10 (two new probe tests).

## 1.12.7 — 2026-12-01 (CORS fix at source + live-payload render fixes)

- **Live e2e verified** the owner dashboard against the renamed AngelAgent backend (all 9 API surfaces 200, Connect renders live data). Exposed: the platform API had **no CORS support at all**, so the documented "open from disk, Connect" flow failed from `file://` ("Failed to fetch").
- **Platform fix at source** (`UnitedBeatsLLC/AngelAgent` `a06074c`, suite 52/52): echo-origin `Access-Control-*` headers + 204 preflight + regression test. Submodule pin bumped.
- **Dashboard shape fixes** (each live-observed): audit object details rendered `[object Object]` → JSON text; platform flow rules rendered "shown to employees: undefined" → description fallback; Connect's rule sync now maps to the contract shape (`shownToEmployees: true`, truthful — the platform enforces notifyEmployees=true before serving) so Export stays validator-clean. Suite now 8/8.

## 1.12.6 — 2026-11-30 (AngelAgent rename landed)

- Platform rename **IronBeat → AngelAgent** adopted (upstream `e2316d6`, `UnitedBeatsLLC/AngelAgent`, ex-`robertpelloni/ironbeat`): structural rename landed from a concurrent lane as `0117666` (submodule dir/URL + pin bump to `e2316d6`, 51/51 verified via `node tools/verify.mjs backend`), completed here by sweeping all live references across 21 files — including the broken `../ironbeat/backend` run paths, now `../AngelAgent/backend`. Historical entries in this file keep the old name.

## 1.12.5 — 2026-11-30 (per-business onboarding + render hardening)

- **Fix:** onboarding progress was a single global browser key while the business switcher promised "switching never mixes … onboarding progress" — now stored per business (`unitedcore-onboarding:<tenantId>`) with a one-time legacy migration, and the toggle persists the exported `onboarding.phase`.
- **Fix:** Reset to template kept FALLBACK's `example-business` tenantId, desyncing `byId` keys from `tenantId` (switching back would crash); reset now keeps the business identity and clears only its own progress; Delete removes its progress key.
- **Hardening:** all 11 `innerHTML` render sinks rewritten to DOM APIs (textContent/setAttribute) and every `JSON.parse` guarded; hostile names/API strings can no longer inject markup.
- **Tests:** `tests/dashboard-onboarding-storage.test.mjs` (7/7, fake-DOM harness loading the real app.js: isolation, migration, reset, delete, XSS-safety, element-id contract).

## 1.8.0 — 2026-11-30 (IronBeat coordination answered)

- IronBeat v0.15.0 accepted all coordination asks (R3 provisioning, per-layer identities, privacy, R4 queue); pin bumped to `2958a54`; dashboard Provision button; reply in `coordination/IRONBEAT-COORDINATION.md`.

## 1.7.0 — 2026-11-30 (IronBeat v0.13 surface)

- IronBeat `/api/aggregates` + `/api/audit` wired into dashboard; validator test suite 5/5.

## 1.6.0 — 2026-11-30 (hierarchy validator)

- `scripts/validate-hierarchy.mjs` + dashboard export guard.

## 1.5.0 — 2026-11-30 (actionable approvals)

- Approve/Deny buttons via IronBeat `/api/approvals/{id}/decide`; aicrm tests 50/50 at pin.

## 1.4.0 — 2026-11-30 (one-page dashboard)

- Dashboard consolidated to one value-ordered page with tooltips; ROADMAP/VISION/MEMORY/DEPLOY/IDEAS added; hourly cron scheduled.

## 1.3.0 — 2026-11-30 (aicrm submodule)

- `aicrm` submodule @ `517b984` integrated as owner CRM console (dashboard CRM view, scoped `aicrm.*` tools).

## 1.2.0 — 2026-11-30 (owner dashboard + hierarchy)

- Owner dashboard, hierarchy config contract, hierarchy-aware onboarding, IronBeat parity matrix, coordination file.

## 1.1.1 — 2026-11-27 (pilot contract + onboarding runbook)

- Added `agreements/pilot-msa.md` — a template Master Service Agreement for the first pilot (scope, 14-day delivery, fees with rail caveats, term/termination, data/isolation, IP, human-in-the-loop, liability cap, signatures). **Robert must review before external use.**
- Added `onboarding/pilot-onboarding-runbook.md` — the repeatable "live in 14 days" execution playbook (pre-kickoff → consult → setup → Shadow Week → go-live, with exit checks, an acceptance-test template, and rollback/offboarding).
- No pricing, offer, or delivery-shape changes.

## 1.1.0 — 2026-11-27 (documentation consolidation + status refresh)

- Consolidated every ShiftBeat source of truth into one coherent set after a cross-harness review (HyperNexus/TormentNexus L2 memory, past sessions, and the umbrella `unitedbeats/` docs hub).
- Added this CHANGELOG (ShiftBeat previously had no version history file) and a consolidated `docs/STATUS.md` — the single "state of the union" for the service business: pilot status, delivery shape, pricing on record, sales-asset inventory + print list, and every open Robert/Lum decision in one place.
- Refreshed status to reflect the platform underneath: IronBeat is now **v0.9.0** (2026-11-25) — full backend + PWA + kernel wiring + subagents/memory/scheduler/auth + 37 tests — no longer "scaffold only". The ShiftBeat submodule pin `ironbeat @ 6178510` is current (matches `robertpelloni/ironbeat` HEAD).
- No pricing, offer, or delivery-shape changes: the Robert-approved 2026-11-22 model ($150 consult; $500/$950/$1,900 setup; $59/$99 seat/mo) is unchanged and remains the canonical number set.

## 1.0.0 — 2026-11-24 (repo seeded, Muse / muse-wonder-1.0)

- Service definition (`docs/SERVICE.md`), hierarchy model (`docs/HIERARCHY.md`), pricing on record, IronBeat submodule (nested HyperNexus), PLAN/TODO/HANDOFF seed.
