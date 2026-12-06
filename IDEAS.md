# IDEAS.md — UnitedCore aggressive idea bank

> Unfiltered pivots, refactors, re-architectures, and feature expansions. Ranked loose. Nothing here is committed work — it exists to keep the ambition honest. When an idea graduates, it moves to ROADMAP.md/TODO.md with an owner.

## Product-level (highest leverage)

1. **Natural-language flow-rule authoring.** Type "negotiations start at $245k, anything below needs me" → the system generates the rule + form, previews the consequence, and the employee approves it in one tap. Turns our signature feature into a moat.
2. **Decision memory / similar-decision suggestions.** Per-tenant vector memory ("you approved this last March") surfaced at the decision form. The platform already has L2 vector memory — reuse the pattern.
3. **SMS/WhatsApp decision webhooks.** Approvals that arrive where owners already live; replies map to decision inputs. Huge for brokerages where the owner is never at a desk.
4. **The lane marketplace as the real product.** Publish Lanes + recruiting forms publicly; businesses "hire" workflows. UnitedBeats becomes a workflow staffing exchange, not a CRM.
5. **Multiplayer console.** Realtime collaborative decisions (two principals deciding together, live cursors, presence). Turns the console into the closing-table tool.
6. **Voice-in decisions.** "Approve the Park Ave deal at 248" → structured decision, audit-logged. Platform has knowledge/voice-friendly ingestion paths.
7. **Auto-onboarding from artifacts.** Drop the brokerage's existing spreadsheet → hierarchy + deals + rules inferred, human confirms. Kills the biggest sales objection ("switching costs").

## Engineering-level (ambitious)

8. **Port the validator/rules engine to Rust behind a WASM boundary.** Same tests, 10× throughput on cross-record deals; the TS engine stays as the reference implementation. Validator is 1,151 lines of pure logic — portable.
2. **Event-sourced decision log.** Every console decision as an append-only event stream with projections; audit becomes free, undo becomes replay, and per-tenant analytics become a query.
3. **Kill localStorage entirely, ship the Postgres parity layer in the dashboard.** Per-VM Postgres rootfs landed upstream (v0.28) — make the dashboard tenant-scoped to a real DB by default, keep localStorage only as an offline cache.
4. **Agent-written tests from form schemas.** Every form emits a test that proves the round trip (submit → engine → audit). Regression net that scales with the UI automatically.
5. **Playwright for the webviews + the demo flow.** Replace brittle PowerShell COM automation for good; add a nightly "demo health" run that proves the sales laptop is show-ready.
6. **Self-hosted observability bundle.** Live audits + degraded-mode banners + probe history as a first-class tenant page (we already surface mcpStatus in the probe card — generalize it).

## Company-level (crazy, keep)

14. **White-label "bureau estates."** Each brokerage gets its own branded domain (estate-map leasing already shipped). Flip the go-nogo with an agency.
2. **The honest-state movement.** Publish our "no silent fallbacks" engineering charter as marketing. In a market of demos that lie, radical legibility sells.
3. **UnitedBeats runs on UnitedCore, publicly.** Dogfooding dashboard as a public status page (our own deals, decisions, cash position live). Confidence play for prospects; recruiters see a real company.
4. **Commission-split calculator embed.** Free viral widget for brokerages (the thing every agent argues about); captures leads into the order-form pipeline.
5. **Port the dashboard to a native shell (Tauri) once Electron UX is proven.** The tray landed upstream (v0.27) — go native when the surface stabilizes, not before.

## 2026-12-06 — rehearsal-informed additions

1. **The demo IS the onboarding (rehearsal-as-sales-ritual).** The tenant-zero runbook (AngelAgent `docs/tenant-zero/ONBOARDING.md`) turns every demo into a live rehearsal: the prospect provisions their own tenant from the stage. "Switching costs" objection dies when the switching already happened during the pitch.
2. **Tenant-suggester at the empty-input edge (audit B1 follow-on).** The fix fails loud on an empty tenant switch; the next step is to offer valid tenant ids from the registry in that exact moment — turn the error into the fastest path.
3. **Import-conformance kit.** The Summit Realty seed (7 layers + 7 flow rules) proved the messy-data pipeline; generalize it as a conformance kit importers can run against their own export files — a validator that says "your spreadsheet will provision cleanly" before anyone commits.
4. **Rehearsal ledger as a trust surface.** The 7-day tenant-zero soak ledger (8 criteria daily, mirrored off-host) is exactly the artifact enterprise buyers ask for ("prove the platform was healthy every day last month") — publish the green ledger as a status page.
