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

## U1 — Live coordination-probe dashboard card ✅ DONE (2026-12-01, v1.12.8)

- **Status: already built and committed.** TODO line 24 is checked off:
  *"DONE 2026-12-01 (v1.12.8): probes live, rows start 'unchecked', green
  requires a parsed ok payload; surfaces the kernel's `mcpStatus`"*.
- **Verified against the acceptance bar below — all three criteria met:**
  1. Rows start `unchecked — press Probe channels` (`renderChannelsIdle`).
  2. Green requires a parsed, expected payload; an unexpected body renders
     `warn … not counted as healthy`.
  3. Three distinct probes: `chanCdp` (:9222), `chanKernel` (:7778 REST),
     `chanMcp` (MCP stdio via `/api/system/status`) — REST vs stdio are
     reported separately, which was the point.
- **Correction to an earlier draft of this plan:** it claimed the probe logic
  was absent. That was wrong — the conclusion came from a `head -15`-truncated
  grep that cut off the match at line 500. Do not re-implement this.
- **Follow-ups are NOT this repo:** kernel null-origin CORS + MCP stdio bridge
  fix, both routed to the HyperNexus lane (see HANDOFF).
- **A concurrent lane has an uncommitted reformat of `dashboard/app.js` in
  flight — leave that file alone.**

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
route:      U3       -> HyperNexus H5
done:       U1       (2026-12-01, v1.12.8 — do not re-implement)
blocked:    owner-gated five
```

With U1 complete, **nothing in this repo has significant engineering substance
left.** U2 is documentation, U4 is hygiene, U3 is a hand-off, and the other five
wait on Robert. This repo is effectively parked until an owner decision lands.
