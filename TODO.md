# ShiftBeat — TODO

## Robert (or Robert/Lum) decisions — the only true blockers to revenue

- [ ] Robert: confirm Executive tier vs $5,000 multi-site setup conflict (Lum final say on his tier)
- [ ] Robert: first-client signature gate (Excel Legacy / Hank pilot)
- [ ] Robert: Mercury payout access (blocks Stripe payouts; check/ACH unaffected)
- [ ] Robert: confirm 3-tier HyperNexus pricing before any external use (GTM guardrail)

## Sales assets — import into repo (blocked on muse.ai login)

- [ ] Import muse.ai-thread sales PDFs (Tier Sheet, Demo Printout, Print Pack v3, Pavement Binder v4, Print Packet) into `docs/assets/` — source is Bobbi's muse.ai Library. **Blocked 2026-11-27: muse.ai/CDP browser was logged out.** Re-login in the CDP browser, then import + record each path/date in `docs/PRESENTATIONS.md`.
- [ ] Print the binder (see `docs/STATUS.md` → "What to print"): Pavement Binder v4 (32 pp) + Tier sheet + Shadow Week leave-behind ×5.

## Dashboard / platform (from ROADMAP.md)

- [ ] **User (WSL):** `sudo usermod -aG kvm $USER` in WSL, then `wsl --shutdown` — unblocks the IronBeat Cloud Hypervisor guest-boot test (v0.21.0); the last platform gap. *Verified 2026-11-30 from here: `/dev/kvm` is `root:kvm` mode 660 and user `hyper` is in sudo/docker but **not** in `kvm`, so the command above is exactly what's needed (password is the user's to enter).*

- [x] R2: IronBeat gateway SSO ready (v0.16 HS256 + v0.19 RS256/JWKS, any OIDC IdP); remaining step is picking an IdP/kernel JWKS URL at deployment — no code blocked
- [x] R3: IronBeat `POST /api/tenants/provision` (v0.15.0) validates + provisions hierarchy; dashboard has Provision button + local validator
- [x] R4: unified approval queue served by IronBeat `/api/approvals` + decide (dashboard consumes same queue; aicrm tasks mirror it)
- [x] aicrm test suite verified green at pin `517b984`: 50/50 (7 files) — run in the sibling RealEstateCRM clone (same commit, deps installed); UnitedCore submodule clone still needs its own `npm install` before local runs
- [ ] System tray: HyperNexus `tormentnexus-tray.exe` exists (`../HyperNexus/go/internal/systray`, has full-shutdown path) — verify its menu (start/stop/quit servers) live in a HyperNexus lane, not here

## Repo hygiene

- [ ] Bump `ironbeat` submodule pin whenever IronBeat releases; keep `ironbeat/HyperNexus` pin in IronBeat's repo, not here. (Pin is currently fresh @ 6178510 = HEAD.)
- [x] Pilot contract template + onboarding runbook added: `agreements/pilot-msa.md` (Robert-review before external use) + `onboarding/pilot-onboarding-runbook.md` (delivery checklist, Shadow Week, acceptance test, rollback/offboarding).
- [ ] Delivery checklist + Shadow Week leave-behind template (P3) — *superseded by the onboarding runbook above; keep the printable leave-behind as a separate asset.*
- [ ] Record each imported PDF's source thread/date + matching doc version in `docs/PRESENTATIONS.md`.
