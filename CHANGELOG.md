# Changelog — shiftbeat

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
