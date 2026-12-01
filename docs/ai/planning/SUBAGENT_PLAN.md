# UnitedCore — Subagent Execution Plan

> Decomposition of remaining work into self-contained, testable units.
> Units are scoped so one writer touches each in isolation.

**Context:** this repo is mostly **owner-gated**. Only 3 items are buildable by
subagents; the rest wait on Robert. Plan accordingly — do not schedule blocked
items as if they were build work.

---

## Classification

### Owner-gated (NOT buildable — do not schedule)

| Item | Gate |
|---|---|
| Executive tier vs $5,000 multi-site conflict | Lum final say |
| First-client signature (Excel Legacy / Hank) | Robert |
| Mercury payout access | Robert (blocks Stripe payouts) |
| 3-tier HyperNexus pricing before external use | Robert |
| Print the binder (Pavement Binder v4, 32 pp) | physical/owner |

### Buildable units

---

## U1 — Live coordination-probe dashboard card ⭐ highest value

- **Gap:** TODO line 24 — the System section has a **false-green status card**
  (flagged in the Codex review). Verified: `dashboard/app.js` contains **no**
  coordination / CDP / 9222 / :7778 probe logic at all.
- **Requirement:** it must **probe, never assume green**.
- **Scope:** add a card to `dashboard/app.js` that reports, at poll time:
  1. Edge CDP 9222 reachable? (open tabs / no tabs / unreachable — all distinct)
  2. HyperNexus kernel :7778 REST health (real HTTP probe)
  3. HyperNexus MCP **stdio** status (distinct from REST — they differ; the
     stdio bridge has been pipe-closed while REST works)
  Each tri-state must render as green/amber/grey **only** from the probe result.
- **Touches:** `dashboard/app.js` (and `styles.css` if needed)
- **Acceptance:**
  1. With the kernel down, the card shows a non-green state (never default green).
  2. REST-up + stdio-down renders as a distinct mixed state.
  3. No code path can render green without a successful probe.
- **Deps:** none · **Size:** M · **Class:** coupled · **Parallel-safe:** single writer

## U2 — Record PDF provenance in docs/PRESENTATIONS.md

- **Gap:** TODO line 31 — imported PDFs need source thread/date + doc version.
- **Scope:** for each PDF in `docs/assets/`, add a row: filename, source thread,
  date, matching doc version. Read-only + one markdown edit.
- **Acceptance:** every file in `docs/assets/` appears exactly once; no row is
  missing a source or date; unmatched PDFs are listed as "unknown", not invented.
- **Deps:** none · **Size:** S · **Class:** mechanical · **Parallel-safe:** yes

## U3 — Verify the HyperNexus tray menu (delegate, don't build here)

- **Gap:** TODO line 23 — `tormentnexus-tray.exe` menu (start/stop/quit) is
  explicitly **a HyperNexus lane task, not this repo**.
- **Action:** do not build here. Route it to the HyperNexus plan (see
  `HyperNexus/docs/ai/planning/SUBAGENT_PLAN.md` → H5).
- **Size:** — · **Class:** routing/coordination only

## U4 — Pin hygiene (recurring, low risk)

- **Gap:** TODO line 28 — bump `AngelAgent` pin on each AngelAgent release.
- **Scope:** a tiny script or checklist step that runs
  `node ../unitedbeats/tools/check-pins.mjs` semantics and reports drift, so the
  pin-equality rule (STRUCTURE.md rule 1) is enforced mechanically.
- **Acceptance:** script exits 0 when nested == direct, 1 on drift, 2 on setup
  error — mirroring `unitedbeats/tools/check-pins.mjs`.
- **Deps:** none · **Size:** S · **Class:** mechanical · **Parallel-safe:** yes

---

## Sequencing

```
parallel:   U2, U4   (independent, small)
single:     U1       (the real engineering value)
route:      U3       -> HyperNexus H5
blocked:    owner-gated five
```

**U1 is the only item with real engineering substance here.** Everything else is
documentation, hygiene, or a hand-off. Budget accordingly.
