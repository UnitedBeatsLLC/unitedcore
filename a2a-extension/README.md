# UnitedCore A2A Bridge — browser extension (v0.1)

> Implementation of [A2A_EXTENSION_SPEC.md](../AngelAgent/docs/A2A_EXTENSION_SPEC.md)
> (companion to [A2A_INTEROP.md](../AngelAgent/docs/A2A_INTEROP.md)). v0.1 goal
> per spec §6: **one surface (muse.ai), loopback bus only, direct messages only,
> proven signed round-trip.** That proof lives in `test/roundtrip.test.mjs` and
> runs with the repo suites (`node --test a2a-extension/test/`).

## What is here

| File | Role |
|---|---|
| `manifest.json` | MV3 manifest — storage permission, loopback + muse.ai hosts only |
| `a2a-protocol.js` | **Pure** envelope core (canonical string, Ed25519 sign/verify) shared by worker + tests |
| `background.js` | The trusted worker: keys, pairing, WS bus link, bounded queue (50), loud status badge |
| `adapters/museai.js` | Thin stateless muse.ai adapter (`match/readSession/submitPrompt/observe/injectReply`) |
| `content.js` | Relay only — no keys, no logic |
| `test/roundtrip.test.mjs` | The acceptance proof: sign/verify round-trip, tamper + wrong-key rejection, adapter contract |

## Install (developer mode)

1. `chrome://extensions` → enable **Developer mode** → **Load unpacked** → select `a2a-extension/`.
2. The badge shows `!` until the bus link is up — this is honest by design (no silent fallbacks).
3. Pairing: the worker POSTs `{agentId, publicKeyPem}` to `http://localhost:4173/api/a2a/pair`
   (loopback only). Until the platform ships that endpoint, the badge reads
   **`no-backend: backend lacks A2A endpoints`** — expected in v0.1, not a bug.

## v0.1 acceptance (all mechanical + one live proof)

```bash
node --test a2a-extension/test/roundtrip.test.mjs   # 7/7: round-trip, tamper, wrong-key, contract, broker mapping
```

- Signed round-trip: envelope signed with Ed25519 over the §2.1 canonical string
  verifies against the SPKI PEM public key. **Proven in Node with node:crypto;
  the browser path uses the same canonical string with WebCrypto (Chrome 137+
  for Ed25519 — older browsers fail LOUDLY with `no-crypto`, never degrade).**
- Tampering flips verification to a thrown error (drop + audit path).
- Adapter exposes exactly the §1.2 contract; broker mapping is byte-exact.
- **LIVE LOOP PROVEN 2026-12-03** against the running HyperNexus kernel:
  `POST /api/agent/a2a/broadcast` (200) → `GET /api/agent/a2a/messages`
  read-back → **signature verifies**. The transport is real, not aspirational.

## v0.1 transport: the kernel's canonical K1 ingress (live-tested)

| Purpose | Endpoint (loopback `:7778`) |
|---|---|
| Registry enrollment (boot; fail-closed without it) | `POST /api/a2a/register` |
| Registry lookup / health probe | `GET /api/a2a/registry` |
| Send (raw signed envelope — the canonical interop format) | `POST /api/a2a/envelope` |
| Channels + DOM-tier policy | `POST /api/a2a/channels`, `/api/a2a/flow-rules` |
| Inbox (interim: A2ABroker history poll until K3) | `GET /api/agent/a2a/messages` |

**Live two-implementation proof (2026-12-03, kernel v1.0.89 K1):** envelope
**accepted 200** (Ed25519 verified + server-echoed) · replay **409 "replayed
nonce"** · tampered **403 "signature verification failed (forge)"** ·
unregistered sender **403**. The security properties are enforced server-side
(the extension is untrusted by construction — consensus rule).

## Delivery semantics (consensus failure modes 4 & 7)
`a2a-delivery.js` implements the consensus's exact vocabulary — `observed →
signed → submitted → delivered → received → acknowledged → executed` — as a
strict state machine (backward/cross-arc transitions **throw**), plus clock-skew
bounds on inbound envelopes (default: reject future-dated >2min, stale >24h —
dropped LOUDLY before any crypto work). The worker records per-envelope states
in a bounded log (200 entries) exposed via `a2a.status`. Local states never
CLAIM a remote confirmation — `delivered` only on ingress 200, `executed` only
after surface injection. Tests: `test/delivery.test.mjs` (5/5).

## What v0.1 explicitly does NOT do (queued in the spec §6)

- **Pairing endpoint** (`/api/a2a/pair` loopback token exchange) and **push
  channel** (`/api/a2a/ws`) — the kernel's REST broker + polling covers v0.1;
  both are v0.2 platform items.
- Channels/groups beyond the single `muse.main` relay, hierarchical observation,
  adapter packs, multi-machine routing, trust levels (DECIDE items pending).

## Security posture (spec §4)

- Keys generated in the worker, device-local, **never** exported to content
  scripts or servers. Registry public keys are SPKI PEM (A2A_INTEROP §1).
- Inbound text is rendered as **data** (`textContent`, never `innerHTML`) —
  scraped bodies are untrusted input (prompt-injection posture).
- Scope lock: session input/output only. No credential moves, no billing, no
  outside sends, no deploys.

## Least-privilege + wake-race fail-closed (consensus failure modes 5 & 6)

- **`test/manifest.test.mjs` is the enforcement**: permissions stay exactly
  `[storage]`, host permissions stay an exact 3-entry allowlist (loopback bus +
  muse.ai), `<all_urls>` and wildcards are forbidden, content scripts stay on
  the declared surface. Widening permissions fails CI loudly.
- **Wake races fail closed**: service workers boot async; `outbound()` refuses
  to send until keys exist (`worker not ready (wake race) — fail closed`),
  never sends unsigned, never throws into the page.
