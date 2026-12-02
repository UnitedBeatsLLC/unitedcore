# VISION.md — UnitedCore / ShiftBeat

> Why this product exists, what "done" feels like for the customer, and the principles every change must serve. Read alongside [docs/STATUS.md](docs/STATUS.md) (truth) and [ROADMAP.md](ROADMAP.md) (trajectory).

## The ultimate goal

Turn a small business owner's scattered operations (spreadsheets, group chats, sticky notes, one key employee's memory) into a **running estate** they can *decide on* instead of *compute*. The first market: a real-estate brokerage — agents, listings, deals, commissions, recruiting — but the shape is generic: businesses, branches, deals, staff, knowledge, and a decision log.

We are not selling software seats. We sell **"live in 14 days"**: a client signs, their org chart and rules are provisioned, their people approve work through plain forms, and the owner makes decisions from a console instead of rebuilding spreadsheets every Monday.

## Core foundational concepts

1. **Decide, not compute.** AI-first throughout: the owner answers questions and makes calls; the system computes, remembers, and routes.
2. **Flow rules over config.** Employees approve *how work happens* ("negotiations start at $245k") through self-explanatory forms. Zero training, zero jargon. This is the product's signature and it extends to everything new.
3. **Honest state.** The platform never lies about itself: no silent fallbacks, no mocked "green", no stale pins pretending to be production-ready. Trust is the product's ceiling.
4. **Multi-tenant isolation is existential.** One client's data leaking into another's view ends the company. Isolation is a release gate, not a backlog item.
5. **Forms over files.** If a feature needs a config file to work, it is unfinished. Every backend capability gets a real UI surface with labels, tooltips, and a sensible default.
6. **The company is the demo.** UnitedBeats runs on this stack. Every dogfooding pain becomes a fix; every fix is proven in our own operations first.

## User-satisfaction design

- **Onboarding = answering questions.** The Opportunity Snapshot intake (Lum's 10 questions) provisions hierarchy + knowledge; the user never "sets up software".
- **Reversible by default.** Nothing destructive without a confirm + undo story. Destructive ops are archived, never dropped.
- **Radical legibility.** One canonical state doc, versioned truth, commit ids in briefs. Our own fleet's biggest failure mode (planning from fiction) must never leak into the customer's view.
- **Fast where it matters.** Decisions, approvals, and the demo flow are the hot paths: keyboard-friendly, resilient offline-to-sync, sub-second where the platform allows.
- **Printable.** The binder, the order form, the live commercials. Small businesses still run on paper at the closing table.

## What success looks like

- Pilot #1 signs, survives Day 0→Day 14 unmocked, and renews.
- The demo converts a stranger (Dan Kennedy room, brokerage prospect) without an engineer in the loop.
- Every dashboard number reflects reality within one refresh — for us and for the client.
