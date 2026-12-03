# Foundation Evaluation — hermes (Nous Research) vs. Current Stack

> Per the Master Architecture Directive §2: *"Evaluate whether existing agent
> frameworks (e.g., adapting/extending `hermes`) or specific SDKs/APIs give the
> cleanest foundation."* This is a **foundational choice** — feed to the
> multi-model council before locking. Evaluated 2026-12-03 against the local
> install (`~/.hermes`-style layout at `AppData/Local/hermes`: `bin/hermes`,
> `SOUL.md`, `config.yaml`, `audio_cache/`).

## 1. What hermes actually is

**Hermes Agent (Nous Research)** — a local-first personal assistant runtime:
persona-driven (`SOUL.md` system prompt), tool-using, with voice/audio support
(`audio_cache/`), a single-binary launcher, and per-user config. It is designed
as *one agent for one human on one machine*.

## 2. What OUR foundation must be (non-negotiable requirements)

From the platform's locked architecture (docs/STATUS.md, docs/ANGELAGENT-PARITY.md):

1. **Multi-tenant** — businesses, branches, roles, per-layer scopes, tenant
   isolation as a release gate (isolation proof pack shipped).
2. **Headless + white-label** — the same core powers any brand/domain
   (estate-map leasing shipped).
3. **Governed actions** — named-human approval gates, unified approvals,
   audit/aggregates, flow-rule enforcement (Gates 1–3 mechanisms shipped).
4. **Model-agnostic routing** — any LLM provider; we sell the platform, not a
   model name (contract language exists).
5. **Provable** — deterministic tests, pinned submodules, honest health
   surfaces. No silent fallbacks.

## 3. Decision matrix

| Criterion | hermes as CORE | hermes as HARNESS/CONNECTOR | Patterns-only borrow |
|---|---|---|---|
| Multi-tenant | ❌ single-user design; retrofit = rewrite | ✅ one more agent in the catalog | ✅ n/a |
| White-label | ❌ persona-bound to one human | ✅ surfaces as a lane | ✅ n/a |
| Governance (approvals/audit) | ❌ no tenant concept to gate | ✅ our gates wrap its calls | ✅ n/a |
| Voice/audio UX | ✅ ships audio path | ✅ can front our voice intents | 🟡 ideas only |
| System-prompt craft | ✅ SOUL.md is excellent | 🟡 | ✅ adopt pattern |
| Dependency risk | ❌ large external runtime at the core | ✅ isolated at the edge | ✅ zero |
| Migration cost | ❌ core replacement (~months, breaks pilots) | ✅ days (catalog + bridge) | ✅ hours |
| Verdict | **REJECT** | **ADOPT (v0.1 plan below)** | **ADOPT selectively** |

## 4. Recommendation (for council debate)

**Do not replace the core.** AngelAgent's zero-dependency Node backend is the
product's spine (tenant provisioning, Ed25519 layer identities, approvals,
audit). A single-user assistant runtime is the wrong shape for a multi-tenant
governed platform, and the migration would burn the exact runway that the
December objective (one customer purchase + onboard + use) cannot spare.

**ADOPT as harness/connector:**

1. Register `hermes` as a **harness** in the HyperNexus harness catalog (it
   already lists opencode/claude/aider/cursor — hermes joins that row) with a
   tool-count and health probe, like every other harness.
2. Give it an **A2A identity** (registry record per A2A_INTEROP §1) so hermes
   sessions can join channels, be observed hierarchically, and receive
   coordinator traffic — including via the browser-extension spec
   (`A2A_EXTENSION_SPEC.md`) when web surfaces are involved.
3. **Voice path**: hermes's audio stack is the fastest route to the
   "voice-in decisions" idea (IDEAS.md #6). Prototype *voice → structured
   decision input* as a thin adapter first; only deepen if brokers use it.

**ADOPT patterns selectively:**

- `SOUL.md`-style per-role personas for hierarchy layers (the platform's
  system-prompt stack v2 already moves this way — hermes validates the design).
- Its tool-loop shape as one reference when normalizing the any-LLM tool loop
  (v0.34.0). `DECIDE (council):` whether the **Vercel AI SDK** (or equivalent)
  should standardize the tool-loop interface for *new* surfaces — the current
  custom loop works and is tested; switching costs are real.

## 5. What this decision does NOT block

- The A2A extension spec (spec'd independently — hermes is one of many surfaces).
- Dec-4 demo / pilot delivery (platform core untouched).
- The council's pending answers can flip "patterns-only" items without rework.

## 6. Council questions — ANSWERED 2026-12-03 (see CONSENSUS_PLAN.md Round 3)

1. ~~Ratify hermes-as-harness (not core)?~~ → **DECIDED: "Hermes via HyperHarness" (2–1)** — Muse + ChatGPT in favor, **Gemini dissents for LangGraph** with automatic re-open triggers (heavy modification need / HyperHarness maintenance burden / LangGraph wins on durable execution under VM-per-user cost). **HyperHarness** = thin versioned runtime-independent contract (not a fork); kernel owns identity/tenancy/authz/audit, runtime owns execution only; persona is tenant config. **Muse's conformance condition: a second minimal runtime must pass the same suite.** This supersedes §4's "harness not core" framing — hermes is the foundation runtime *as a guest inside the kernel platform*, which preserves every multi-tenant/governance requirement this doc listed.
2–4. → answered in the A2A extension consensus (CONSENSUS_PLAN.md Round 3): DOM content is data-never-instructions with `deliveredVia` as enforceable policy; pairing needs mutual fingerprints (bare one-time codes insufficient); client-side tenant checks are decoration, enforcement is server-side.
